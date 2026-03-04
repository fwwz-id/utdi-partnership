import { ClipboardListIcon, ClockIcon } from "lucide-react"

import type { PartnershipStatus } from "@/prisma/generated/enums"
import { Typography } from "@/components/ui/typography"
import { getPartnershipStatusKey } from "@/app/[locale]/dashboard/util"
import { useTranslations } from "next-intl"

type RequestorDashboardChartsProps = {
  totalSubmissions: number
  statuses: PartnershipStatus[]
}

export function RequestorDashboardCharts({
  totalSubmissions,
  statuses,
}: RequestorDashboardChartsProps) {
  const tPartnership = useTranslations("partnership.status")

  const counts = statuses.reduce<Record<PartnershipStatus, number>>(
    (acc, status) => {
      acc[status] = (acc[status] ?? 0) + 1
      return acc
    },
    {} as Record<PartnershipStatus, number>,
  )

  const segments = (Object.keys(counts) as PartnershipStatus[])
    .map((status) => ({
      status,
      count: counts[status],
      key: getPartnershipStatusKey(status),
    }))
    .filter((segment) => segment.count > 0)

  const maxCount =
    segments.reduce((max, s) => (s.count > max ? s.count : max), 0) || 1

  return (
    <section className="mt-6 grid gap-4 lg:grid-cols-[2fr_1fr]">
      <div className="rounded-xl border bg-card p-4">
        <div className="flex items-center justify-between gap-2">
          <Typography variant="large" className="flex items-center gap-2">
            <ClipboardListIcon className="size-4" />
            Submission overview
          </Typography>
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
            {totalSubmissions.toLocaleString()} total
          </span>
        </div>

        {segments.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">
            You don&apos;t have any submissions yet. Start by creating a new
            partnership request.
          </p>
        ) : (
          <div className="mt-4 flex items-end gap-4">
            {segments.map((segment) => {
              const height = Math.max(
                10,
                Math.round((segment.count / maxCount) * 100),
              )

              return (
                <div key={segment.status} className="flex-1">
                  <div className="flex h-28 items-end">
                    <div className="flex w-full items-end rounded-t-md bg-muted">
                      <div
                        className="w-full rounded-t-md bg-primary/70"
                        style={{ height: `${height}%` }}
                      />
                    </div>
                  </div>
                  <div className="mt-2 space-y-0.5">
                    <p className="text-xs text-muted-foreground">
                      {tPartnership(segment.key)}
                    </p>
                    <p className="text-sm font-semibold">
                      {segment.count.toLocaleString()}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3 rounded-xl border bg-card p-4">
        <Typography variant="large" className="flex items-center gap-2">
          <ClockIcon className="size-4" />
          Next steps
        </Typography>
        <p className="text-sm text-muted-foreground">
          Track where your submissions are in the review pipeline and follow up
          on items that are still pending.
        </p>
        <ul className="mt-1 space-y-1 text-xs text-muted-foreground">
          <li className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-status-warning" />
            Pending submissions are waiting for admin review.
          </li>
          <li className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-status-success" />
            Active submissions have been approved and are in effect.
          </li>
          <li className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-status-error" />
            Expiring submissions may require renewal or follow-up.
          </li>
        </ul>
      </div>
    </section>
  )
}

