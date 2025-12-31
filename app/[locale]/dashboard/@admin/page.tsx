import { FileTextIcon, HandshakeIcon } from "lucide-react";

import { getSummaryStatistics } from "../service";

import { DashboardSummaryCard } from "../components/overview/dashboard-summary-card";
import { Typography } from "@/components/ui/typography";
import { PageDescription } from "../components/common/page-description";
import { getTranslations } from "next-intl/server";

export default async function AdminOverviewDashboard() {
  const { partner, mou, expiringSoonCount, internationalStudentCount } =
    await getSummaryStatistics();

  const t = await getTranslations("dashboard.overview.admin");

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
            <Typography variant="small">
              {partner.improvement}{" "}
              <span className="text-foreground">vs Last year</span>
            </Typography>
          )}
        />
        <DashboardSummaryCard
          title="Total MoUs"
          count={mou.count}
          Icon={FileTextIcon}
          trend={partner.trend}
          description={() => (
            <Typography variant="small">
              {mou.improvement}{" "}
              <span className="text-foreground">vs Last year</span>
            </Typography>
          )}
        />
        <DashboardSummaryCard
          className="bg-status-warning"
          title="Expiring Soon"
          count={expiringSoonCount}
          Icon={FileTextIcon}
          description={() => (
            <Typography variant="small" className="text-foreground">
              within 90 days
            </Typography>
          )}
        />
        <DashboardSummaryCard
          title="International Students"
          count={internationalStudentCount}
          Icon={FileTextIcon}
          description={() => (
            <Typography variant="small">12% vs Last year</Typography>
          )}
        />
      </div>

      {/* <div className="bg-muted min-h-screen flex-1 rounded-xl md:min-h-min shadow-md">
          <div>
  
          </div>
        </div> */}
    </PageDescription>
  );
}
