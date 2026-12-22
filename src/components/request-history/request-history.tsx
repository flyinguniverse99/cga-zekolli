"use client"

import { useState, useCallback, Suspense, useMemo, lazy, useEffect } from "react"
import { toast } from "@/components/ui/toast"
import { submitReviewRemoval, checkReviewStatus } from "@/app/api/review-removal/action"
import { useRequestHistory } from "@/hooks/use-request-history"
import type { ReviewRequest } from "@/hooks/use-request-history"
import { updateTrackingIdAction } from "@/app/api/review-removal/action"
import { setReviewRequestInvoiceId, updateReviewLink } from "@/libs/supabase/data"
import { useGoogleProfiles } from "@/hooks/use-google-profiles"
import { useDebounce } from "@/hooks/use-debounce"
import { type LegalTemplate } from "@/libs/models/template"
import { useSupabase } from "@/libs/supabase/SupabaseProvider";
import { User } from "@/types/user"
import { useInvoices } from "@/hooks/use-invoices"


// Lazy load components with correct handling for named exports
const RequestHistoryStats = lazy(() => import("@/components/request-history/request-history-stats").then(m => ({ default: m.RequestHistoryStats })))
const RequestHistoryFilters = lazy(() => import("@/components/request-history/request-history-filters").then(m => ({ default: m.RequestHistoryFilters })))
const RequestHistoryTable = lazy(() => import("@/src/components/request-history/request-history-table").then(m => ({ default: m.RequestHistoryTable })))
const RequestHistoryPagination = lazy(() => import("@/components/request-history/request-history-pagination").then(m => ({ default: m.RequestHistoryPagination })))
const TemplateSelectionModal = lazy(() => import("./TemplateSelectionModal").then(m => ({ default: m.TemplateSelectionModal })))
const GenerateInvoiceModal = lazy(() => import("@/components/request-history/generate-invoice-modal").then(m => ({ default: m.GenerateInvoiceModal })));

function ComponentLoader() {
  return (
    <div className="flex justify-center items-center py-4">
      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-cyan-400"></div>
    </div>
  )
}

// --- Component Props Interface ---
interface RequestHistoryProps {
  initialFilters: {
    searchTerm?: string;
    reporterFilter?: string;
    profileFilter?: string;
    statusFilter?: any;
  };
  initialPagination: {
    currentPage?: number;
    pageSize?: number;
  };
  onFiltersAndPaginationChange: (updates: {
    search?: string;
    reporter?: string;
    profile?: string;
    status?: string;
    page?: number;
    pageSize?: number;
  }) => void;
  user: User | null;
}

export function RequestHistory({
  initialFilters,
  initialPagination,
  onFiltersAndPaginationChange,
  user,
}: RequestHistoryProps) {
  const [selectedRequest, setSelectedRequest] = useState<ReviewRequest | null>(null)
  const [showTemplateModal, setShowTemplateModal] = useState(false)
  const [processingId, setProcessingId] = useState<string | null>(null)
  const [checkingId, setCheckingId] = useState<string | null>(null)
  const { db, region } = useSupabase();
  const [selectedHistoryItems, setSelectedHistoryItems] = useState<Set<string>>(new Set())
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false)
  const { createInvoice } = useInvoices()

  const {
    requests,
    loading,
    paginationLoading,
    pagination,
    handlePageChange,
    refreshRequests,
    updateSingleRequest,
    allRequests,
    filteredRequests,
    availableProfiles,
    stats,
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    reporterFilter,
    setReporterFilter,
    profileFilter,
    setProfileFilter,
    pageSize,
    setPageSize,
  } = useRequestHistory({
    ...initialFilters,
    itemsPerPage: initialPagination.pageSize,
    currentPage: initialPagination.currentPage,
  })

  const { allProfiles } = useGoogleProfiles({ fetchAll: true });
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  useEffect(() => {
    onFiltersAndPaginationChange({
      search: debouncedSearchTerm,
      reporter: reporterFilter,
      profile: profileFilter,
      status: statusFilter,
      pageSize: pageSize,
      page: pagination.currentPage,
    });
  }, [debouncedSearchTerm, reporterFilter, profileFilter, statusFilter, pageSize, pagination.currentPage, onFiltersAndPaginationChange]);

  // --- Invoice Logic ---
  const selectedItemsForInvoice = useMemo(() => {
    return allRequests.filter(item => selectedHistoryItems.has(item.id!))
  }, [allRequests, selectedHistoryItems])

  const invoiceProfile = useMemo(() => {
    if (selectedItemsForInvoice.length > 0) {
      const profileId = selectedItemsForInvoice[0].profileId
      return allProfiles.find(p => p.id === profileId)
    }
    return undefined
  }, [selectedItemsForInvoice, allProfiles])

  const handleOpenInvoiceModal = () => {
    if (selectedHistoryItems.size === 0) {
      toast({
        title: "No Items Selected",
        description: "Please select completed items to generate an invoice.",
        variant: "destructive",
      })
      return
    }
    setIsInvoiceModalOpen(true)
  }

  const handleConfirmInvoice = async () => {
    if (!invoiceProfile || !createInvoice) return;

    const lineItems = selectedItemsForInvoice.map(item => ({
      id: item.id!,
      description: `Review removal for: ${item.reviewer}`,
      quantity: 1,
      price: item.price || 0,
    }))
    const total = lineItems.reduce((sum, item) => sum + item.price, 0)
    
    const invoiceData = {
      customerName: invoiceProfile.name,
      invoiceDate: new Date().toISOString(),
      total,
      items: lineItems,
      status: "unpaid" as "unpaid",
      profileId: invoiceProfile.id!,
      reviewIds: selectedItemsForInvoice.map(item => item.id!),
    }

    try {
      const newInvoice = await createInvoice(invoiceData)
      if (newInvoice) {
        for (const item of selectedItemsForInvoice) {
          await setReviewRequestInvoiceId(db, item.id!, newInvoice.id)
        }
        toast({
          title: "Invoice Generated",
          description: `Successfully created invoice.`,
        })
        setSelectedHistoryItems(new Set())
        refreshRequests()
      } else {
        throw new Error("createInvoice returned undefined")
      }
    } catch (error) {
      toast({
        title: "Invoice Generation Failed",
        description: "There was an error creating the invoice.",
        variant: "destructive",
      })
    } finally {
      setIsInvoiceModalOpen(false)
    }
  }

  const handleRetry = useCallback(async (request: ReviewRequest) => {
    setSelectedRequest(request)
    setShowTemplateModal(true)
  }, [])

  const handleTemplateSelected = useCallback(
    async (template: LegalTemplate) => {
      if (!selectedRequest) return
      setProcessingId(selectedRequest.id)
      setShowTemplateModal(false)
      try {
        const { data, error } = await db.auth.getSession();
        if (error) throw error;
        if (!data.session?.access_token) throw new Error("Please sign in again before retrying.");
        const result = await submitReviewRemoval({
          reviewLink: selectedRequest.reviewLink,
          reviewer: selectedRequest.reviewer,
          reviewText: selectedRequest.reviewText,
          contactName: selectedRequest.contactName,
          contactEmail: selectedRequest.contactEmail,
          companyName: selectedRequest.companyName,
          signature: selectedRequest.signature,
          representedHolder: selectedRequest.representedHolder || "",
          headless: selectedRequest.headless || false,
          customTemplate: template.content,
          price: selectedRequest.price || 0,
          reporter: selectedRequest.reporter || "",
        }, region, data.session.access_token)
        if (result.success) {
          updateSingleRequest(selectedRequest.id, {
            status: "pending",
            attempts: (selectedRequest.attempts || 1) + 1,
            submittedAt: new Date().toISOString(),
          })
          toast({
            title: "Retry Successful",
            description: "The review removal request has been resubmitted successfully",
          })
        } else {
          updateSingleRequest(selectedRequest.id, { status: "failed", errorMessage: result.message })
          toast({
            title: "Retry Failed",
            description: result.message || "Failed to resubmit the review removal request",
            variant: "destructive",
          })
        }
      } catch (error: any) {
        console.error("Error retrying review removal:", error)
        updateSingleRequest(selectedRequest.id, { status: "failed", errorMessage: error.message })
        toast({
          title: "Error",
          description: "An unexpected error occurred while retrying the request",
          variant: "destructive",
        })
      } finally {
        setProcessingId(null)
      }
    },
    [db, region, selectedRequest, updateSingleRequest],
  )

  const handleCheckStatus = useCallback(
    async (requestId: string, reviewLink: string) => {
      setCheckingId(requestId)
      try {
        const { data, error } = await db.auth.getSession();
        if (error) throw error;
        if (!data.session?.access_token) throw new Error("Please sign in again before checking status.");
        const result = await checkReviewStatus(requestId, reviewLink, region, data.session.access_token)
        if (result.success) {
          const status = result.status?.toLowerCase()
          if (status !== "pending" && status !== "completed" && status !== "failed") {
            throw new Error("Status check returned an invalid status.")
          }

          updateSingleRequest(requestId, {
            status,
            lastChecked: new Date().toISOString(),
            // screenshotUrl: result.screenshotUrl || undefined,
          })
          toast({
            title: "Status Checked",
            description: result.message,
            variant: status === "completed" ? "default" : "destructive",
          })
        } else {
          toast({
            title: "Error",
            description: result.message || "Failed to check review status",
            variant: "destructive",
          })
        }
      } catch (error: any) {
        console.error("Error checking review status:", error)
        toast({
          title: "Error",
          description: "An unexpected error occurred while checking the review status",
          variant: "destructive",
        })
      } finally {
        setCheckingId(null)
      }
    },
    [db, region, updateSingleRequest],
  )

  const handleUpdateTrackingId = async (requestId: string, trackingId: string) => {
    try {
      const { data, error } = await db.auth.getSession();
      if (error) throw error;
      if (!data.session?.access_token) throw new Error("Please sign in again before saving the tracking ID.");

      const result = await updateTrackingIdAction(
        requestId,
        trackingId,
        region,
        data.session.access_token,
      );
      if (!result.success) throw new Error(result.message);

      updateSingleRequest(requestId, { trackingId });
      toast({
        title: "Tracking ID Updated",
        description: "Successfully updated the tracking ID.",
      });
    } catch (error) {
      toast({
        title: "Update Failed",
        description: error instanceof Error ? error.message : "Could not update the tracking ID.",
        variant: "destructive",
      });
    }
  };

  const handleUpdateReviewLink = async (requestId: string, reviewLink: string) => {
    try {
      await updateReviewLink(db, requestId, reviewLink);
      updateSingleRequest(requestId, { reviewLink });
      toast({
        title: "Review Link Updated",
        description: "Successfully updated the review link.",
      });
    } catch (error) {
      toast({
        title: "Update Failed",
        description: "Could not update the review link.",
        variant: "destructive",
      });
    }
  };

  const selectedProfileName = useMemo(() => {
    if (selectedRequest) {
      const profile = allProfiles.find(p => p.id === selectedRequest.profileId);
      return profile ? profile.name : "Unknown Profile";
    }
    return "";
  }, [selectedRequest, allProfiles]);


  return (
    <>
      <Suspense fallback={<ComponentLoader />}>
        <RequestHistoryStats stats={stats} />
      </Suspense>
      <Suspense fallback={<ComponentLoader />}>
        <RequestHistoryFilters
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          reporterFilter={reporterFilter}
          onReporterFilterChange={setReporterFilter}
          profileFilter={profileFilter}
          onProfileFilterChange={setProfileFilter}
          availableProfiles={availableProfiles}
          pageSize={pageSize}
          onPageSizeChange={setPageSize}
          allRequests={allRequests}
          filteredRequestCount={filteredRequests.length}
        />
      </Suspense>
      <div className="mb-4 flex justify-between items-center text-sm text-gray-400">
        <div>
          Showing {requests.length > 0 ? (pagination.currentPage - 1) * pagination.itemsPerPage + 1 : 0} to{" "}
          {Math.min(pagination.currentPage * pagination.itemsPerPage, pagination.totalItems)} of {pagination.totalItems}{" "}
          results
        </div>
        {(loading || paginationLoading) && (
          <div className="flex items-center gap-2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-cyan-400"></div>
            Loading...
          </div>
        )}
      </div>
      <Suspense fallback={<ComponentLoader />}>
        <RequestHistoryTable
          requests={requests}
          loading={loading}
          searchTerm={searchTerm}
          onRetry={handleRetry}
          onCheckStatus={handleCheckStatus}
          onUpdateTrackingId={handleUpdateTrackingId}
          onUpdateReviewLink={handleUpdateReviewLink}
          checkingId={checkingId}
          processingId={processingId}
          onRefresh={refreshRequests}
          updateSingleRequest={updateSingleRequest}
          userRole={user?.role}
          selectedItems={selectedHistoryItems}
          onSelectionChange={setSelectedHistoryItems}
          onGenerateInvoice={handleOpenInvoiceModal}
          allRequests={filteredRequests}
        />
      </Suspense>
      <Suspense fallback={<ComponentLoader />}>
        <RequestHistoryPagination
          pagination={pagination}
          onPageChange={handlePageChange}
          paginationLoading={loading || paginationLoading}
          totalItems={pagination.totalItems}
        />
      </Suspense>
      {showTemplateModal && selectedRequest && (
        <Suspense fallback={<ComponentLoader />}>
          <TemplateSelectionModal
            isOpen={showTemplateModal}
            reviewData={{
              reviewer: selectedRequest.reviewer,
              companyName: selectedRequest.companyName,
              reviewText: selectedRequest.reviewText,
              businessName: selectedProfileName,
              reviewLink: selectedRequest.reviewLink
            }}
            onClose={() => setShowTemplateModal(false)}
            onSelectTemplate={handleTemplateSelected}
          />
        </Suspense>
      )}
      <Suspense fallback={<ComponentLoader />}>
        <GenerateInvoiceModal
          isOpen={isInvoiceModalOpen}
          onClose={() => setIsInvoiceModalOpen(false)}
          onConfirm={handleConfirmInvoice}
          selectedItems={selectedItemsForInvoice}
          profile={invoiceProfile}
        />
      </Suspense>
    </>
  )
}
