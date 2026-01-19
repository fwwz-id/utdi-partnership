"use client";

import { useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";

import { PartnershipStatus } from "@/prisma/generated/enums";

interface PartnershipStatusBadgeProps {
  status: PartnershipStatus;
  variant?: "default" | "secondary" | "destructive" | "outline" | "success" | "warning";
}

const statusVariantMap: Record<PartnershipStatus, "default" | "secondary" | "destructive" | "outline" | "success" | "warning"> = {
  Draft: "outline",
  Active: "success",
  Expiring: "warning",
  Expired: "destructive",
};

export function PartnershipStatusBadge({ status, variant }: PartnershipStatusBadgeProps) {
  const t = useTranslations("partnership.status");
  const selectedVariant = variant || statusVariantMap[status];
  
  const label = t(status.toLowerCase() as Lowercase<keyof typeof statusVariantMap>);

  return <Badge variant={selectedVariant}>{label}</Badge>;
}
