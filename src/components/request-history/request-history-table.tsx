
"use client"

import { useMemo } from "react"
import type { CheckedState } from "@radix-ui/react-checkbox"
import { Loader2 } from "lucide-react"
import { FaExclamationCircle } from "react-icons/fa"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import type { ReviewRequest } from "@/hooks/use-request-history"
import { GroupedRequestRow } from "./grouped-request-row"

interface RequestHistoryTableProps {
  requests: ReviewRequest[]
  loading: boolean
  searchTerm: string
  onRetry: (request: ReviewRequest) => void
  onCheckStatus: (requestId: string, reviewLink: string) => void
  onUpdateTrackingId: (requestId: string, trackingId: string) => void
  onUpdateReviewLink: (requestId: string, reviewLink: string) => void
  checkingId: string | null
  processingId: string | null
  onRefresh: () => void
  updateSingleRequest: (
    requestId: string,
    updates: Partial<ReviewRequest>,
  ) => void
  userRole?: "admin" | "reporter" | "editor" | "viewer"
  selectedItems: Set<string>
  onSelectionChange: (newSelection: Set<string>) => void
  onGenerateInvoice: () => void
  allRequests: ReviewRequest[]
}

export function RequestHistoryTable({
  requests,
  loading,
  searchTerm,
  selectedItems,
  onSelectionChange,
  onGenerateInvoice,
  userRole,
  allRequests,
  ...props
}: RequestHistoryTableProps) {
  const isReporter = userRole === 'reporter';
  const canEditTrackingId = userRole === "admin";

  const isGeneratingDisabled = useMemo(() => {
    if (selectedItems.size === 0) return true
    
    const selectedRequests = requests.filter(r => selectedItems.has(r.id))
    const firstProfileId = selectedRequests[0]?.profileId
    if (!firstProfileId) return true

    return selectedRequests.some(
      r => r.profileId !== firstProfileId || r.status !== "completed" || !!r.invoiceId
    )
  }, [selectedItems, requests])
  
  const groupedRequests = useMemo(() => {
    const groups: { [key: string]: ReviewRequest[] } = {}
    
    requests.forEach(req => {
      const key = `${req.profileId}-${req.reviewLink}`;
      if (!groups[key]) {
        groups[key] = []
      }
      groups[key].push(req)
    })

    return Object.values(groups).map(group => {
      const sortedGroup = [...group].sort((a,b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
      const mainRequest = sortedGroup[0];
      const childRequests = sortedGroup.slice(1);
      return { mainRequest, childRequests };
    });
  }, [requests]);

  const allEligibleIds = useMemo(() => {
    const uniqueRequests = new Map<string, ReviewRequest>()
    allRequests.forEach(r => {
      if (r.status === "completed" && !r.invoiceId) {
        const key = `${r.profileId}-${r.reviewLink}`
        const existing = uniqueRequests.get(key)
        if (!existing || new Date(r.submittedAt).getTime() > new Date(existing.submittedAt).getTime()) {
          uniqueRequests.set(key, r)
        }
      }
    })
    return Array.from(uniqueRequests.values()).map(r => r.id)
  }, [allRequests]);

  const isAllSelected = useMemo(
    () => allEligibleIds.length > 0 && allEligibleIds.every(id => selectedItems.has(id)),
    [allEligibleIds, selectedItems]
  )

  const isIndeterminate = selectedItems.size > 0 && !isAllSelected

  const handleToggleAll = (checked: CheckedState) => {
    const isChecked = checked === true
    if (isChecked) {
      onSelectionChange(new Set(allEligibleIds))
    } else {
      onSelectionChange(new Set())
    }
  }

  const handleToggleSelection = (id: string, isSelected: boolean) => {
    const newSelection = new Set(selectedItems)
    if (isSelected) {
      newSelection.add(id)
    } else {
      newSelection.delete(id)
    }
    onSelectionChange(newSelection)
  }

  return (
    <div className="border border-gray-800/80 rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="border-gray-800/80">
            <TableHead className="w-8"></TableHead>
            {!isReporter && (
              <TableHead className="w-12">
                <Checkbox
                  checked={isAllSelected ? true : isIndeterminate ? "indeterminate" : false}
                  onCheckedChange={handleToggleAll}
                  disabled={allEligibleIds.length === 0}
                />
              </TableHead>
            )}
            <TableHead>Profile & Reviewer</TableHead>
            <TableHead>Contact Info</TableHead>
            <TableHead>Status</TableHead>
            {canEditTrackingId && <TableHead>Tracking ID</TableHead>}
            <TableHead>Submitted At</TableHead>
            <TableHead>Reporter</TableHead>
            <TableHead className="text-right">Price</TableHead>
            <TableHead className="text-center w-[300px]">
              {!isReporter && (
                <Button onClick={onGenerateInvoice} disabled={isGeneratingDisabled}>
                  Generate Invoice
                </Button>
              )}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <TableRow>
              <TableCell colSpan={10} className="text-center py-10">
                <Loader2 className="mx-auto h-8 w-8 animate-spin text-cyan-400" />
                <p className="mt-2 text-gray-400">Loading requests...</p>
              </TableCell>
            </TableRow>
          ) : groupedRequests.length === 0 ? (
            <TableRow>
              <TableCell colSpan={10} className="text-center py-10">
                <FaExclamationCircle className="mx-auto h-10 w-10 text-gray-600" />
                <p className="mt-3 font-semibold text-gray-300">No matching requests found</p>
                <p className="text-sm text-gray-500">
                  Try adjusting your filters or search term.
                </p>
              </TableCell>
            </TableRow>
          ) : (
            groupedRequests.map(({ mainRequest, childRequests }) => (
              <GroupedRequestRow
                key={mainRequest.id}
                mainRequest={mainRequest}
                requests={childRequests}
                searchTerm={searchTerm}
                selectedItems={selectedItems}
                onSelectionChange={onSelectionChange}
                onToggleSelection={handleToggleSelection}
                userRole={userRole}
                {...props}
              />
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}

export default RequestHistoryTable
