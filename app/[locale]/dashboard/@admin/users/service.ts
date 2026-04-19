"use client"

import type { ListUsersForAdminInput } from "./list-users-query"

export async function fetchUsers(input: ListUsersForAdminInput) {
  const params = new URLSearchParams()
  if (input.search) params.set("search", input.search)
  if (input.page) params.set("page", String(input.page))
  if (input.limit) params.set("limit", String(input.limit))

  const res = await fetch(`/api/admin/users?${params.toString()}`)

  if (!res.ok) {
    throw new Error("Failed to fetch users")
  }

  return res.json()
}
