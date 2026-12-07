import { Search } from "lucide-react";
import { QueueRowEnhanced } from "./queue-row-enhanced";
import type { QueueItemWithProfile } from "@/hooks/use-queue-with-profiles";
import { Button } from "@/components/ui/button";

interface QueueListTableEnhancedProps {
  queueItems: QueueItemWithProfile[];
  loading: boolean;
  searchTerm: string;
  reporterFilter: string;
  profileFilter: string;
  submissionFilter: string;
  onInitiateRemoval: (item: QueueItemWithProfile) => void;
  onRemove: (id: string) => void;
  onUpdate: (id: string, updates: Partial<QueueItemWithProfile>) => Promise<boolean>;
  onViewRequest?: (requestId: string) => void;
  removingIds: Set<string>;
  onClearFilters: () => void;
  onRefreshResponseStatus: (id: string) => Promise<void>;
  userRole?: "admin" | "reporter" | "editor" | "viewer";
}

export function QueueListTableEnhanced({
  queueItems,
  loading,
  searchTerm,
  reporterFilter,
  profileFilter,
  submissionFilter,
  onInitiateRemoval,
  onRemove,
  onUpdate,
  onViewRequest,
  removingIds,
  onClearFilters,
  onRefreshResponseStatus,
  userRole,
}: QueueListTableEnhancedProps) {
  if (loading && queueItems.length === 0) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400"></div>
        <span className="ml-2 text-gray-300">Loading queue...</span>
      </div>
    );
  }

  if (queueItems.length === 0) {
    const hasFilters =
      searchTerm ||
      reporterFilter !== "all" ||
      profileFilter !== "all" ||
      submissionFilter !== "all";

    return (
      <div className="text-center py-8 text-gray-300/50 border border-dashed border-gray-700 rounded-lg">
        <div className="mb-4 text-cyan-400">
          <Search className="h-16 w-16 mx-auto" />
        </div>
        <h3 className="text-xl font-medium text-gray-300 mb-2">
          {hasFilters ? "No items match your filters" : "Your queue is empty"}
        </h3>
        <p className="text-gray-500 max-w-md mx-auto">
          {hasFilters
            ? "Try adjusting your search or filter settings to see more items."
            : "Add review links to get started."}
        </p>
        {hasFilters && (
          <div className="mt-4">
            <Button onClick={onClearFilters}>Clear Filters</Button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="border border-gray-700 rounded-lg overflow-hidden relative">
      {loading && (
        <div className="absolute inset-0 bg-gray-800 bg-opacity-50 flex justify-center items-center z-10">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400"></div>
          <span className="ml-2 text-gray-300">Updating queue...</span>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1200px]">
          <thead className="bg-gray-800">
            <tr>
              <th className="px-4 py-2 text-left text-gray-300">Reviewer</th>
              <th className="px-4 py-2 text-left text-gray-300">Price</th>
              <th className="px-4 py-2 text-left text-gray-300">Reporter</th>
              <th className="px-4 py-2 text-left text-gray-300">Profile</th>
              <th className="px-4 py-2 text-left text-gray-300">Review Text</th>
              <th className="px-4 py-2 text-left text-gray-300">Notes</th>
              <th className="px-4 py-2 text-left text-gray-300">Added</th>
              <th className="px-4 py-2 text-right text-gray-300">Actions</th>
            </tr>
          </thead>
          <tbody>
            {queueItems.map((item) => (
              <QueueRowEnhanced
                key={item.id}
                item={item}
                onInitiateRemoval={onInitiateRemoval}
                onRemove={onRemove}
                onUpdate={onUpdate}
                onViewRequest={onViewRequest}
                isRemoving={removingIds.has(item.id!)}
                onRefreshResponseStatus={onRefreshResponseStatus}
                userRole={userRole}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
