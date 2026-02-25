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
          <div className="space-y-2">
            <h4 className="font-semibold text-sm">{partner.name}</h4>
            <div className="text-sm text-muted-foreground space-y-1">
              <p>Category: {partner.category}</p>
              <p>Country: {partner.country}</p>
              <p>Active MoUs: {partner.partnerships.length}</p>
            </div>
          </div>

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
                Current: {status}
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
          <Button onClick={handleSave} disabled={isPending}>
            {isPending ? t("saving") : t("save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
