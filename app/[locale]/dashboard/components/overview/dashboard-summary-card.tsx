import type { LucideIcon } from "lucide-react";

import { Typography } from "@/components/ui/typography";
import { cn } from "@/lib/utils";

export type DashboardSummaryCardProps = React.ComponentProps<"div"> & {
  title: string;
  count: number;
  Icon: LucideIcon;
  /**
   * @example
   *
   * ```tsx
   * <DashboardSummaryCard
   *    description={() => (
   *    <span>
   *        <TrendingUpIcon className="size-4"/>
   *        <span className="text-success">{number}%</span> vs last year
   *    </span>)}
   *  />
   * ```
   */
  description?: () => React.ReactNode;
  trend?: "up" | "down";
};

export function DashboardSummaryCard({
  className,
  title,
  count,
  description,
  Icon,
  trend,
}: DashboardSummaryCardProps) {
  const trendClass =
    trend === undefined
      ? "text-muted-foreground"
      : trend === "up"
        ? "text-status-success-foreground"
        : "text-status-error-foreground";

  return (
    <div
      className={cn(
        "flex items-center justify-between p-4 bg-card rounded-lg",
        className
      )}
    >
      <div className="flex flex-col gap-y-2 lg:gap-y-4">
        <Typography>{title}</Typography>
        <Typography variant="h2" className="flex-1 content-center">
          {count}
        </Typography>
        <div
          className={cn(trendClass)}
        >
          {description?.()}
        </div>
      </div>
      <Icon />
    </div>
  );
}
