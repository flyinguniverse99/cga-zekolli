"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface PreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  content: string;
  onConfirm: () => void;
  reviewData?: {
    businessName?: string;
    reviewer?: string;
    reviewText?: string;
    hasResponseFromOwner?: boolean;
    reviewerName?: string;
  };
}

export function PreviewModal({
  isOpen,
  onClose,
  title,
  content,
  onConfirm,
  reviewData,
}: PreviewModalProps) {
  const businessName = reviewData?.businessName || "N/A";
  const reviewerName = reviewData?.reviewerName || reviewData?.reviewer || "N/A";

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[525px] bg-gray-800 border-gray-700 text-gray-300">
        <DialogHeader>
          <DialogTitle className="text-cyan-400">{title}</DialogTitle>
          <DialogDescription>
            {reviewData
              ? "Confirm the details of the review before proceeding."
              : "Review the generated content below."}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          {reviewData && (
            <>
              <div className="flex justify-between items-center">
                <h4 className="font-semibold text-gray-200">Business Name:</h4>
                <p className="text-right">{businessName}</p>
              </div>
              <div className="flex justify-between items-center">
                <h4 className="font-semibold text-gray-200">Reviewer:</h4>
                <p className="text-right">{reviewerName}</p>
              </div>
              {reviewData.hasResponseFromOwner !== undefined && (
                 <div className="flex justify-between items-center">
                    <h4 className="font-semibold text-gray-200">Owner Response:</h4>
                    <Badge variant={reviewData.hasResponseFromOwner ? "destructive" : "default"}>
                        {reviewData.hasResponseFromOwner ? "Yes" : "No"}
                    </Badge>
                 </div>
              )}
            </>
          )}
          <div>
            <h4 className="font-semibold text-gray-200 mb-2">
              {reviewData ? "Review Text / Script:" : "Content:"}
            </h4>
            <p className="text-sm bg-gray-700 p-3 rounded-md max-h-40 overflow-y-auto">
              {content}
            </p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={onConfirm}>
            Confirm
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
