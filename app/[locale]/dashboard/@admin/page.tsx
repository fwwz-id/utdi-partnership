import {
  AlertTriangleIcon,
  FileTextIcon,
  GraduationCapIcon,
  HandshakeIcon,
} from "lucide-react"

import { getTranslations } from "next-intl/server"

import { getSummaryStatistics } from "./service"

import { PageDescription } from "../components/common/page-description"
import { DashboardSummaryCard } from "../components/overview/dashboard-summary-card"
import { AdminDashboardCharts } from "../components/overview/admin-dashboard-charts"
import {
  getExpiringPartnerships,
  getPartnershipActivityCategoryBreakdown,
  getPartnershipCountryBreakdown,
  getPartnershipWorkflowCounts,
} from "@/lib/reports/queries"

export default async function AdminOverviewDashboard() {
  const [
    summary,
    overviewT,
    partnershipStatusT,
    workflowT,
    countryBreakdown,
    activityCategoryBreakdown,
    workflowCounts,
    expiringPartnerships,
  ] = await Promise.all([
    getSummaryStatistics(),
    getTranslations("dashboard.overview.admin"),
    getTranslations("partnership.status"),
    getTranslations("dashboard.partnership.detail.workflow"),
    getPartnershipCountryBreakdown(),
    getPartnershipActivityCategoryBreakdown(),
    getPartnershipWorkflowCounts(),
    getExpiringPartnerships(90),
  ])

  const { partner, mou, expiringSoonCount, internationalStudentCount } = summary

  const workflowItems = [
    {
      label: partnershipStatusT("draft"),
      count: workflowCounts.draft,
      tone: "warning" as const,
      href: "/dashboard/partnerships?partnershipStatus=Draft",
    },
    {
      label: workflowT("edit_request_pending"),
      count: workflowCounts.pendingEditRequests,
      tone: "warning" as const,
      href: "/dashboard/partnerships?editRequestStatus=Pending",
    },
    {
      label: partnershipStatusT("active"),
      count: workflowCounts.active,
      tone: "success" as const,
      href: "/dashboard/partnerships?partnershipStatus=Active",
    },
    {
      label: partnershipStatusT("expiring"),
      count: workflowCounts.expiring,
      tone: "warning" as const,
      href: "/dashboard/partnerships?partnershipStatus=Expiring",
    },
    {
      label: partnershipStatusT("expired"),
      count: workflowCounts.expired,
      tone: "danger" as const,
      href: "/dashboard/partnerships?partnershipStatus=Expired",
    },
  ]

  const countryBreakdownItems = countryBreakdown.map((item) => ({
    label: item.country,
    count: item.count,
  }))

  const activityCategoryBreakdownItems = activityCategoryBreakdown.map((item) => ({
    label: item.category,
    count: item.count,
  }))

  const expiringItems = expiringPartnerships.map((partnership) => ({
    ...partnership,
    endedAt: partnership.endedAt.toISOString(),
  }))

  return (
    <PageDescription
      title={overviewT("title")}
      description={overviewT("description")}
    >
      <section className="space-y-6">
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
            trend={mou.trend}
            description={() => (
              <span className="text-xs">
                {mou.improvement}{" "}
                <span className="text-muted-foreground">vs last year</span>
              </span>
            )}
          />
          <DashboardSummaryCard
            className="bg-status-warning/10"
            title="Expiring Soon"
            count={expiringSoonCount}
            Icon={AlertTriangleIcon}
            description={() => (
              <span className="text-xs text-muted-foreground">within 90 days</span>
            )}
          />
          <DashboardSummaryCard
            title="International Students"
            count={internationalStudentCount}
            Icon={GraduationCapIcon}
            description={() => (
              <span className="text-xs text-muted-foreground">
                Active in the last 12 months
              </span>
            )}
          />
        </div>

        <AdminDashboardCharts
          countryBreakdown={countryBreakdownItems}
          activityCategoryBreakdown={activityCategoryBreakdownItems}
          workflowItems={workflowItems}
          expiringPartnerships={expiringItems}
        />
      </section>
    </PageDescription>
  )
}
