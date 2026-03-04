import { CircleCheckIcon, ClipboardListIcon, PlusIcon } from "lucide-react"

import { getTranslations, getLocale } from "next-intl/server"
import { Link } from "@/i18n/navigation"

import { Button } from "@/components/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { Typography } from "@/components/ui/typography"
import { PageDescription } from "../components/common/page-description"
import { DashboardSummaryCard } from "../components/overview/dashboard-summary-card"
import { formatRelativeTime } from "@/lib/formatter"
import { PartnershipStatusBadge } from "../components/partnerships/common/partnership-status-badge"
import { getRequestorSubmissions } from "./action"
import { RequestorDashboardCharts } from "../components/overview/requestor-dashboard-charts"

export default async function RequestorOverviewDashboard() {
  const t = await getTranslations("dashboard.overview.requestor");
  const locale = await getLocale();

  const submissions = await getRequestorSubmissions()
  const totalSubmissions = submissions?.partnerships.length ?? 0
  const statusList = submissions
    ? submissions.partnerships.map((p) => p.status)
    : []

  return (
    <PageDescription title={t("title")} description={t("description")}>
      {/* Summary */}
      <div className="grid auto-rows-min gap-4 lg:grid-cols-4">
        <DashboardSummaryCard
          title="Total Partners"
          count={totalSubmissions}
          Icon={ClipboardListIcon}
          trend={"up"}
        />
      </div>

      <RequestorDashboardCharts
        totalSubmissions={totalSubmissions}
        statuses={statusList}
      />

      <div className="border p-4 rounded-md">
        <div className="flex justify-between">
          <Typography variant="large" className="flex items-center gap-x-2">
            <ClipboardListIcon />
            My Submission
          </Typography>

          <Button asChild>
            <Link href="/dashboard/partnerships/add">
              <PlusIcon />
              New Submission
            </Link>
          </Button>
        </div>

        <div className="mt-4 flex flex-col gap-y-2">
          {submissions && submissions.partnerships.length > 0 ? (
            submissions.partnerships.map((partnership) => (
              <Item
                key={partnership.id}
                className="bg-primary/10"
                variant="outline"
              >
                <ItemMedia>
                  <CircleCheckIcon />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{partnership.activityName}</ItemTitle>
                  <ItemDescription>
                    {partnership.partner.name}
                    <br />
                    Submitted at: {formatRelativeTime(partnership.createdAt, locale as "en" | "id")}
                  </ItemDescription>
                </ItemContent>
                <ItemActions>
                  <PartnershipStatusBadge status={partnership.status} />
                </ItemActions>
              </Item>
            ))
          ) : (
            <Typography className="text-center py-8">
              No submissions found.
            </Typography>
          )}
        </div>
      </div>
    </PageDescription>
  );
}
