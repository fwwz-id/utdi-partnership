"use client"

import {
  PieChartIcon,
  BarChart2Icon,
  UsersIcon,
  AlertTriangleIcon,
  FileTextIcon,
} from "lucide-react"

import { Typography } from "@/components/ui/typography"
import { cn } from "@/lib/utils"

type Metric = {
  count: number
  improvement: string
  trend: "up" | "down"
}

type AdminDashboardChartsProps = {
  partner: Metric
  mou: Metric
  expiringSoonCount: number
  internationalStudentCount: number
}

export function AdminDashboardCharts({
  partner,
  mou,
  expiringSoonCount,
  internationalStudentCount,
}: AdminDashboardChartsProps) {
  const totalActivity = partner.count + mou.count
  const hasActivity = totalActivity > 0

  const safeTotal = totalActivity || 1
  const partnerShare = Math.round((partner.count / safeTotal) * 100)
  const mouShare = Math.round((mou.count / safeTotal) * 100)

  const activitySegments = [
    {
      label: "Active Partners",
      value: partner.count,
      percent: partnerShare,
      color: "bg-primary",
    },
    {
      label: "Approved MoUs",
      value: mou.count,
      percent: mouShare,
      color: "bg-primary/40",
    },
  ]

  return (
    <section className="mt-6 grid gap-4 lg:grid-cols-[2fr_1fr]">
      {/* Activity composition */}
      <div className="rounded-xl border bg-card p-4">
        <div className="flex items-center justify-between gap-2">
          <Typography variant="large" className="flex items-center gap-2">
            <PieChartIcon className="size-4" />
            Partnership activity overview
          </Typography>
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
            {(partner.count + mou.count).toLocaleString()} records
          </span>
        </div>

        {hasActivity ? (
          <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-center">
            <div className="flex-1">
              <div className="flex h-40 items-end gap-3">
                {activitySegments.map((segment) => {
                  const height = Math.max(segment.percent, 25)
                  return (
                    <div key={segment.label} className="flex-1">
                      <div className="flex h-28 items-end">
                        <div className="flex w-full items-end rounded-t-md bg-muted">
                          <div
                            className={cn(
                              "w-full rounded-t-md transition-all",
                              segment.color,
                            )}
                            style={{ height: `${height}%` }}
                            aria-label={segment.label}
                          />
                        </div>
                      </div>
                      <div className="mt-2 space-y-0.5">
                        <p className="text-xs text-muted-foreground">
                          {segment.label}
                        </p>
                        <p className="text-sm font-semibold">
                          {segment.value.toLocaleString()}{" "}
                          <span className="text-xs text-muted-foreground">
                            ({segment.percent}%)
                          </span>
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="w-full rounded-lg bg-muted p-3 text-xs text-muted-foreground lg:w-48">
              <p className="mb-2 font-medium text-foreground">
                Year-over-year change
              </p>
              <ul className="space-y-1.5">
                <li className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1">
                    <BarChart2Icon className="size-3" />
                    Partners
                  </span>
                  <span
                    className={cn(
                      "font-semibold",
                      partner.trend === "up"
                        ? "text-status-success-foreground"
                        : "text-status-error-foreground",
                    )}
                  >
                    {partner.improvement}
                  </span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1">
                    <FileIcon className="size-3" />
                    MoUs
                  </span>
                  <span
                    className={cn(
                      "font-semibold",
                      mou.trend === "up"
                        ? "text-status-success-foreground"
                        : "text-status-error-foreground",
                    )}
                  >
                    {mou.improvement}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        ) : (
          <div className="mt-4 rounded-lg border border-dashed bg-muted/40 p-4 text-sm text-muted-foreground">
            <p className="font-medium text-foreground">No activity data yet</p>
            <p className="mt-1">
              Once partners and MoUs are recorded, this chart will visualize
              their distribution.
            </p>
          </div>
        )}
      </div>

      {/* Risk & student snapshot */}
      <div className="flex flex-col gap-3 rounded-xl border bg-card p-4">
        <Typography variant="large" className="flex items-center gap-2">
          <AlertTriangleIcon className="size-4 text-status-warning-foreground" />
          Expiring agreements & students
        </Typography>
        <p className="text-sm text-muted-foreground">
          Monitor agreements that are close to expiry and active international
          students to coordinate renewals and support.
        </p>

        <div className="mt-1 space-y-3">
          <div className="flex items-center justify-between rounded-lg bg-muted px-3 py-2">
            <div className="flex items-center gap-2">
              <AlertTriangleIcon className="size-4 text-status-warning-foreground" />
              <span className="text-xs text-muted-foreground">
                Expiring within 90 days
              </span>
            </div>
            <span className="text-sm font-semibold">
              {expiringSoonCount.toLocaleString()}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-lg bg-muted px-3 py-2">
            <div className="flex items-center gap-2">
              <UsersIcon className="size-4 text-primary" />
              <span className="text-xs text-muted-foreground">
                Active international students (12 months)
              </span>
            </div>
            <span className="text-sm font-semibold">
              {internationalStudentCount.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}

function FileIcon(props: React.ComponentProps<"svg">) {
  return <FileTextIcon {...props} />
}


