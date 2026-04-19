"use client"

import { useCallback, useEffect, useState, useTransition } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useDebounce } from "@uidotdev/usehooks"
import { useTranslations } from "next-intl"
import { SearchIcon } from "lucide-react"
import { useSession } from "@/lib/auth/client"

import { PageDescription } from "../../components/common/page-description"
import { Button } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { InternationalStudentsPagination } from "../../components/international-students/international-students-pagination"

type LogRow = {
  id: string
  createdAt: string
  action: string
  endpoint: string
  severity: string
  ipAddress: string
  user: { name: string; email: string }
}

export default function DashboardLogsPage() {
  const t = useTranslations("dashboard.logs")
  const { data: session } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()
  const [isCleaning, setIsCleaning] = useState(false)
  const [cleanupMessage, setCleanupMessage] = useState<string | null>(null)

  const [logs, setLogs] = useState<LogRow[]>([])
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 25,
    total: 0,
    totalPages: 1,
    hasNext: false,
    hasPrev: false,
  })

  const [searchQuery, setSearchQuery] = useState(
    searchParams.get("search") || "",
  )
  const debouncedSearch = useDebounce(searchQuery, 400)
  const page = parseInt(searchParams.get("page") || "1", 10)

  const load = useCallback(async () => {
    const params = new URLSearchParams()
    if (debouncedSearch) params.set("search", debouncedSearch)
    params.set("page", String(page))
    params.set("limit", "25")
    const res = await fetch(`/api/admin/logs?${params.toString()}`)
    if (!res.ok) {
      setLogs([])
      return
    }
    const data = await res.json()
    setLogs(data.logs || [])
    setPagination(data.pagination || pagination)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, page])

  useEffect(() => {
    startTransition(() => {
      void load()
    })
  }, [load])

  const updateURL = useCallback(
    (updates: { search?: string; page?: number }) => {
      const p = new URLSearchParams(searchParams.toString())
      if (updates.search !== undefined) {
        if (updates.search) p.set("search", updates.search)
        else p.delete("search")
      }
      if (updates.page !== undefined) {
        if (updates.page > 1) p.set("page", String(updates.page))
        else p.delete("page")
      }
      router.push(`?${p.toString()}`, { scroll: false })
    },
    [router, searchParams],
  )

  const onCleanup = useCallback(async () => {
    const confirmed = window.confirm(
      t("cleanup_confirm", { months: "6" }),
    )
    if (!confirmed) return

    setIsCleaning(true)
    setCleanupMessage(null)
    try {
      const res = await fetch("/api/admin/logs/cleanup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ months: 6 }),
      })

      if (!res.ok) {
        setCleanupMessage(t("cleanup_failed"))
        return
      }

      const data = await res.json()
      setCleanupMessage(
        t("cleanup_success", { deleted: String(data.deletedCount ?? 0) }),
      )
      await load()
    } catch {
      setCleanupMessage(t("cleanup_failed"))
    } finally {
      setIsCleaning(false)
    }
  }, [load, t])

  return (
    <PageDescription title={t("title")} description={t("description")}>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="max-w-md flex-1 min-w-70">
          <InputGroup>
            <InputGroupAddon>
              <SearchIcon className="size-4" />
            </InputGroupAddon>
            <InputGroupInput
              value={searchQuery}
              onChange={(e) => {
                const v = e.target.value
                setSearchQuery(v)
                updateURL({ search: v, page: 1 })
              }}
              placeholder={t("search_placeholder")}
              disabled={isPending || isCleaning}
            />
          </InputGroup>
        </div>

        {session?.user?.role === "Admin" && (
          <Button
            type="button"
            variant="outline"
            onClick={onCleanup}
            disabled={isPending || isCleaning}
          >
            {isCleaning ? t("cleanup_running") : t("cleanup_button")}
          </Button>
        )}
      </div>

      {cleanupMessage && (
        <p className="mb-3 text-sm text-muted-foreground">{cleanupMessage}</p>
      )}

      <div className="overflow-x-auto rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("col_time")}</TableHead>
              <TableHead>{t("col_user")}</TableHead>
              <TableHead>{t("col_action")}</TableHead>
              <TableHead>{t("col_endpoint")}</TableHead>
              <TableHead>{t("col_severity")}</TableHead>
              <TableHead>{t("col_ip")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.map((log) => (
              <TableRow key={log.id}>
                <TableCell className="whitespace-nowrap text-xs">
                  {new Date(log.createdAt).toLocaleString()}
                </TableCell>
                <TableCell className="max-w-40 truncate text-sm">
                  {log.user?.name ?? "—"}
                  <span className="block truncate text-xs text-muted-foreground">
                    {log.user?.email}
                  </span>
                </TableCell>
                <TableCell>{log.action}</TableCell>
                <TableCell className="max-w-50 truncate text-xs">
                  {log.endpoint}
                </TableCell>
                <TableCell>{log.severity}</TableCell>
                <TableCell className="text-xs">{log.ipAddress}</TableCell>
              </TableRow>
            ))}
            {!isPending && logs.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-muted-foreground">
                  {t("empty")}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="mt-4">
        <InternationalStudentsPagination
          currentPage={pagination.page}
          totalPages={pagination.totalPages}
          hasNext={pagination.hasNext}
          hasPrev={pagination.hasPrev}
          onPageChange={(p) => updateURL({ page: p })}
        />
      </div>
    </PageDescription>
  )
}
