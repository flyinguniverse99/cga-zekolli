"use client";

import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { ChevronFirst, ChevronLast } from "lucide-react";

interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

interface QueuePaginationProps {
  pagination: PaginationInfo;
  onPageChange: (page: number) => void;
  totalItems: number;
}

export function QueuePagination({
  pagination,
  onPageChange,
  totalItems,
}: QueuePaginationProps) {
  if (totalItems === 0) return null;

  const handleLastPage = () => {
    if (pagination.totalPages > 0) {
      onPageChange(pagination.totalPages);
    }
  };

  return (
    <div className="mt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
      <div className="text-sm text-gray-400">
        Page {pagination.currentPage} of {pagination.totalPages} •{" "}
        {pagination.itemsPerPage} items per page
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => onPageChange(1)}
          disabled={!pagination.hasPrevPage}
          className="p-2 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          title="First page"
        >
          <ChevronFirst className="w-4 h-4" />
        </button>

        <button
          onClick={() => onPageChange(pagination.currentPage - 1)}
          disabled={!pagination.hasPrevPage}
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
          disabled={!pagination.hasNextPage}
          className="p-2 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          title="Next page"
        >
          <FaChevronRight className="w-4 h-4" />
        </button>

        <button
          onClick={handleLastPage}
          disabled={
            !pagination.hasNextPage ||
            pagination.currentPage === pagination.totalPages
          }
          className="p-2 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          title="Last page"
        >
          <ChevronLast className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
