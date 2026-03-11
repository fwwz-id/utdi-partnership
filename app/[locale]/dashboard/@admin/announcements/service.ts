"use client";

import type { GetAnnouncementsParams } from "./action";

export async function fetchAnnouncements(params: GetAnnouncementsParams) {
  const searchParams = new URLSearchParams();

  if (params.search) searchParams.set("search", params.search);
  if (params.category) searchParams.set("category", params.category);
  if (params.published !== undefined)
    searchParams.set("published", String(params.published));
  if (params.sortBy) searchParams.set("sortBy", params.sortBy);
  if (params.page) searchParams.set("page", params.page.toString());
  if (params.limit) searchParams.set("limit", params.limit.toString());

  const response = await fetch(
    `/api/admin/announcements?${searchParams.toString()}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch announcements");
  }

  return response.json();
}
