"use client";

import type { InternationalStudentsFilterInput } from "./action";

export async function fetchInternationalStudents({
  search,
  program,
  status,
  page = 1,
  limit = 10,
}: InternationalStudentsFilterInput) {
  const params = new URLSearchParams();

  if (search) params.set("search", search);
  if (program) params.set("program", program);
  if (status) params.set("status", status as string);
  if (page) params.set("page", page.toString());
  if (limit) params.set("limit", limit.toString());

  const res = await fetch(`/api/admin/international-students?${params.toString()}`);

  if (!res.ok) {
    throw new Error("Failed to fetch international students");
  }

  return res.json();
}

