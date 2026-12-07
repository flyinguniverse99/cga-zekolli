"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { useSupabase } from "@/libs/supabase/SupabaseProvider"
import { getGoogleProfilesFromSupabase } from "@/libs/supabase/data"
import { toast } from "@/components/ui/toast";
import { GoogleProfile } from "@/hooks/use-google-profiles"

export interface ReviewRequest {
  id: string
  reviewLink: string
  reviewer: string
  reviewText: string
  companyName: string
  contactName: string
  contactEmail: string
  signature: string
  representedHolder: string
  status: "pending" | "completed" | "failed"
  submittedAt: any
  completedAt?: any
  attempts: number
  headless: boolean
  screenshotUrl?: string
  lastChecked?: string
  trackingId?: string
  price?: number
  reporter?: string
  profileId?: string
  profile?: GoogleProfile
  profileImage?: string
  errorMessage?: string
  clientEmail?: string
  whatsup?: string
  invoiceId?: string
}

export interface PaginationInfo {
  currentPage: number
  totalPages: number
  totalItems: number
  itemsPerPage: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

export interface UseRequestHistoryProps {
  searchTerm?: string;
  statusFilter?:
    | "all"
    | "pending"
    | "completed"
    | "failed"
    | "invoiced"
    | "not-invoiced";
  reporterFilter?: string;
  profileFilter?: string;
  itemsPerPage?: number;
  currentPage?: number;
}


export function useRequestHistory({
  searchTerm: initialSearchTerm = "",
  statusFilter: initialStatusFilter = "all",
  reporterFilter: initialReporterFilter = "all",
  profileFilter: initialProfileFilter = "all",
  itemsPerPage: initialItemsPerPage = 10,
  currentPage: initialCurrentPage = 1,
}: UseRequestHistoryProps) {
  const { db } = useSupabase();
  const [allData, setAllData] = useState<ReviewRequest[]>([])
  const [requests, setRequests] = useState<ReviewRequest[]>([])
  const [availableProfiles, setAvailableProfiles] = useState<GoogleProfile[]>([])
  const [loading, setLoading] = useState(true)

  const [searchTerm, setSearchTerm] = useState(initialSearchTerm)
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter)
  const [reporterFilter, setReporterFilter] = useState(initialReporterFilter)
  const [profileFilter, setProfileFilter] = useState(initialProfileFilter)
  const [pageSize, setPageSize] = useState(initialItemsPerPage);

  const [pagination, setPagination] = useState<PaginationInfo>({
    currentPage: initialCurrentPage,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: initialItemsPerPage,
    hasNextPage: false,
    hasPrevPage: false,
  })

  const fetchAllData = useCallback(async () => {
    if (!db) return;
    setLoading(true)
    try {
      const [requestsResult, profiles] = await Promise.all([
        db
          .from("reviewRemovalRequests")
          .select("*")
          .order("submittedDate", { ascending: false }),
        getGoogleProfilesFromSupabase(db),
      ]);
      if (requestsResult.error) throw requestsResult.error;

      setAvailableProfiles(profiles)

      const requestsData: ReviewRequest[] = (requestsResult.data ?? []).map(data => {
        const profile = data.profileId ? profiles.find(p => p.id === data.profileId) : undefined;
        const rawStatus = data.status?.toLowerCase()
        const status: ReviewRequest["status"] =
          rawStatus === "completed" || rawStatus === "paid" || rawStatus === "unpaid"
            ? "completed"
            : rawStatus === "failed"
              ? "failed"
              : "pending";
        return {
          id: data.id,
          reviewLink: data.reviewLink,
          reviewer: data.reviewer,
          reviewText: data.reviewText,
          companyName: data.companyName,
          contactName: data.contactName,
          contactEmail: data.contactEmail,
          signature: data.signature,
          representedHolder: data.representedHolder || "",
          status,
          submittedAt: data.submittedDate,
          attempts: data.attempts || 1,
          headless: data.headless || false,
          // screenshotUrl: data.screenshotUrl || undefined,
          lastChecked: data.lastChecked || undefined,
          trackingId: data.trackingId || undefined,
          price: data.price || 0,
          reporter: data.reporter || "",
          profileId: data.profileId || undefined,
          profile: profile,
          profileImage: profile?.profileImage,
          clientEmail: profile?.clientEmail,
          whatsup: profile?.whatsappNumber,
          invoiceId: data.invoiceId || undefined
        }
      })

      setAllData(requestsData)
    } catch (error) {
      console.error("Error fetching review requests:", error)
      toast({
        title: "Error",
        description: "Failed to load request history",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }, [db])

  useEffect(() => {
    fetchAllData()
  }, [fetchAllData])

  const filteredRequests = useMemo(() => {
    let result = allData

    // Apply profile filter
    if (profileFilter !== "all") {
      result = result.filter(request => request.profileId === profileFilter)
    }

    // Apply status filter
    if (statusFilter !== "all") {
      if (statusFilter === "invoiced") {
        result = result.filter(request => !!request.invoiceId)
      } else if (statusFilter === "not-invoiced") {
        result = result.filter(request => !request.invoiceId)
      } else {
        result = result.filter(request => request.status === statusFilter)
      }
    }

    // Apply reporter filter
    if (reporterFilter !== "all") {
      result = result.filter(request => request.reporter === reporterFilter)
    }

    // Apply search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      result = result.filter(
        request =>
          request.companyName.toLowerCase().includes(searchLower) ||
          request.reviewer.toLowerCase().includes(searchLower) ||
          request.reviewText.toLowerCase().includes(searchLower) ||
          request.reporter?.toLowerCase().includes(searchLower) ||
          request.trackingId?.toLowerCase().includes(searchLower) ||
          request.contactEmail.toLowerCase().includes(searchLower) ||
          request.contactName.toLowerCase().includes(searchLower),
      )
    }

    return result
  }, [allData, searchTerm, statusFilter, reporterFilter, profileFilter])

  useEffect(() => {
    const totalItems = filteredRequests.length;
    const totalPages = Math.ceil(totalItems / pageSize) || 1;
    const currentPage = Math.max(1, Math.min(pagination.currentPage, totalPages));
  
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
  
    setRequests(filteredRequests.slice(startIndex, endIndex));
  
    setPagination(prev => ({
      ...prev,
      currentPage,
      totalPages,
      totalItems,
      itemsPerPage: pageSize,
      hasNextPage: currentPage < totalPages,
      hasPrevPage: currentPage > 1,
    }));
  }, [filteredRequests, pagination.currentPage, pageSize]);
  
  useEffect(() => {
    setPagination(p => ({ ...p, currentPage: 1 }));
  }, [searchTerm, pageSize, statusFilter, reporterFilter, profileFilter]);
  

  const handlePageChange = useCallback(
    (newPage: number) => {
      if (newPage >= 1 && newPage <= pagination.totalPages) {
        setPagination(prev => ({ ...prev, currentPage: newPage }))
      }
    },
    [pagination.totalPages],
  )

  const refreshRequests = useCallback(() => {
    fetchAllData()
  }, [fetchAllData])

  const updateSingleRequest = useCallback((requestId: string, updates: Partial<ReviewRequest>) => {
    const updater = (prevData: ReviewRequest[]) =>
      prevData.map(request => (request.id === requestId ? { ...request, ...updates } : request))
    setAllData(updater)
  }, [])

  const stats = useMemo(() => {
    const total = filteredRequests.length;
    const totalValue = filteredRequests.reduce((sum, r) => sum + (r.price || 0), 0);
    const averageValue = total ? totalValue / total : 0;

    return {
      total,
      pending: filteredRequests.filter(r => r.status === 'pending').length,
      completed: filteredRequests.filter(r => r.status === 'completed').length,
      failed: filteredRequests.filter(r => r.status === 'failed').length,
      totalValue,
      averageValue,
    };
  }, [filteredRequests]);


  return {
    requests,
    loading,
    paginationLoading: loading,
    pagination,
    handlePageChange,
    refreshRequests,
    updateSingleRequest,
    allRequests: allData,
    filteredRequests,
    availableProfiles,
    stats,
    // Return setters so the component can control the state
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
  }
}
