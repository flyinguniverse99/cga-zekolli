"use client"

import { FaChevronLeft, FaChevronRight } from "react-icons/fa"
import { ChevronFirst, ChevronLast } from "lucide-react"
import type { PaginationInfo } from "@/hooks/use-request-history"

interface RequestHistoryPaginationProps {
  pagination: PaginationInfo
  onPageChange: (page: number) => void
  paginationLoading: boolean
  totalItems: number
}

export function RequestHistoryPagination({
  pagination,
  onPageChange,
  paginationLoading,
  totalItems,
}: RequestHistoryPaginationProps) {
  if (totalItems === 0) return null

  const handleLastPage = () => {
    if (pagination.totalPages > 0) {
      onPageChange(pagination.totalPages)
    }
  }

  return (
    <div className="mt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
      <div className="text-sm text-gray-400">
        Page {pagination.currentPage} of {pagination.totalPages} • {pagination.itemsPerPage} items per page
        {paginationLoading && (
          <span className="ml-2 flex items-center gap-2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-cyan-400"></div>
            Loading...
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => onPageChange(1)}
          disabled={!pagination.hasPrevPage || paginationLoading}
          className="p-2 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          title="First page"
        >
          <ChevronFirst className="w-4 h-4" />
        </button>

        <button
          onClick={() => onPageChange(pagination.currentPage - 1)}
          disabled={!pagination.hasPrevPage || paginationLoading}
          className="p-2 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          title="Previous page"
        >
          <FaChevronLeft className="w-4 h-4" />
        </button>

        <span className="px-4 py-2 bg-gray-800 text-gray-300 rounded-md min-w-[120px] text-center">
          Page {pagination.currentPage} of {pagination.totalPages}
        </span>

        <button
          onClick={() => onPageChange(pagination.currentPage + 1)}
          disabled={!pagination.hasNextPage || paginationLoading}
          className="p-2 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          title="Next page"
        >
          <FaChevronRight className="w-4 h-4" />
        </button>

        <button
          onClick={handleLastPage}
          disabled={!pagination.hasNextPage || paginationLoading || pagination.currentPage === pagination.totalPages}
          className="p-2 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          title="Last page"
        >
          <ChevronLast className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
