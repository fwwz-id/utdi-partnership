
"use client";

import { PartnerCategory } from "@/prisma/generated/enums";

export type GetPartnersParams = {
  search?: string;
  category?: PartnerCategory | null;
  onlyMine?: boolean;
  requestorId?: string;
  page?: number;
  limit?: number;
};

export async function fetchPartners(params: GetPartnersParams = {}) {
  const {
    search,
    category,
    onlyMine = false,
    requestorId,
    page = 1,
    limit = 10,
  } = params;

  const qs = new URLSearchParams();

  if (search) qs.set("search", search);
  if (category) qs.set("category", category);
  if (onlyMine && requestorId) qs.set("userId", requestorId);
  if (page && page > 1) qs.set("page", String(page));
  if (limit && limit !== 10) qs.set("limit", String(limit));

  const res = await fetch(`/api/partner?${qs.toString()}`);

  if (!res.ok) {
    throw new Error("Failed to fetch partners");
  }

  return res.json();
}