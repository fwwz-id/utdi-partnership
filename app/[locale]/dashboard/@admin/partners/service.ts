"use client";

import type { PartnerCategory } from "@/prisma/generated/enums";

type FetchPartnersParams = {
  search?: string;
  category?: PartnerCategory;
  sortBy?: "newest" | "oldest";
  page?: number;
  limit?: number;
};

export async function fetchPartners(params: FetchPartnersParams) {
  const searchParams = new URLSearchParams();

  if (params.search) searchParams.set("search", params.search);
  if (params.category) searchParams.set("category", params.category);
  if (params.sortBy) searchParams.set("sortBy", params.sortBy);
  if (params.page) searchParams.set("page", params.page.toString());
  if (params.limit) searchParams.set("limit", params.limit.toString());

  const response = await fetch(`/api/admin/partners?${searchParams.toString()}`);

  if (!response.ok) {
    throw new Error("Failed to fetch partners");
  }

  return response.json();
}
