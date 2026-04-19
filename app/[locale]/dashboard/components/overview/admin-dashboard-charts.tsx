"use client"

import {
  BarChart2Icon,
  CalendarClockIcon,
  AlertTriangleIcon,
  Layers3Icon,
  MapIcon,
} from "lucide-react"

import { Typography } from "@/components/ui/typography"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

type BreakdownItem = {
  label: string
  count: number
}

type AdminDashboardChartsProps = {
  countryBreakdown: BreakdownItem[]
  activityCategoryBreakdown: BreakdownItem[]
  workflowItems: Array<{
    label: string
    count: number
    tone: "success" | "warning" | "danger"
    href: string
  }>
  expiringPartnerships: Array<{
    id: string
    slug: string
    activityName: string
    endedAt: string
    status: string
    partnerName: string
    country: string
    faculty: string
  }>
}

export function AdminDashboardCharts({
  countryBreakdown,
  activityCategoryBreakdown,
  workflowItems,
  expiringPartnerships,
}: AdminDashboardChartsProps) {
  const countryTotal = countryBreakdown.reduce((sum, item) => sum + item.count, 0) || 1
  const categoryTotal =
    activityCategoryBreakdown.reduce((sum, item) => sum + item.count, 0) || 1
  const topCountries = countryBreakdown.slice(0, 6)
  const topCategories = activityCategoryBreakdown.slice(0, 6)
  const topExpiring = expiringPartnerships.slice(0, 5)

  return (
    <section className="grid gap-4 xl:grid-cols-3">
      <div className="rounded-xl border bg-card p-4 xl:col-span-2">
        <div className="flex items-center justify-between gap-2">
          <Typography variant="large" className="flex items-center gap-2">
            <MapIcon className="size-4" />
            Country breakdown
          </Typography>
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
            {countryTotal.toLocaleString()} partnerships
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {topCountries.length > 0 ? (
            topCountries.map((item, index) => {
              const percent = Math.max(
                4,
                Math.round((item.count / countryTotal) * 100),
              )

              return (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="flex items-center gap-2 font-medium">
                      <span className="text-xs text-muted-foreground">#{index + 1}</span>
                      {item.label}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {item.count.toLocaleString()} • {percent}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-muted">
                    <div
                      className={cn(
                        "h-2 rounded-full bg-primary",
                        index === 1 && "bg-primary/80",
                        index === 2 && "bg-primary/70",
                        index > 2 && "bg-primary/60",
                      )}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              )
            })
          ) : (
            <p className="text-sm text-muted-foreground">
              No country data available yet.
            </p>
          )}
        </div>
      </div>

      <div className="rounded-xl border bg-card p-4">
        <div className="flex items-center justify-between gap-2">
          <Typography variant="large" className="flex items-center gap-2">
            <Layers3Icon className="size-4" />
            Activity categories
          </Typography>
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
            {categoryTotal.toLocaleString()} records
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {topCategories.length > 0 ? (
            topCategories.map((item, index) => {
              const percent = Math.max(
                4,
                Math.round((item.count / categoryTotal) * 100),
              )

              return (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-medium">{item.label}</span>
                    <span className="text-xs text-muted-foreground">
                      {item.count.toLocaleString()} • {percent}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-muted">
                    <div
                      className={cn(
                        "h-2 rounded-full bg-status-success-foreground/80",
                        index === 1 && "bg-status-success-foreground/70",
                        index === 2 && "bg-status-success-foreground/60",
                        index > 2 && "bg-status-success-foreground/50",
                      )}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              )
            })
          ) : (
            <p className="text-sm text-muted-foreground">
              No activity categories recorded yet.
            </p>
          )}
        </div>
      </div>

      <div className="rounded-xl border bg-card p-4 xl:col-span-3">
        <div className="flex items-center justify-between gap-2">
          <Typography variant="large" className="flex items-center gap-2">
            <BarChart2Icon className="size-4" />
            Workflow and attention
          </Typography>
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
            {workflowItems.reduce((sum, item) => sum + item.count, 0).toLocaleString()} partnerships
          </span>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[1.2fr_1fr]">
          <div className="space-y-3">
            {workflowItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="block rounded-lg border bg-muted/20 p-3 transition hover:bg-muted/50"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium">{item.label}</p>
                    <p className="text-xs text-muted-foreground">Open filtered list</p>
                  </div>
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-1 text-xs font-semibold",
                      item.tone === "success" && "bg-status-success/15 text-status-success-foreground",
                      item.tone === "warning" && "bg-status-warning/15 text-status-warning-foreground",
                      item.tone === "danger" && "bg-status-error/15 text-status-error-foreground",
                    )}
                  >
                    {item.count.toLocaleString()}
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <div className="rounded-lg border bg-muted/20 p-3">
            <div className="flex items-center gap-2">
              <CalendarClockIcon className="size-4 text-status-warning-foreground" />
              <p className="text-sm font-medium">Expiring partnerships</p>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Next agreements to review before the renewal window closes.
            </p>

            <div className="mt-3 space-y-2">
              {topExpiring.length > 0 ? (
                topExpiring.map((item) => (
                  <Link
                    key={item.id}
                    href={`/dashboard/partnerships/${item.slug}`}
                    className="block rounded-md bg-background px-3 py-2 transition hover:bg-muted"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{item.activityName}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {item.partnerName} • {item.country}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {new Date(item.endedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </Link>
                ))
              ) : (
                <div className="rounded-md bg-background px-3 py-4 text-sm text-muted-foreground">
                  No expiring partnerships in the selected window.
                </div>
              )}
            </div>

            <Link
              href="/dashboard/partnerships?partnershipStatus=Expiring"
              className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              <AlertTriangleIcon className="size-4" />
              View all expiring items
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}


