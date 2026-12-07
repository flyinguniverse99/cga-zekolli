"use client";

import { Search, Filter, Shield } from "lucide-react";

interface ProfileFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  statusFilter: "all" | "active" | "inactive" | "suspended";
  onStatusFilterChange: (
    value: "all" | "active" | "inactive" | "suspended"
  ) => void;
  verificationFilter: "all" | "verified" | "unverified";
  onVerificationFilterChange: (
    value: "all" | "verified" | "unverified"
  ) => void;
}

export function ProfileFilters({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  verificationFilter,
  onVerificationFilterChange,
}: ProfileFiltersProps) {
  const clearAllFilters = () => {
    onSearchChange("");
    onStatusFilterChange("all");
    onVerificationFilterChange("all");
  };

  const hasActiveFilters =
    searchTerm || statusFilter !== "all" || verificationFilter !== "all";

  return (
    <div className="mb-6 space-y-4">
      <div className="flex flex-col lg:flex-row gap-4">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search by name, location, bio, or tags..."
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

        {/* Status Filter */}
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <select
            value={statusFilter}
            onChange={(e) =>
              onStatusFilterChange(
                e.target.value as "all" | "active" | "inactive" | "suspended"
              )
            }
            className="pl-10 pr-8 py-2 bg-gray-800 border border-gray-600 text-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400 appearance-none cursor-pointer"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>

        {/* Verification Filter */}
        <div className="relative">
          <Shield className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <select
            value={verificationFilter}
            onChange={(e) =>
              onVerificationFilterChange(
                e.target.value as "all" | "verified" | "unverified"
              )
            }
            className="pl-10 pr-8 py-2 bg-gray-800 border border-gray-600 text-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400 appearance-none cursor-pointer"
          >
            <option value="all">All Verification</option>
            <option value="verified">Verified</option>
            <option value="unverified">Unverified</option>
          </select>
        </div>
      </div>

      {/* Active Filters Display */}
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
          {verificationFilter !== "all" && (
            <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-sm flex items-center gap-1">
              Verification: {verificationFilter}
              <button
                onClick={() => onVerificationFilterChange("all")}
                className="hover:text-green-300"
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
    </div>
  );
}
