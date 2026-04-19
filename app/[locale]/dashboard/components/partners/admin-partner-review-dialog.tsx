"use client";

import { useState, useTransition } from "react";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { PartnerCategory, PartnerRequestStatus } from "@/prisma/generated/enums";
import { updatePartnerStatus } from "../../@admin/partners/hooks/usePartnerStatusUpdate";
import { Separator } from "@/components/ui/separator";

type Partner = {
  id: string;
  slug: string;
  name: string;
  website: string | null;
  category: PartnerCategory;
  country: string;
  requestStatus: PartnerRequestStatus;
  partnerships: { id: string }[];
};

type PartnerReviewDialogProps = {
  partner: Partner;
  onClose: () => void;
};

const statusColors = {
  [PartnerRequestStatus.Pending]: "bg-yellow-100 text-yellow-800",
  [PartnerRequestStatus.Approved]: "bg-green-100 text-green-800",
  [PartnerRequestStatus.Rejected]: "bg-red-100 text-red-800",
};

export function PartnerReviewDialog({ partner, onClose }: PartnerReviewDialogProps) {
  const router = useRouter();
  const t = useTranslations("dashboard.partner.review");
  const [status, setStatus] = useState<PartnerRequestStatus>(partner.requestStatus);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const hasChanges = status !== partner.requestStatus

  const handleSave = () => {
    setError(null);
    startTransition(async () => {
      try {
        await updatePartnerStatus(partner.slug, status);
        router.refresh();
        onClose();
      } catch (err) {
        setError("Failed to update partner status. Please try again.");
        console.error("Error updating partner status:", err);
      }
    });
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>
            {t("description")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Partner Summary */}
          <div className="space-y-3 rounded-md border p-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-semibold text-sm">{partner.name}</h4>
              <Badge className={statusColors[partner.requestStatus]}>
                Current: {partner.requestStatus}
              </Badge>
            </div>
            <div className="grid grid-cols-1 gap-1 text-sm text-muted-foreground sm:grid-cols-2">
              <p>Category: {partner.category}</p>
              <p>Country: {partner.country}</p>
              <p>Active MoUs: {partner.partnerships.length}</p>
              <p>Website: {partner.website ? "Available" : "—"}</p>
            </div>
          </div>

          <Separator />

          {partner.requestStatus === PartnerRequestStatus.Pending && (
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                disabled={isPending}
                onClick={() => setStatus(PartnerRequestStatus.Approved)}
              >
                Approve
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={isPending}
                onClick={() => setStatus(PartnerRequestStatus.Rejected)}
              >
                Reject
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={isPending}
                onClick={() => setStatus(PartnerRequestStatus.Pending)}
              >
                Keep Pending
              </Button>
            </div>
          )}

          {/* Status Selector */}
          <div className="space-y-2">
            <label className="text-sm font-medium">
              {t("status_label")}
            </label>
            <Select
              value={status}
              onValueChange={(value) => setStatus(value as PartnerRequestStatus)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={PartnerRequestStatus.Pending}>
                  Pending
                </SelectItem>
                <SelectItem value={PartnerRequestStatus.Approved}>
                  Approved
                </SelectItem>
                <SelectItem value={PartnerRequestStatus.Rejected}>
                  Rejected
                </SelectItem>
              </SelectContent>
            </Select>
            <div className="mt-2">
              <Badge className={statusColors[status]}>
                New: {status}
              </Badge>
            </div>
          </div>

          {/* Error Alert */}
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isPending}>
            {t("cancel")}
          </Button>
          <Button onClick={handleSave} disabled={isPending || !hasChanges}>
            {isPending ? t("saving") : t("save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
