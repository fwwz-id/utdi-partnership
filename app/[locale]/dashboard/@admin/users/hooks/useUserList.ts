"use client"

import { useCallback, useEffect, useState, useTransition } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useDebounce } from "@uidotdev/usehooks"

import { UserRole } from "@/prisma/generated/enums"

import { fetchUsers } from "../service"

type AdminUserRow = {
  id: string
  name: string
  email: string
  role: UserRole
  image: string | null
  createdAt: string
}

type Pagination = {
  page: number
  limit: number
  total: number
  totalPages: number
  hasNext: boolean
  hasPrev: boolean
}

export function useUserList() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  const [users, setUsers] = useState<AdminUserRow[]>([])
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
    hasNext: false,
    hasPrev: false,
  })

  const [searchQuery, setSearchQuery] = useState(
    searchParams.get("search") || "",
  )
  const debouncedSearch = useDebounce(searchQuery, 400)
  const page = parseInt(searchParams.get("page") || "1", 10)

  const loadUsers = useCallback(async () => {
    const data = await fetchUsers({
      search: debouncedSearch || undefined,
      page,
      limit: 20,
    })

    setUsers(data.users || [])
    setPagination(data.pagination || pagination)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, page])

  useEffect(() => {
    startTransition(() => {
      loadUsers()
    })
  }, [loadUsers])

  const updateURL = useCallback(
    (updates: { search?: string; page?: number }) => {
      const params = new URLSearchParams(searchParams.toString())
      if (updates.search !== undefined) {
        if (updates.search) params.set("search", updates.search)
        else params.delete("search")
      }
      if (updates.page !== undefined) {
        if (updates.page > 1) params.set("page", String(updates.page))
        else params.delete("page")
      }
      router.push(`?${params.toString()}`, { scroll: false })
    },
    [router, searchParams],
  )

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchQuery(value)
      updateURL({ search: value, page: 1 })
    },
    [updateURL],
  )

  const handlePageChange = useCallback(
    (nextPage: number) => {
      updateURL({ page: nextPage })
    },
    [updateURL],
  )

  return {
    users,
    pagination,
    isPending,
    searchQuery,
    handleSearchChange,
    handlePageChange,
    refetch: loadUsers,
  }
}
