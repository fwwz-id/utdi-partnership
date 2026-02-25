"use client";

import { PartnerRequestStatus } from "@/prisma/generated/enums";

export async function updatePartnerStatus(
  slug: string,
  status: PartnerRequestStatus
) {
  const response = await fetch(`/api/admin/partners/${slug}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ status }),
  });

  if (!response.ok) {
    throw new Error("Failed to update partner status");
  }

  return response.json();
}
