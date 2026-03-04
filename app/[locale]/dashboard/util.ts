import type { DashboardLayoutSlots } from "./layout"

import {
  DocumentStatus,
  DocumentType,
  PartnershipStatus,
  UserRole,
} from "@/prisma/generated/enums"

export function renderSlotByRole(slots: DashboardLayoutSlots, role: UserRole) {
  switch (role) {
    case UserRole.Admin:
    case UserRole.Moderator:
    case UserRole.InternalViewer:
      return slots.admin
    case UserRole.Requestor:
      return slots.requestor
    default:
      return slots.requestor
  }
}

export function getPartnershipStatusKey(
  status: PartnershipStatus,
): "draft" | "active" | "expiring" | "expired" {
  return status.toLowerCase() as "draft" | "active" | "expiring" | "expired"
}

export function getDocumentStatusKey(
  status: DocumentStatus,
): "submitted" | "approved" | "rejected" {
  return status.toLowerCase() as "submitted" | "approved" | "rejected"
}

export function getDocumentTypeKey(
  type: DocumentType,
): "mou" | "moa" | "ia" | "pks" | "supporting" {
  return type.toLowerCase() as "mou" | "moa" | "ia" | "pks" | "supporting"
}
