import { Typography } from "@/components/ui/typography";
import { DashboardSummaryCard } from "./components/admin/dashboard-summary-card";
import { getSummaryStatistics } from "./service";

export default async function Page() {

  const summarizedStats = await getSummaryStatistics();

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div>
        <Typography variant="h3">Dashboard</Typography>
        <Typography className="lg:text-lg" variant="lead">
          Overview of partnerships and international activities
        </Typography>
      </div>

      {/* Summary */}
      <div className="grid auto-rows-min gap-4 lg:grid-cols-4">
        <DashboardSummaryCard
          title="Total Partners"
          count={156}
          description={() => <span>12% vs Last year</span>}
        />
      </div>

      <div className="bg-muted min-h-screen flex-1 rounded-xl md:min-h-min shadow-md" />
    </div>
  );
}
