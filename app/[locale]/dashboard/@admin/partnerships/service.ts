"use client";

import type {
  DocumentStatus,
  PartnershipStatus,
} from "@/prisma/generated/enums";

type FetchPartnershipsParams = {
  search?: string;
  documentStatus?: DocumentStatus;
  partnershipStatus?: PartnershipStatus;
  sortBy?: "newest" | "oldest" | "expiring";
  page?: number;
  limit?: number;
};

export async function fetchPartnerships(params: FetchPartnershipsParams) {
  const searchParams = new URLSearchParams();

  if (params.search) searchParams.set("search", params.search);
  if (params.documentStatus)
    searchParams.set("documentStatus", params.documentStatus);
  if (params.partnershipStatus)
    searchParams.set("partnershipStatus", params.partnershipStatus);
  if (params.sortBy) searchParams.set("sortBy", params.sortBy);
  if (params.page) searchParams.set("page", params.page.toString());
  if (params.limit) searchParams.set("limit", params.limit.toString());

  const response = await fetch(
    `/api/admin/partnerships?${searchParams.toString()}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch partnerships");
  }

  return response.json();
}
