
"use client"

import { useState, useMemo } from "react"
import { FaChevronDown, FaChevronRight } from "react-icons/fa"
import { RequestRow } from "./request-row" 
import type { ReviewRequest } from "@/hooks/use-request-history"
import { TableCell, TableRow } from "@/components/ui/table"

interface GroupedRequestRowProps {
  requests: ReviewRequest[]
  mainRequest: ReviewRequest
  searchTerm: string
  onRetry: (request: ReviewRequest) => void
  onCheckStatus: (requestId: string, reviewLink: string) => void
  onUpdateTrackingId: (requestId: string, trackingId: string) => void
  onUpdateReviewLink: (requestId: string, reviewLink: string) => void
  checkingId: string | null
  processingId: string | null
  userRole?: "admin" | "reporter" | "editor" | "viewer"
  selectedItems: Set<string>
  onSelectionChange: (newSelection: Set<string>) => void
  onToggleSelection: (id: string, isSelected: boolean) => void
}

export function GroupedRequestRow({
  requests,
  mainRequest,
  ...props
}: GroupedRequestRowProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const isSelected = useMemo(() => {
    return props.selectedItems.has(mainRequest.id)
  }, [props.selectedItems, mainRequest.id])

  const handleToggleSelection = (id: string, isSelected: boolean) => {
    const newSelection = new Set(props.selectedItems)
    if (isSelected) {
      newSelection.add(id)
    } else {
      newSelection.delete(id)
    }
    props.onSelectionChange(newSelection)
  }
  
  const hasChildren = requests.length > 0;

  return (
    <>
      <TableRow
        className={`border-gray-800/80 hover:bg-gray-800/60 ${
          isSelected ? "bg-cyan-900/40" : ""
        }`}
      >
        <TableCell onClick={() => hasChildren && setIsExpanded(!isExpanded)} className="cursor-pointer">
          {hasChildren ? (
            isExpanded ? <FaChevronDown className="h-4 w-4" /> : <FaChevronRight className="h-4 w-4" />
          ) : <div className="h-4 w-4" />}
        </TableCell>
        <RequestRow
            key={mainRequest.id}
            request={mainRequest}
            {...props}
            searchTerm={props.searchTerm}
            isSelected={isSelected}
            onToggleSelection={handleToggleSelection}
            userRole={props.userRole}
        />
      </TableRow>

      {isExpanded && hasChildren &&
        requests.map((request) => (
          <TableRow
            key={`${request.id}-child`}
            className="border-gray-800/80 bg-gray-900/50 hover:bg-gray-800/50"
          >
            <TableCell /> 
            <RequestRow
                key={request.id}
                request={request}
                {...props}
                searchTerm={props.searchTerm}
                isSelected={props.selectedItems.has(request.id)}
                onToggleSelection={handleToggleSelection}
                userRole={props.userRole}
            />
          </TableRow>
        ))}
    </>
  )
}
