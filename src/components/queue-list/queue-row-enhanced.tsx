"use client";

import { useState } from "react";
import { FaTrash, FaPlay, FaEye, FaCheckCircle, FaUser, FaReply, FaSync, FaEllipsisV } from "react-icons/fa";
import { formatDate, formatPrice } from "@/libs/utils/queue-validation";
import type { QueueItemWithProfile } from "@/hooks/use-queue-with-profiles";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { QueueItemDetailsModal } from "./queue-item-details-modal";

interface QueueRowEnhancedProps {
  item: QueueItemWithProfile;
  onUpdate: (id: string, updates: Partial<QueueItemWithProfile>) => Promise<boolean>;
  onInitiateRemoval: (item: QueueItemWithProfile) => void;
  onRemove: (id: string) => void;
  onViewRequest?: (requestId: string) => void;
  onRefreshResponseStatus: (id: string) => Promise<void>;
  isRemoving?: boolean;
  userRole?: "admin" | "reporter" | "editor" | "viewer";
}

export function QueueRowEnhanced({
  item,
  onUpdate,
  onInitiateRemoval,
  onRemove,
  onViewRequest,
  onRefreshResponseStatus,
  isRemoving = false,
  userRole,
}: QueueRowEnhancedProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const isReporter = userRole === "reporter";

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await onRefreshResponseStatus(item.id!);
    setIsRefreshing(false);
  };


  const canInitiateRemoval = item.submissionStatus === "pending" && !item.hasOwnerResponse;

  return (
    <tr className={`border-t border-gray-700 hover:bg-gray-800/50 transition-colors ${item.hasOwnerResponse ? 'bg-yellow-900/20' : ''}`}>
      {/* Reviewer Name Column */}
      <td className="px-4 py-3 truncate max-w-xs">
        <div className="text-gray-300/80" title={item.reviewer}>
          <div className="flex items-center gap-2">
            <a
              href={item.reviewLink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-400 hover:text-cyan-300 hover:underline"
            >
              {item.reviewer}
            </a>
            {item.hasOwnerResponse && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <FaReply className="text-yellow-400" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Owner has responded to this review.</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
        </div>
      </td>
      
      {/* Other columns remain unchanged */}
      <td className="px-4 py-3 text-gray-300/80 font-medium">{formatPrice(item.price)}</td>
      <td className="px-4 py-3 text-gray-300/80">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-purple-500/20 rounded-full flex items-center justify-center">
            <span className="text-purple-400 text-xs font-medium">{item.reporter.charAt(0).toUpperCase()}</span>
          </div>
          <span className="truncate max-w-[150px]" title={item.reporter}>
            {item.reporter}
          </span>
        </div>
      </td>
      <td className="px-4 max-w-[150px] py-3 overflow-hidden">
        {item.profile ? (
          <div className="flex items-center gap-2">
            <a href={item.profile.profileUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
              {item.profile.profileImage && (
                <img
                  src={item.profile.profileImage || "/placeholder.svg"}
                  alt={item.profile.name}
                  className="w-8 h-8 rounded-full object-cover"
                />
              )}
              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  <span className="text-gray-300 text-sm font-medium truncate" title={item.profile.name}>
                    {item.profile.name}
                  </span>
                  {item.profile.isVerified && <FaCheckCircle className="text-green-400 text-xs flex-shrink-0" />}
                </div>
                <div className="text-xs text-gray-400">⭐ {item.profile.reviewCount} reviews</div>
              </div>
            </a>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-gray-500">
            <FaUser className="text-gray-500" />
            <span className="text-sm">No profile linked</span>
          </div>
        )}
      </td>
      <td className="px-4 py-3 text-gray-300/80 truncate max-w-xs">
        <span className="text-gray-400 text-sm truncate block" title={item.reviewText}>
          {item.reviewText}
        </span>
      </td>
      <td className="px-4 py-3 text-gray-300/80 truncate max-w-xs">
        <span className="text-gray-400 text-sm truncate block" title={item.notes}>
          {item.notes || "No notes"}
        </span>
      </td>
      <td className="px-4 py-3 text-gray-300/80 text-sm">{formatDate(item.addedAt)}</td>
      <td className="px-4 py-3 text-right">
        <TooltipProvider>
          <div className="flex justify-end space-x-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => setIsDetailsOpen(true)}
                  className="bg-gray-600 hover:bg-gray-500 text-gray-300 p-2 rounded-md transition-colors"
                >
                  <FaEllipsisV className="w-4 h-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <p>View Details</p>
              </TooltipContent>
            </Tooltip>
            {item.requestId && onViewRequest && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => onViewRequest(item.requestId!)}
                    className="bg-gray-600 hover:bg-gray-500 text-gray-300 p-2 rounded-md transition-colors"
                  >
                    <FaEye className="w-4 h-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>View Request Details</p>
                </TooltipContent>
              </Tooltip>
            )}
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={handleRefresh}
                  disabled={isRefreshing}
                  className="bg-blue-600 hover:bg-blue-500 text-white p-2 rounded-md transition-colors"
                >
                  {isRefreshing ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    <FaSync />
                  )}
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Refresh owner response status</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => onInitiateRemoval(item)}
                  disabled={!canInitiateRemoval || isReporter}
                  className="bg-green-500/20 hover:bg-green-500/30 text-green-400 p-2 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FaPlay />
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{isReporter ? "Action disabled for reporters" : canInitiateRemoval ? "Initiate Removal" : "Cannot initiate removal (owner responded)"}</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => onRemove(item.id!)}
                  disabled={isRemoving || item.submissionStatus !== "pending" || isReporter}
                  className="bg-red-500/20 hover:bg-red-500/30 text-red-400 p-2 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isRemoving ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-400"></div>
                  ) : (
                    <FaTrash />
                  )}
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <p>
                  {isReporter ? "Action disabled for reporters" :
                   item.submissionStatus !== "pending"
                    ? "Cannot remove submitted items"
                    : isRemoving
                    ? "Removing..."
                    : "Remove"}
                </p>
              </TooltipContent>
            </Tooltip>
          </div>
        </TooltipProvider>
        <QueueItemDetailsModal
          item={item}
          isOpen={isDetailsOpen}
          onClose={() => setIsDetailsOpen(false)}
          onUpdate={onUpdate}
          userRole={userRole}
        />
      </td>
    </tr>
  );
}