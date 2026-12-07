"use client";

import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

interface ClientPaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}

export function ClientPagination({ currentPage, totalPages, onPageChange }: ClientPaginationProps) {
    const maxPagesToShow = 5;

    const generatePageNumbers = () => {
        const pageNumbers: (number | string)[] = [];
        if (totalPages <= maxPagesToShow) {
            for (let i = 1; i <= totalPages; i++) {
                pageNumbers.push(i);
            }
        } else {
            const half = Math.floor(maxPagesToShow / 2);
            if (currentPage <= half) {
                for (let i = 1; i < maxPagesToShow; i++) {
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
        }
        return pageNumbers;
    };

    if (totalPages <= 1) {
        return null;
    }

    return (
        <div className="flex justify-center items-center space-x-2 mt-8">
            <button
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1 rounded-md bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <FaChevronLeft />
            </button>

            {generatePageNumbers().map((page, index) => (
                <button
                    key={index}
                    onClick={() => typeof page === 'number' && onPageChange(page)}
                    disabled={typeof page !== 'number' || page === currentPage}
                    className={`px-3 py-1 rounded-md ${
                        page === currentPage
                            ? "bg-cyan-500 text-white"
                            : typeof page === 'number'
                            ? "bg-gray-700 hover:bg-gray-600"
                            : "bg-transparent text-gray-400"
                    }`}
                >
                    {page}
                </button>
            ))}

            <button
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-3 py-1 rounded-md bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <FaChevronRight />
            </button>
        </div>
    );
}
