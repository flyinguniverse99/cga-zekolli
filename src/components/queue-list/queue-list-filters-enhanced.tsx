"use client";

import { Search, Calendar as CalendarIcon } from "lucide-react";
import { FaUser, FaUserCircle, FaClock, FaSortAmountDownAlt, FaCommentDots } from "react-icons/fa";
import type { GoogleProfile } from "@/hooks/use-google-profiles";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/libs/utils";
import { format } from "date-fns";
import { Checkbox } from "@/components/ui/checkbox";

interface QueueListFiltersEnhancedProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  reporterFilter: string;
  onReporterFilterChange: (value: string) => void;
  profileFilter: string;
  onProfileFilterChange: (value: string) => void;
  submissionFilter: string;
  onSubmissionFilterChange: (value: string) => void;
  dateFilter: Date | null;
  onDateFilterChange: (date: Date | null) => void;
  pageSize: number;
  onPageSizeChange: (value: number) => void;
  uniqueReporters: string[];
  availableProfiles: GoogleProfile[];
  sortOrder: "newest" | "oldest";
  onSortOrderChange: (value: "newest" | "oldest") => void;
  ownerResponseOnly: boolean;
  onOwnerResponseOnlyChange: (value: boolean) => void;
}

const PAGE_SIZES = [10, 25, 50, 100];

export function QueueListFiltersEnhanced({
  searchTerm,
  onSearchChange,
  reporterFilter,
  onReporterFilterChange,
  profileFilter,
  onProfileFilterChange,
  submissionFilter,
  onSubmissionFilterChange,
  dateFilter,
  onDateFilterChange,
  pageSize,
  onPageSizeChange,
  uniqueReporters,
  availableProfiles,
  sortOrder,
  onSortOrderChange,
  ownerResponseOnly,
  onOwnerResponseOnlyChange,
}: QueueListFiltersEnhancedProps) {
  const clearAllFilters = () => {
    onSearchChange("");
    onReporterFilterChange("all");
    onProfileFilterChange("all");
    onSubmissionFilterChange("all");
    onDateFilterChange(null);
    onOwnerResponseOnlyChange(false);
    onSortOrderChange("newest");
  };

  const hasActiveFilters =
    searchTerm ||
    reporterFilter !== "all" ||
    profileFilter !== "all" ||
    submissionFilter !== "all" ||
    dateFilter ||
    ownerResponseOnly;

  const profileOptions = [
    { value: "all", label: "All Profiles" },
    { value: "no-profile", label: "No Profile Linked" },
    ...availableProfiles.map((profile) => ({
      value: profile.id,
      label: `${profile.name} ${profile.isVerified ? "✓" : ""}`,
    })),
  ];

  return (
    <div className="mb-6 space-y-4">
      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
        <div className="relative flex-grow w-full">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search by review link, reporter, or profile name..."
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

        <div className="relative w-full lg:w-48">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant={"outline"}
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !dateFilter && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dateFilter ? (
                  format(dateFilter, "PPP")
                ) : (
                  <span>Pick a date</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                mode="single"
                selected={dateFilter || undefined}
                onSelect={(date) => onDateFilterChange(date || null)}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="relative w-full lg:w-48">
          <FaClock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <select
            value={submissionFilter}
            onChange={(e) => onSubmissionFilterChange(e.target.value)}
            className="w-full pl-10 pr-8 py-2 bg-gray-800 border border-gray-600 text-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400 appearance-none cursor-pointer"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="submitted">Submitted</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <Checkbox
            id="owner-response"
            checked={ownerResponseOnly}
            onCheckedChange={(checked) => onOwnerResponseOnlyChange(checked as boolean)}
          />
          <label htmlFor="owner-response" className="text-sm text-gray-300 flex items-center gap-1">
            <FaCommentDots className="w-4 h-4" /> Owner responded
          </label>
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

        {availableProfiles.length > 0 && (
          <div className="relative w-full lg:w-56">
            <FaUserCircle className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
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

        <div className="relative w-full lg:w-48">
          <FaSortAmountDownAlt className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <select
            value={sortOrder}
            onChange={(e) => onSortOrderChange(e.target.value as "newest" | "oldest")}
            className="w-full pl-10 pr-8 py-2 bg-gray-800 border border-gray-600 text-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400 appearance-none cursor-pointer"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>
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
          {dateFilter && (
            <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-sm flex items-center gap-1">
              Date: {format(dateFilter, "PPP")}
              <button
                onClick={() => onDateFilterChange(null)}
                className="hover:text-green-300"
              >
                ×
              </button>
            </span>
          )}
          {submissionFilter !== "all" && (
            <span className="bg-yellow-500/20 text-yellow-400 px-3 py-1 rounded-full text-sm flex items-center gap-1">
              Status: {submissionFilter}
              <button
                onClick={() => onSubmissionFilterChange("all")}
                className="hover:text-yellow-300"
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
          {profileFilter !== "all" && (
            <span className="bg-blue-500/20 text-blue-400 px-3 py-1 rounded-full text-sm flex items-center gap-1">
              Profile:{" "}
              {profileFilter === "no-profile"
                ? "No Profile"
                : availableProfiles.find((p) => p.id === profileFilter)?.name}
              <button
                onClick={() => onProfileFilterChange("all")}
                className="hover:text-blue-300"
              >
                ×
              </button>
            </span>
          )}
          {ownerResponseOnly && (
            <span className="bg-red-500/20 text-red-400 px-3 py-1 rounded-full text-sm flex items-center gap-1">
              Owner responded
              <button
                onClick={() => onOwnerResponseOnlyChange(false)}
                className="hover:text-red-300"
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
