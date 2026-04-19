import { redirect } from "next/navigation"
import { getTranslations } from "next-intl/server"

import { PageDescription } from "../../components/common/page-description"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Link } from "@/i18n/navigation"
import { getSessionServer } from "@/lib/auth/server"
import { prisma } from "@/prisma/client"
import {
  PartnershipActivityCategory,
  PartnershipStatus,
  UserRole,
} from "@/prisma/generated/enums"

const INTERNAL = new Set<UserRole>([
  UserRole.Admin,
  UserRole.Moderator,
  UserRole.InternalViewer,
])

type Props = {
  params: Promise<{ locale: string }>
  searchParams: Promise<{
    q?: string
    status?: string
    category?: string
    page?: string
  }>
}

const PAGE_SIZE = 15

function categoryLabel(value: PartnershipActivityCategory | null) {
  if (!value) return "—"

  switch (value) {
    case PartnershipActivityCategory.StudentExchange:
      return "Student Exchange"
    case PartnershipActivityCategory.JointResearch:
      return "Joint Research"
    case PartnershipActivityCategory.GuestLecture:
      return "Guest Lecture"
    case PartnershipActivityCategory.Internship:
      return "Internship"
    case PartnershipActivityCategory.Workshop:
      return "Workshop"
    case PartnershipActivityCategory.Conference:
      return "Conference"
    case PartnershipActivityCategory.Other:
      return "Other"
    default:
      return value
  }
}

export default async function DashboardActivitiesPage({
  params,
  searchParams,
}: Props) {
  const { locale } = await params
  const query = await searchParams

  const session = await getSessionServer()
  if (!session?.user || !INTERNAL.has(session.user.role)) {
    redirect(`/${locale}/unauthorized`)
  }

  const t = await getTranslations("dashboard.activities")

  const q = (query.q || "").trim()
  const page = Math.max(1, parseInt(query.page || "1", 10) || 1)

  const status =
    query.status && Object.values(PartnershipStatus).includes(query.status as PartnershipStatus)
      ? (query.status as PartnershipStatus)
      : undefined

  const category =
    query.category &&
    Object.values(PartnershipActivityCategory).includes(
      query.category as PartnershipActivityCategory,
    )
      ? (query.category as PartnershipActivityCategory)
      : undefined

  const where = {
    deletedAt: null,
    ...(status ? { status } : {}),
    ...(category ? { activityCategory: category } : {}),
    ...(q
      ? {
          OR: [
            { activityName: { contains: q } },
            { activityLocation: { contains: q } },
            { activityFormat: { contains: q } },
            { faculty: { contains: q } },
            { partner: { name: { contains: q } } },
          ],
        }
      : {}),
  }

  const [rows, total] = await Promise.all([
    prisma.partnership.findMany({
      where,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        slug: true,
        activityName: true,
        activityCategory: true,
        activityFormat: true,
        activityLocation: true,
        status: true,
        faculty: true,
        updatedAt: true,
        partner: {
          select: {
            name: true,
            country: true,
          },
        },
      },
    }),
    prisma.partnership.count({ where }),
  ])

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  const buildHref = (next: {
    q?: string
    status?: string
    category?: string
    page?: number
  }) => {
    const params = new URLSearchParams()

    const nextQ = next.q ?? q
    const nextStatus = next.status ?? status
    const nextCategory = next.category ?? category
    const nextPage = next.page ?? page

    if (nextQ) params.set("q", nextQ)
    if (nextStatus) params.set("status", nextStatus)
    if (nextCategory) params.set("category", nextCategory)
    if (nextPage > 1) params.set("page", String(nextPage))

    const qs = params.toString()
    return qs ? `/dashboard/activities?${qs}` : "/dashboard/activities"
  }

  return (
    <PageDescription title={t("title")} description={t("description")}>
      <form className="mb-4 grid gap-2 md:grid-cols-4" method="get">
        <Input
          name="q"
          defaultValue={q}
          placeholder={t("search_placeholder")}
          className="md:col-span-2"
        />
        <select
          name="status"
          defaultValue={status || ""}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="">{t("all_statuses")}</option>
          {Object.values(PartnershipStatus).map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
        <select
          name="category"
          defaultValue={category || ""}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="">{t("all_categories")}</option>
          {Object.values(PartnershipActivityCategory).map((value) => (
            <option key={value} value={value}>
              {categoryLabel(value)}
            </option>
          ))}
        </select>
        <div className="md:col-span-4">
          <Button type="submit">{t("apply_filters")}</Button>
        </div>
      </form>

      <div className="rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("col_activity")}</TableHead>
              <TableHead>{t("col_partner")}</TableHead>
              <TableHead>{t("col_category")}</TableHead>
              <TableHead>{t("col_format")}</TableHead>
              <TableHead>{t("col_location")}</TableHead>
              <TableHead>{t("col_status")}</TableHead>
              <TableHead>{t("col_faculty")}</TableHead>
              <TableHead>{t("col_updated")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell className="max-w-55 truncate">
                  <Link
                    href={`/dashboard/partnerships/${row.slug}`}
                    className="font-medium text-primary hover:underline"
                  >
                    {row.activityName}
                  </Link>
                </TableCell>
                <TableCell>
                  <div className="max-w-45 truncate">{row.partner.name}</div>
                  <div className="text-xs text-muted-foreground">{row.partner.country}</div>
                </TableCell>
                <TableCell>{categoryLabel(row.activityCategory)}</TableCell>
                <TableCell>{row.activityFormat || "—"}</TableCell>
                <TableCell>{row.activityLocation || "—"}</TableCell>
                <TableCell>
                  <Badge variant="outline">{row.status}</Badge>
                </TableCell>
                <TableCell>{row.faculty}</TableCell>
                <TableCell>{row.updatedAt.toISOString().slice(0, 10)}</TableCell>
              </TableRow>
            ))}

            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="text-muted-foreground">
                  {t("empty")}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {t("pagination", {
            current: String(page),
            total: String(totalPages),
            count: String(total),
          })}
        </p>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            asChild
          >
            <Link href={buildHref({ page: Math.max(1, page - 1) })}>
              {t("prev")}
            </Link>
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            asChild
          >
            <Link href={buildHref({ page: Math.min(totalPages, page + 1) })}>
              {t("next")}
            </Link>
          </Button>
        </div>
      </div>
    </PageDescription>
  )
}
