"use client";

import { useState, useEffect } from "react";
import { Loader2, Save } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { QueueItemWithProfile } from "@/hooks/use-queue-with-profiles";
import { formatDate, formatPrice } from "@/libs/utils/queue-validation";

interface QueueItemDetailsModalProps {
  item: QueueItemWithProfile;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (id: string, updates: Partial<QueueItemWithProfile>) => Promise<boolean>;
  userRole?: "admin" | "reporter" | "editor" | "viewer";
}

export function QueueItemDetailsModal({
  item,
  isOpen,
  onClose,
  onUpdate,
  userRole,
}: QueueItemDetailsModalProps) {
  const [editData, setEditData] = useState({
    reviewer: item.reviewer || "",
    reviewLink: item.reviewLink || "",
    reviewText: item.reviewText || "",
    notes: item.notes || "",
  });

  useEffect(() => {
    if (isOpen) {
      setEditData({
        reviewer: item.reviewer || "",
        reviewLink: item.reviewLink || "",
        reviewText: item.reviewText || "",
        notes: item.notes || "",
      });
    }
  }, [isOpen, item]);

  const isReporter = userRole === "reporter";
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (isReporter) return;
    setIsSaving(true);
    // ensure the saving state renders before executing the update
    await new Promise((resolve) => requestAnimationFrame(resolve));
    try {
      const success = await onUpdate(item.id!, {
        reviewer: editData.reviewer,
        reviewLink: editData.reviewLink,
        reviewText: editData.reviewText,
        notes: editData.notes,
      });
      if (success) {
        onClose();
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] bg-gray-900 border-gray-700 text-gray-100">
        <DialogHeader>
          <DialogTitle className="text-cyan-400">Queue Item Details</DialogTitle>
          <DialogDescription>View and edit all information for this item.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <label className="block text-sm mb-1">Reviewer</label>
            <Input
              value={editData.reviewer}
              onChange={(e) => setEditData({ ...editData, reviewer: e.target.value })}
              disabled={isReporter}
              className="bg-gray-800 border-gray-700 text-gray-100"
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Review Link</label>
            <Input
              value={editData.reviewLink}
              onChange={(e) => setEditData({ ...editData, reviewLink: e.target.value })}
              disabled={isReporter}
              className="bg-gray-800 border-gray-700 text-gray-100"
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Review Text</label>
            <Textarea
              value={editData.reviewText}
              onChange={(e) => setEditData({ ...editData, reviewText: e.target.value })}
              disabled={isReporter}
              className="bg-gray-800 border-gray-700 text-gray-100"
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Notes</label>
            <Textarea
              value={editData.notes}
              onChange={(e) => setEditData({ ...editData, notes: e.target.value })}
              disabled={isReporter}
              className="bg-gray-800 border-gray-700 text-gray-100"
            />
          </div>
          <div className="text-sm space-y-1">
            <p><span className="font-semibold">Price:</span> {formatPrice(item.price)}</p>
            <p><span className="font-semibold">Reporter:</span> {item.reporter}</p>
            <p><span className="font-semibold">Profile:</span> {item.profile?.name || "N/A"}</p>
            <p><span className="font-semibold">Added:</span> {formatDate(item.addedAt)}</p>
            <p><span className="font-semibold">Status:</span> {item.submissionStatus}</p>
            {item.requestId && (
              <p><span className="font-semibold">Request ID:</span> {item.requestId}</p>
            )}
            <p><span className="font-semibold">ID:</span> {item.id}</p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Close</Button>
          {!isReporter && (
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              {isSaving ? "Saving..." : "Save"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
