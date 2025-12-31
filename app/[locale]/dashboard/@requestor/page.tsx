import { CircleCheckIcon, ClipboardListIcon, PlusIcon } from "lucide-react";

import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Typography } from "@/components/ui/typography";
import { PageDescription } from "../components/common/page-description";
import { DashboardSummaryCard } from "../components/overview/dashboard-summary-card";
import { Badge } from "@/components/ui/badge";

export default async function RequestorOverviewDashboard() {
  const t = await getTranslations("dashboard.overview.requestor");

  return (
    <PageDescription title={t("title")} description={t("description")}>
      {/* Summary */}
      <div className="grid auto-rows-min gap-4 lg:grid-cols-4">
        <DashboardSummaryCard
          title="Total Partners"
          count={11}
          Icon={ClipboardListIcon}
          trend={"up"}
        />
      </div>

      <div className="border p-4 rounded-md">
        <div className="flex justify-between">
          <Typography variant="large" className="flex items-center gap-x-2">
            <ClipboardListIcon />
            My Submission
          </Typography>

          <Button asChild>
            <Link href="/dashboard/partnership/add">
              <PlusIcon />
              New Submission
            </Link>
          </Button>
        </div>

        <div className="mt-4">
          <Item className="bg-primary/10" variant="outline">
            <ItemMedia>
              <CircleCheckIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle className="">Student Exchange Program</ItemTitle>
              <ItemDescription>
                Universitas Pendidikan Sultan Idris
                <br />
                Submitted at: 2024-01-15
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <Badge variant="success">Approved</Badge>
            </ItemActions>
          </Item>
        </div>
      </div>
    </PageDescription>
  );
}
