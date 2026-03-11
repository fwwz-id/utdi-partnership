import { FileTextIcon, HandshakeIcon } from "lucide-react"

import { getSummaryStatistics } from "./service"

import { DashboardSummaryCard } from "../components/overview/dashboard-summary-card"
import { PageDescription } from "../components/common/page-description"
import { getTranslations } from "next-intl/server"
import { AdminDashboardCharts } from "../components/overview/admin-dashboard-charts"

export default async function AdminOverviewDashboard() {
  const { partner, mou, expiringSoonCount, internationalStudentCount } =
    await getSummaryStatistics()

  const t = await getTranslations("dashboard.overview.admin")

  return (
    <PageDescription title={t("title")} description={t("description")}>
      {/* Summary */}
      <div className="grid auto-rows-min gap-4 lg:grid-cols-4">
        <DashboardSummaryCard
          title="Total Partners"
          count={partner.count}
          Icon={HandshakeIcon}
          trend={partner.trend}
          description={() => (
            <span className="text-xs">
              {partner.improvement}{" "}
              <span className="text-muted-foreground">vs last year</span>
            </span>
          )}
        />
        <DashboardSummaryCard
          title="Total MoUs"
          count={mou.count}
          Icon={FileTextIcon}
          trend={partner.trend}
          description={() => (
            <span className="text-xs">
              {mou.improvement}{" "}
              <span className="text-muted-foreground">vs last year</span>
            </span>
          )}
        />
        <DashboardSummaryCard
          className="bg-status-warning"
          title="Expiring Soon"
          count={expiringSoonCount}
          Icon={FileTextIcon}
          description={() => (
            <span className="text-xs text-muted-foreground">within 90 days</span>
          )}
        />
        <DashboardSummaryCard
          title="International Students"
          count={internationalStudentCount}
          Icon={FileTextIcon}
          description={() => (
            <span className="text-xs text-muted-foreground">
              Active in the last 12 months
            </span>
          )}
        />
      </div>

      <AdminDashboardCharts
        partner={partner}
        mou={mou}
        expiringSoonCount={expiringSoonCount}
        internationalStudentCount={internationalStudentCount}
      />
    </PageDescription>
  )
}
