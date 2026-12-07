"use client";

import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { Button } from "@/components/ui/button";

interface InvoicePaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function InvoicePagination({
  currentPage,
  totalPages,
  onPageChange,
}: InvoicePaginationProps) {
    
    const getPageNumbers = () => {
        const pageNumbers: (string | number)[] = [];
        const maxPagesToShow = 7;
        const half = Math.floor(maxPagesToShow / 2);

        if (totalPages <= maxPagesToShow) {
            for (let i = 1; i <= totalPages; i++) {
                pageNumbers.push(i);
            }
        } else if (currentPage <= half) {
            for (let i = 1; i <= maxPagesToShow - 1; i++) {
                pageNumbers.push(i);
            }
            pageNumbers.push("...");
            pageNumbers.push(totalPages);
        } else if (currentPage >= totalPages - half) {
            pageNumbers.push(1);
            pageNumbers.push("...");
            for (let i = totalPages - (maxPagesToShow - 2); i <= totalPages; i++) {
                pageNumbers.push(i);
            }
        } else {
            pageNumbers.push(1);
            pageNumbers.push("...");
            for (let i = currentPage - 1; i <= currentPage + 1; i++) {
                pageNumbers.push(i);
            }
            pageNumbers.push("...");
            pageNumbers.push(totalPages);
        }

        return pageNumbers;
    };

    if (totalPages <= 1) {
        return null;
    }

    return (
        <div className="flex justify-center items-center gap-2 mt-8">
            <Button
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
            >
                <FaChevronLeft className="h-3 w-3" />
                <span>Previous</span>
            </Button>

            <div className="flex items-center gap-1">
                {getPageNumbers().map((page, index) =>
                    typeof page === "number" ? (
                        <Button
                            key={index}
                            onClick={() => onPageChange(page)}
                            variant={currentPage === page ? "default" : "ghost"}
                            size="sm"
                            className="w-9 h-9"
                        >
                            {page}
                        </Button>
                    ) : (
                        <span key={index} className="px-2 py-1 text-gray-500">
                            {page}
                        </span>
                    )
                )}
            </div>

            <Button
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
            >
                <span>Next</span>
                <FaChevronRight className="h-3 w-3" />
            </Button>
        </div>
    );
}
