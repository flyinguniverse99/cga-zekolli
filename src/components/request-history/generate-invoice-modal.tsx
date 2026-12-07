"use client";

import { useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { GoogleProfile } from "@/hooks/use-google-profiles";

interface GenerateInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  selectedItems: Array<{ price?: number }>;
  profile?: GoogleProfile;
}

export function GenerateInvoiceModal({
  isOpen,
  onClose,
  onConfirm,
  selectedItems,
  profile,
}: GenerateInvoiceModalProps) {
  const totalAmount = useMemo(
    () => selectedItems.reduce((sum, item) => sum + (item.price || 0), 0),
    [selectedItems]
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gray-800 border-gray-700 text-white">
        <DialogHeader>
          <DialogTitle className="text-cyan-400">
            {profile ? "Confirm Invoice Generation" : "Invoice Generation Error"}
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            {profile
              ? "You are about to generate an invoice for the selected items. Please review the details below."
              : "Could not generate invoice because the associated profile could not be found."}
          </DialogDescription>
        </DialogHeader>

        {profile ? (
          <div className="space-y-4 my-4">
            <div>
              <span className="font-semibold text-gray-300">Customer:</span>
              <span className="ml-2">{profile.name}</span>
            </div>
            <div>
              <span className="font-semibold text-gray-300">
                Number of Reviews:
              </span>
              <span className="ml-2">{selectedItems.length}</span>
            </div>
            <div>
              <span className="font-semibold text-gray-300">Total Amount:</span>
              <span className="ml-2 font-bold text-cyan-400">
                ${totalAmount.toFixed(2)}
              </span>
            </div>
          </div>
        ) : (
          <div className="my-4 text-red-400">
            Please ensure all selected items belong to a valid profile that has not been deleted.
          </div>
        )}

        <DialogFooter>
          <Button onClick={onClose} variant="secondary">
            {profile ? "Cancel" : "Close"}
          </Button>
          {profile && (
            <Button
              onClick={onConfirm}
              className="bg-cyan-600 hover:bg-cyan-500"
            >
              Confirm & Generate
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
