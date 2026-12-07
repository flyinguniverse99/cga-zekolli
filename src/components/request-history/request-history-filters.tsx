"use client";

import { useMemo, useCallback } from "react";
import { Search, Filter, Download } from "lucide-react";
import { FaUser, FaGoogle } from "react-icons/fa";
import { exportFilteredRequestsToCSV } from "@/libs/csv-export";
import type { ReviewRequest } from "@/hooks/use-request-history";
import type { GoogleProfile } from "@/hooks/use-google-profiles";

interface RequestHistoryFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  statusFilter:
    | "all"
    | "pending"
    | "completed"
    | "failed"
    | "invoiced"
    | "not-invoiced";
  onStatusFilterChange: (
    value:
      | "all"
      | "pending"
      | "completed"
      | "failed"
      | "invoiced"
      | "not-invoiced"
  ) => void;
  reporterFilter: string;
  onReporterFilterChange: (value: string) => void;
  profileFilter: string;
  onProfileFilterChange: (value: string) => void;
  availableProfiles: GoogleProfile[];
  pageSize: number;
  onPageSizeChange: (value: number) => void;
  allRequests: ReviewRequest[];
  filteredRequestCount: number;
}

const PAGE_SIZES = [10, 25, 50, 100];

export function RequestHistoryFilters({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  reporterFilter,
  onReporterFilterChange,
  profileFilter,
  onProfileFilterChange,
  availableProfiles,
  pageSize,
  onPageSizeChange,
  allRequests = [],
  filteredRequestCount,
}: RequestHistoryFiltersProps) {
  const uniqueReporters = useMemo(() => {
    return Array.from(
      new Set(allRequests.map((r) => r.reporter).filter(Boolean))
    );
  }, [allRequests]);

  const clearAllFilters = useCallback(() => {
    onSearchChange("");
    onStatusFilterChange("all");
    onReporterFilterChange("all");
    onProfileFilterChange("all");
  }, [
    onSearchChange,
    onStatusFilterChange,
    onReporterFilterChange,
    onProfileFilterChange,
  ]);

  const handleExportCSV = useCallback(() => {
    if (filteredRequestCount === 0) {
      alert("No data to export");
      return;
    }

    exportFilteredRequestsToCSV(
      allRequests,
      searchTerm,
      statusFilter,
      reporterFilter,
      {
        dateFormat: "locale",
      }
    );
  }, [allRequests, searchTerm, statusFilter, reporterFilter, filteredRequestCount]);

  const hasActiveFilters =
    searchTerm ||
    statusFilter !== "all" ||
    reporterFilter !== "all" ||
    profileFilter !== "all";

  const profileOptions = [
    { value: "all", label: "All Profiles" },
    ...availableProfiles.map((profile) => ({
      value: profile.id,
      label: profile.name,
    })),
  ];

  return (
    <div className="mb-6 space-y-4">
      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
        <div className="relative flex-grow w-full">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search by company, reviewer, reporter, tracking ID, or email..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-600 text-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent"
          />
          {searchTerm && (
            <button
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-300"
            >
              ×
            </button>
          )}
        </div>

        <div className="relative w-full lg:w-56">
          <FaGoogle className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <select
            value={profileFilter}
            onChange={(e) => onProfileFilterChange(e.target.value)}
            className="w-full pl-10 pr-8 py-2 bg-gray-800 border border-gray-600 text-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400 appearance-none cursor-pointer"
          >
            {profileOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="relative w-full lg:w-48">
          <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <select
            value={statusFilter}
            onChange={(e) =>
              onStatusFilterChange(
                e.target.value as any
              )
            }
            className="w-full pl-10 pr-8 py-2 bg-gray-800 border border-gray-600 text-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400 appearance-none cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
            <option value="invoiced">Invoiced</option>
            <option value="not-invoiced">Not Invoiced</option>
          </select>
        </div>

        {uniqueReporters.length > 0 && (
          <div className="relative w-full lg:w-48">
            <FaUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <select
              value={reporterFilter}
              onChange={(e) => onReporterFilterChange(e.target.value)}
              className="w-full pl-10 pr-8 py-2 bg-gray-800 border border-gray-600 text-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400 appearance-none cursor-pointer"
            >
              <option value="all">All Reporters</option>
              {uniqueReporters.map((reporter) => (
                <option key={reporter} value={reporter}>
                  {reporter}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="relative w-full lg:w-40">
          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="w-full px-3 py-2 bg-gray-800 border border-gray-600 text-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400 appearance-none cursor-pointer"
          >
            {PAGE_SIZES.map((size) => (
              <option key={size} value={size}>
                {size} per page
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={handleExportCSV}
          className="w-full lg:w-auto px-4 py-2 bg-gray-800 border-gray-600 text-gray-300 hover:bg-gray-700 hover:text-white flex items-center justify-center gap-2 rounded-lg"
          disabled={filteredRequestCount === 0}
        >
          <Download className="w-4 h-4" />
          <span>Export CSV ({filteredRequestCount})</span>
        </button>
      </div>

      {hasActiveFilters && (
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-sm text-gray-400">Active filters:</span>
          {searchTerm && (
            <span className="bg-cyan-500/20 text-cyan-400 px-3 py-1 rounded-full text-sm flex items-center gap-1">
              Search: "{searchTerm}"
              <button
                onClick={() => onSearchChange("")}
                className="hover:text-cyan-300"
              >
                ×
              </button>
            </span>
          )}
          {profileFilter !== "all" && (
            <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-sm flex items-center gap-1">
              Profile:{" "}
              {availableProfiles.find((p) => p.id === profileFilter)?.name}
              <button
                onClick={() => onProfileFilterChange("all")}
                className="hover:text-green-300"
              >
                ×
              </button>
            </span>
          )}
          {statusFilter !== "all" && (
            <span className="bg-blue-500/20 text-blue-400 px-3 py-1 rounded-full text-sm flex items-center gap-1">
              Status: {statusFilter}
              <button
                onClick={() => onStatusFilterChange("all")}
                className="hover:text-blue-300"
              >
                ×
              </button>
            </span>
          )}
          {reporterFilter !== "all" && (
            <span className="bg-purple-500/20 text-purple-400 px-3 py-1 rounded-full text-sm flex items-center gap-1">
              Reporter: {reporterFilter}
              <button
                onClick={() => onReporterFilterChange("all")}
                className="hover:text-purple-300"
              >
                ×
              </button>
            </span>
          )}
          <button
            onClick={clearAllFilters}
            className="text-sm text-gray-400 hover:text-gray-300 underline ml-2"
          >
            Clear all
          </button>
        </div>
      )}

      <div className="text-sm text-gray-400">
        {filteredRequestCount} results available for export
      </div>
    </div>
  );
}
