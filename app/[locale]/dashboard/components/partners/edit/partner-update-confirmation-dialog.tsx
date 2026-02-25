"use client";

import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type PartnerUpdateConfirmationDialogProps = {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  isLoading?: boolean;
  partnerName?: string;
};

export function PartnerUpdateConfirmationDialog({
  isOpen,
  onConfirm,
  onCancel,
  isLoading = false,
  partnerName = "Partner",
}: PartnerUpdateConfirmationDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="sm:max-w-106.25">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-yellow-100">
              <AlertCircle className="h-5 w-5 text-yellow-600" />
            </div>
            <DialogTitle>Confirm Update</DialogTitle>
          </div>
        </DialogHeader>

        <DialogDescription className="space-y-3 pt-2">
          <span>
            You are about to update <strong>{partnerName}</strong>.
          </span>
          <div className="rounded-lg bg-blue-50 p-3 text-sm text-blue-900">
            <span className="font-semibold mb-1">After this update:</span>
            <ul className="list-disc list-inside space-y-1">
              <li>Partner status will be set to <strong>Pending</strong></li>
              <li>Admin approval is required</li>
              <li>Changes will be reviewed by administrators</li>
            </ul>
          </div>
          <span className="text-sm text-muted-foreground">
            Do you want to proceed?
          </span>
        </DialogDescription>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? "Updating..." : "Confirm Update"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
