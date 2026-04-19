import { redirect } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { DownloadIcon } from "lucide-react"

import { PageDescription } from "../../components/common/page-description"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { getSessionServer } from "@/lib/auth/server"
import {
  getExpiringPartnerships,
  getPartnershipActivityCategoryBreakdown,
  getPartnershipCountryBreakdown,
  getPartnershipFacultyBreakdown,
  getPartnershipYearBreakdown,
} from "@/lib/reports/queries"
import { UserRole } from "@/prisma/generated/enums"
import { Link } from "@/i18n/navigation"

const INTERNAL = new Set<UserRole>([
  UserRole.Admin,
  UserRole.Moderator,
  UserRole.InternalViewer,
])

type Props = {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ days?: string }>
}

export default async function DashboardReportsPage({
  params,
  searchParams,
}: Props) {
  const { locale } = await params
  const session = await getSessionServer()
  if (!session?.user || !INTERNAL.has(session.user.role)) {
    redirect(`/${locale}/unauthorized`)
  }

  const { days: daysRaw } = await searchParams
  const days = Math.min(
    730,
    Math.max(30, parseInt(daysRaw || "90", 10) || 90),
  )

  const t = await getTranslations("dashboard.reports")

  const [byCountry, byFaculty, byYear, byActivityCategory, expiring] =
    await Promise.all([
      getPartnershipCountryBreakdown(),
      getPartnershipFacultyBreakdown(),
      getPartnershipYearBreakdown(),
      getPartnershipActivityCategoryBreakdown(),
      getExpiringPartnerships(days),
    ])

  return (
    <PageDescription title={t("title")} description={t("description")}>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Button asChild variant="default">
          <a href="/api/admin/reports/partnerships-csv" download>
            <DownloadIcon className="mr-2 size-4" />
            {t("export_csv")}
          </a>
        </Button>
        <Button asChild variant="outline">
          <a href="/api/admin/reports/students-csv" download>
            <DownloadIcon className="mr-2 size-4" />
            {t("export_students_csv")}
          </a>
        </Button>
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span>{t("expiring_window")}</span>
          {[30, 90, 180, 365].map((d) => (
            <Button
              key={d}
              variant={d === days ? "secondary" : "outline"}
              size="sm"
              asChild
            >
              <Link href={`/dashboard/reports?days=${d}`}>{d}d</Link>
            </Button>
          ))}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-2 xl:grid-cols-4">
        <section className="rounded-xl border bg-card p-4">
          <h2 className="mb-3 font-semibold">{t("by_country")}</h2>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("col_country")}</TableHead>
                <TableHead className="text-right">{t("col_count")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {byCountry.slice(0, 12).map((row) => (
                <TableRow key={row.country}>
                  <TableCell>{row.country}</TableCell>
                  <TableCell className="text-right">{row.count}</TableCell>
                </TableRow>
              ))}
              {byCountry.length === 0 && (
                <TableRow>
                  <TableCell colSpan={2} className="text-muted-foreground">
                    {t("empty")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </section>

        <section className="rounded-xl border bg-card p-4">
          <h2 className="mb-3 font-semibold">{t("by_faculty")}</h2>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("col_unit")}</TableHead>
                <TableHead className="text-right">{t("col_count")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {byFaculty.slice(0, 12).map((row) => (
                <TableRow key={row.faculty}>
                  <TableCell>{row.faculty}</TableCell>
                  <TableCell className="text-right">{row.count}</TableCell>
                </TableRow>
              ))}
              {byFaculty.length === 0 && (
                <TableRow>
                  <TableCell colSpan={2} className="text-muted-foreground">
                    {t("empty")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </section>

        <section className="rounded-xl border bg-card p-4">
          <h2 className="mb-3 font-semibold">{t("by_year")}</h2>
          <p className="mb-2 text-xs text-muted-foreground">
            {t("by_year_hint")}
          </p>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("col_year")}</TableHead>
                <TableHead className="text-right">{t("col_activated")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {byYear.slice(0, 12).map((row) => (
                <TableRow key={row.year}>
                  <TableCell>{row.year}</TableCell>
                  <TableCell className="text-right">{row.count}</TableCell>
                </TableRow>
              ))}
              {byYear.length === 0 && (
                <TableRow>
                  <TableCell colSpan={2} className="text-muted-foreground">
                    {t("empty")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </section>

        <section className="rounded-xl border bg-card p-4">
          <h2 className="mb-3 font-semibold">{t("by_activity_category")}</h2>
          <p className="mb-2 text-xs text-muted-foreground">
            {t("by_activity_category_hint")}
          </p>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("col_category")}</TableHead>
                <TableHead className="text-right">{t("col_count")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {byActivityCategory.slice(0, 16).map((row) => (
                <TableRow key={row.category}>
                  <TableCell>{row.category}</TableCell>
                  <TableCell className="text-right">{row.count}</TableCell>
                </TableRow>
              ))}
              {byActivityCategory.length === 0 && (
                <TableRow>
                  <TableCell colSpan={2} className="text-muted-foreground">
                    {t("empty")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </section>
      </div>

      <section className="mt-8 rounded-xl border bg-card p-4">
        <h2 className="mb-3 font-semibold">
          {t("expiring_title", { days: String(days) })}
        </h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("col_activity")}</TableHead>
              <TableHead>{t("col_partner")}</TableHead>
              <TableHead>{t("col_country")}</TableHead>
              <TableHead>{t("col_unit")}</TableHead>
              <TableHead>{t("col_ends")}</TableHead>
              <TableHead>{t("col_status")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {expiring.map((row) => (
              <TableRow key={row.id}>
                <TableCell className="max-w-[200px] truncate">
                  {row.activityName}
                </TableCell>
                <TableCell>{row.partnerName}</TableCell>
                <TableCell>{row.country}</TableCell>
                <TableCell>{row.faculty}</TableCell>
                <TableCell>
                  {row.endedAt.toISOString().slice(0, 10)}
                </TableCell>
                <TableCell>{row.status}</TableCell>
              </TableRow>
            ))}
            {expiring.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-muted-foreground">
                  {t("expiring_empty")}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </section>
    </PageDescription>
  )
}
