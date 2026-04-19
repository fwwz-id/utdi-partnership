"use client";

import type {
  DocumentStatus,
  DocumentType,
  PartnershipEditRequestStatus,
  PartnershipStatus,
} from "@/prisma/generated/enums";

export async function fetchPartnershipFilterOptions() {
  const res = await fetch("/api/admin/partnerships/filter-options")
  if (!res.ok) {
    throw new Error("Failed to fetch filter options")
  }
  return res.json() as Promise<{ countries: string[]; faculties: string[] }>
}

type FetchPartnershipsParams = {
  search?: string;
  documentStatus?: DocumentStatus;
  partnershipStatus?: PartnershipStatus;
  editRequestStatus?: PartnershipEditRequestStatus;
  onlyMine?: boolean;
  requestorId?: string;
  partnerCountry?: string;
  faculty?: string;
  documentType?: DocumentType;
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
  if (params.editRequestStatus)
    searchParams.set("editRequestStatus", params.editRequestStatus);
  if (params.onlyMine) searchParams.set("mine", "true");
  if (params.requestorId) searchParams.set("requestorId", params.requestorId);
  if (params.partnerCountry)
    searchParams.set("partnerCountry", params.partnerCountry);
  if (params.faculty) searchParams.set("faculty", params.faculty);
  if (params.documentType)
    searchParams.set("documentType", params.documentType);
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
