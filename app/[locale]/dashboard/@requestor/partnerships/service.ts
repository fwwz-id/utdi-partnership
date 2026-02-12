"use client";

import { DocumentStatus } from "@/prisma/generated/enums";

export type GetPartnershipsParams = {
  search?: string;
  documentStatus?: DocumentStatus;
  onlyMine?: boolean;
  requestorId?: string;
  sortBy?: "newest" | "oldest" | "expiring";
  page?: number;
  limit?: number;
};

export async function fetchPartnerships(params: GetPartnershipsParams = {}) {
  const {
    search,
    documentStatus,
    onlyMine = false,
    requestorId,
    sortBy = "newest",
    page = 1,
    limit = 10,
  } = params;

  const qs = new URLSearchParams();

  if (search) qs.set("search", search);
  if (documentStatus) qs.set("documentStatus", documentStatus);
  if (onlyMine && requestorId) qs.set("userId", requestorId);
  if (sortBy) qs.set("sortBy", sortBy);
  if (page && page > 1) qs.set("page", String(page));
  if (limit && limit !== 10) qs.set("limit", String(limit));

  const res = await fetch(`/api/partnership?${qs.toString()}`);

  if (!res.ok) {
    throw new Error("Failed to fetch partnerships");
  }

  return res.json();
}
