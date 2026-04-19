import { addDays } from "date-fns"

import { getOrSetCache } from "@/lib/memcache"
import { prisma } from "@/prisma/client"
import { PartnershipEditRequestStatus, PartnershipStatus } from "@/prisma/generated/enums"

export type CountryBreakdown = { country: string; count: number }
export type FacultyBreakdown = { faculty: string; count: number }
export type YearBreakdown = { year: number; count: number }
export type ActivityCategoryBreakdown = { category: string; count: number }
export type PartnershipWorkflowCounts = {
  draft: number
  active: number
  expiring: number
  expired: number
  pendingEditRequests: number
}

const REPORTS_TTL_MS = 60_000
const REPORTS_CSV_TTL_MS = 120_000

export async function getPartnershipCountryBreakdown() {
  return getOrSetCache("reports:partnership-country-breakdown", REPORTS_TTL_MS, async () => {
    const data = await prisma.partnership.findMany({
      where: { deletedAt: null },
      select: { partner: { select: { country: true } } },
    })
    const acc = new Map<string, number>()
    for (const row of data) {
      const c = row.partner.country
      acc.set(c, (acc.get(c) ?? 0) + 1)
    }
    return [...acc.entries()]
      .map(([country, count]) => ({ country, count }))
      .sort((a, b) => b.count - a.count)
  })
}

export async function getPartnershipFacultyBreakdown() {
  return getOrSetCache("reports:partnership-faculty-breakdown", REPORTS_TTL_MS, async () => {
    const rows = await prisma.partnership.groupBy({
      by: ["faculty"],
      where: { deletedAt: null },
      _count: { id: true },
    })
    return rows
      .map((r) => ({ faculty: r.faculty || "—", count: r._count.id }))
      .sort((a, b) => b.count - a.count)
  })
}

export async function getPartnershipActivityCategoryBreakdown() {
  return getOrSetCache("reports:partnership-activity-category-breakdown", REPORTS_TTL_MS, async () => {
    const rows = await prisma.partnership.findMany({
      where: { deletedAt: null },
      select: { activityCategory: true },
    })
    const acc = new Map<string, number>()
    for (const r of rows) {
      const key = r.activityCategory ?? "—"
      acc.set(key, (acc.get(key) ?? 0) + 1)
    }
    return [...acc.entries()]
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count)
  })
}

export async function getPartnershipYearBreakdown() {
  return getOrSetCache("reports:partnership-year-breakdown", REPORTS_TTL_MS, async () => {
    const rows = await prisma.partnership.findMany({
      where: { deletedAt: null, activatedAt: { not: null } },
      select: { activatedAt: true },
    })
    const acc = new Map<number, number>()
    for (const r of rows) {
      if (!r.activatedAt) continue
      const y = r.activatedAt.getFullYear()
      acc.set(y, (acc.get(y) ?? 0) + 1)
    }
    return [...acc.entries()]
      .map(([year, count]) => ({ year, count }))
      .sort((a, b) => b.year - a.year)
  })
}

export async function getPartnershipWorkflowCounts(): Promise<PartnershipWorkflowCounts> {
  return getOrSetCache("reports:partnership-workflow-counts", REPORTS_TTL_MS, async () => {
    const [draft, active, expiring, expired, pendingEditRequests] = await prisma.$transaction([
      prisma.partnership.count({
        where: { deletedAt: null, status: PartnershipStatus.Draft },
      }),
      prisma.partnership.count({
        where: { deletedAt: null, status: PartnershipStatus.Active },
      }),
      prisma.partnership.count({
        where: { deletedAt: null, status: PartnershipStatus.Expiring },
      }),
      prisma.partnership.count({
        where: { deletedAt: null, status: PartnershipStatus.Expired },
      }),
      prisma.partnership.count({
        where: {
          deletedAt: null,
          editRequestStatus: PartnershipEditRequestStatus.Pending,
        },
      }),
    ])

    return {
      draft,
      active,
      expiring,
      expired,
      pendingEditRequests,
    }
  })
}

export type ExpiringPartnershipRow = {
  id: string
  slug: string
  activityName: string
  endedAt: Date
  status: PartnershipStatus
  partnerName: string
  country: string
  faculty: string
}

export async function getExpiringPartnerships(
  days: number,
): Promise<ExpiringPartnershipRow[]> {
  const normalizedDays = Math.min(Math.max(days, 1), 730)
  const cacheKey = `reports:expiring-partnerships:${normalizedDays}`

  const cached = await getOrSetCache(cacheKey, REPORTS_TTL_MS, async () => {
    const today = new Date()
    const until = addDays(today, normalizedDays)
    const list = await prisma.partnership.findMany({
      where: {
        deletedAt: null,
        status: { in: [PartnershipStatus.Active, PartnershipStatus.Expiring] },
        endedAt: { gte: today, lte: until },
      },
      orderBy: { endedAt: "asc" },
      select: {
        id: true,
        slug: true,
        activityName: true,
        endedAt: true,
        status: true,
        faculty: true,
        partner: { select: { name: true, country: true } },
      },
    })

    return list.map((p) => ({
      id: p.id,
      slug: p.slug,
      activityName: p.activityName,
      endedAt: p.endedAt.toISOString(),
      status: p.status,
      partnerName: p.partner.name,
      country: p.partner.country,
      faculty: p.faculty,
    }))
  })

  return cached.map((row) => ({
    id: row.id,
    slug: row.slug,
    activityName: row.activityName,
    endedAt: new Date(row.endedAt),
    status: row.status,
    partnerName: row.partnerName,
    country: row.country,
    faculty: row.faculty,
  }))
}

export async function getPartnershipsForCsv() {
  return getOrSetCache("reports:partnerships-csv", REPORTS_CSV_TTL_MS, async () => {
    return prisma.partnership.findMany({
      where: { deletedAt: null },
      orderBy: { updatedAt: "desc" },
      select: {
        slug: true,
        activityName: true,
        status: true,
        startedAt: true,
        endedAt: true,
        faculty: true,
        activityCategory: true,
        partner: { select: { name: true, country: true } },
        documents: {
          where: { deletedAt: null },
          select: {
            type: true,
            status: true,
            officialNumber: true,
          },
          take: 5,
        },
      },
    })
  })
}

export function partnershipsToCsv(
  rows: Awaited<ReturnType<typeof getPartnershipsForCsv>>,
) {
  const header = [
    "slug",
    "activityName",
    "status",
    "partnerName",
    "partnerCountry",
    "faculty",
    "activityCategory",
    "startedAt",
    "endedAt",
    "documents",
  ]
  const lines = [header.join(",")]
  for (const r of rows) {
    const startedAt =
      r.startedAt instanceof Date ? r.startedAt : new Date(r.startedAt)
    const endedAt = r.endedAt instanceof Date ? r.endedAt : new Date(r.endedAt)
    const docs = r.documents
      .map(
        (d) =>
          `${d.type}:${d.status}${d.officialNumber ? `:${d.officialNumber}` : ""}`,
      )
      .join(";")
    lines.push(
      [
        csvEscape(r.slug),
        csvEscape(r.activityName),
        r.status,
        csvEscape(r.partner.name),
        csvEscape(r.partner.country),
        csvEscape(r.faculty),
        r.activityCategory ?? "",
        startedAt.toISOString().slice(0, 10),
        endedAt.toISOString().slice(0, 10),
        csvEscape(docs),
      ].join(","),
    )
  }
  return lines.join("\n")
}

function csvEscape(s: string) {
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`
  }
  return s
}

export async function getStudentsForCsv() {
  return getOrSetCache("reports:students-csv", REPORTS_CSV_TTL_MS, async () => {
    return prisma.student.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        studentId: true,
        name: true,
        nationality: true,
        program: true,
        status: true,
        visaStatus: true,
        partnership: {
          select: { slug: true, activityName: true },
        },
      },
    })
  })
}

export function studentsToCsv(
  rows: Awaited<ReturnType<typeof getStudentsForCsv>>,
) {
  const header = [
    "studentId",
    "name",
    "nationality",
    "program",
    "status",
    "visaStatus",
    "partnershipSlug",
    "partnershipActivity",
  ]
  const lines = [header.join(",")]
  for (const r of rows) {
    lines.push(
      [
        csvEscape(r.studentId),
        csvEscape(r.name),
        csvEscape(r.nationality),
        csvEscape(r.program),
        r.status,
        r.visaStatus,
        r.partnership ? csvEscape(r.partnership.slug) : "",
        r.partnership ? csvEscape(r.partnership.activityName) : "",
      ].join(","),
    )
  }
  return lines.join("\n")
}
