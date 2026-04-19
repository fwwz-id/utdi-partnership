/**
 * Public portal visibility (PLAN.md P1.1).
 *
 * Rules (until explicit publicListing flags exist):
 * - Partner institution must be **Approved** (moderation of partner requests).
 * - Partnership must not be **Draft**, must not be soft-deleted, and must include at least one
 *   **approved MoU** document (type MoU, status Approved).
 *
 * Open questions in INITIAL REQUIREMENTS §5.4 may tighten this later (e.g. per-record flags).
 */

import type { Prisma } from "@/prisma/generated/client"
import {
  DocumentStatus,
  DocumentType,
  PartnershipStatus,
  PartnerRequestStatus,
} from "@/prisma/generated/enums"

export const PUBLIC_PARTNERSHIP_STATUSES: PartnershipStatus[] = [
  PartnershipStatus.Active,
  PartnershipStatus.Expiring,
  PartnershipStatus.Expired,
]

export function publicPartnershipWhere(
  extra?: Prisma.PartnershipWhereInput,
): Prisma.PartnershipWhereInput {
  return {
    deletedAt: null,
    status: { in: PUBLIC_PARTNERSHIP_STATUSES },
    partner: {
      requestStatus: PartnerRequestStatus.Approved,
    },
    documents: {
      some: {
        deletedAt: null,
        type: DocumentType.MoU,
        status: DocumentStatus.Approved,
      },
    },
    ...extra,
  }
}

export const publicApprovedPartnerWhere: Prisma.PartnerWhereInput = {
  requestStatus: PartnerRequestStatus.Approved,
  partnerships: {
    some: publicPartnershipWhere(),
  },
}
