import { prisma } from "@/prisma/client"
import type { Prisma } from "@/prisma/generated/client"
import {
  DocumentStatus,
  DocumentType,
  PartnerCategory,
  PartnershipStatus,
  PartnerRequestStatus,
} from "@/prisma/generated/enums"

import {
  publicApprovedPartnerWhere,
  publicPartnershipWhere,
} from "./visibility"

import type { PublicMouListRow, PublicPartnerListRow } from "./types"

export type { PublicMouListRow, PublicPartnerListRow } from "./types"

function mapPartnershipStatusToMouLabel(
  status: PartnershipStatus,
): "Active" | "Will Expire" | "Expired" | "Draft" {
  switch (status) {
    case PartnershipStatus.Active:
      return "Active"
    case PartnershipStatus.Expiring:
      return "Will Expire"
    case PartnershipStatus.Expired:
      return "Expired"
    default:
      return "Draft"
  }
}

function formatDisplayDate(d: Date) {
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export async function getDistinctPublicCountries() {
  const rows = await prisma.partner.findMany({
    where: publicApprovedPartnerWhere,
    select: { country: true },
    distinct: ["country"],
    orderBy: { country: "asc" },
  })
  return rows.map((r) => r.country)
}

export async function getPublicPartnersList(params: {
  search?: string
  category?: PartnerCategory
  country?: string
}) {
  const search = params.search?.trim()
  const where: Prisma.PartnerWhereInput = {
    ...publicApprovedPartnerWhere,
  }

  if (search) {
    where.AND = [
      {
        OR: [
          { name: { contains: search } },
          { country: { contains: search } },
          { about: { contains: search } },
        ],
      },
    ]
  }

  if (params.category) {
    where.category = params.category
  }

  if (params.country && params.country !== "all") {
    where.country = params.country
  }

  const partners = await prisma.partner.findMany({
    where,
    orderBy: { name: "asc" },
    select: {
      id: true,
      slug: true,
      name: true,
      category: true,
      country: true,
      partnerships: {
        where: publicPartnershipWhere(),
        select: { id: true },
      },
    },
  })

  const rows: PublicPartnerListRow[] = partners.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    category: p.category,
    country: p.country,
    mous: p.partnerships.length,
  }))

  return rows
}

export async function getPublicPartnerStats() {
  const [partnerCount, countryGroups, mouCount] = await Promise.all([
    prisma.partner.count({ where: publicApprovedPartnerWhere }),
    prisma.partner.groupBy({
      by: ["country"],
      where: publicApprovedPartnerWhere,
      _count: { id: true },
    }),
    prisma.partnership.count({ where: publicPartnershipWhere() }),
  ])

  return {
    totalPartners: partnerCount,
    totalCountries: countryGroups.length,
    totalMous: mouCount,
  }
}

export type PublicPartnerDetail = {
  id: string
  slug: string
  name: string
  category: string
  country: string
  address: string
  website: string | null
  about: string
  cpName: string
  cpPosition: string
  cpEmail: string
  cpPhoneNumber: string
  mous: number
}

export async function getPublicPartnerBySlug(slug: string) {
  const partner = await prisma.partner.findFirst({
    where: {
      slug,
      ...publicApprovedPartnerWhere,
    },
    include: {
      partnerships: {
        where: publicPartnershipWhere(),
        select: { id: true },
      },
    },
  })

  if (!partner) return null

  const detail: PublicPartnerDetail = {
    id: partner.id,
    slug: partner.slug,
    name: partner.name,
    category: partner.category,
    country: partner.country,
    address: partner.address,
    website: partner.website,
    about: partner.about,
    cpName: partner.cpName,
    cpPosition: partner.cpPosition,
    cpEmail: partner.cpEmail,
    cpPhoneNumber: partner.cpPhoneNumber,
    mous: partner.partnerships.length,
  }

  return detail
}

export async function getPublicMouList(params: {
  search?: string
  type?: string
  country?: string
}) {
  const search = params.search?.trim()
  const where = publicPartnershipWhere()

  if (search) {
    where.AND = [
      {
        OR: [
          { activityName: { contains: search } },
          { partner: { name: { contains: search } } },
          { partner: { country: { contains: search } } },
          {
            documents: {
              some: {
                officialNumber: { contains: search },
              },
            },
          },
        ],
      },
    ]
  }

  if (params.country && params.country !== "all") {
    where.partner = {
      requestStatus: PartnerRequestStatus.Approved,
      country: params.country,
    }
  }

  const list = await prisma.partnership.findMany({
    where,
    orderBy: { endedAt: "desc" },
    select: {
      id: true,
      slug: true,
      activityName: true,
      endedAt: true,
      status: true,
      partner: {
        select: { name: true, country: true, slug: true },
      },
      documents: {
        where: {
          deletedAt: null,
          type: { in: [DocumentType.MoU, DocumentType.MoA, DocumentType.IA, DocumentType.PKS] },
          status: DocumentStatus.Approved,
        },
        orderBy: { createdAt: "asc" },
        take: 1,
        select: { type: true, officialNumber: true },
      },
    },
  })

  const rows: PublicMouListRow[] = []
  for (const p of list) {
    const doc = p.documents[0]
    if (!doc) continue

    if (params.type && params.type !== "all") {
      if (doc.type !== params.type) continue
    }

    const mouNumber =
      doc.officialNumber?.trim() ||
      `${doc.type}/UTDI/${p.slug.slice(0, 8).toUpperCase()}`

    rows.push({
      id: p.id,
      slug: p.slug,
      mouNumber,
      type: doc.type as PublicMouListRow["type"],
      title: p.activityName,
      partnerInstitution: p.partner.name,
      country: p.partner.country,
      validUntil: formatDisplayDate(p.endedAt),
      status: mapPartnershipStatusToMouLabel(p.status),
      partnerSlug: p.partner.slug,
    })
  }

  return rows
}

/** Fields safe to show on the public MoU detail page (full detail lives in the dashboard). */
export type PublicMouSummary = {
  id: string
  slug: string
  partnerSlug: string
  mouNumber: string
  type: "MoU" | "MoA" | "IA" | "PKS"
  title: string
  partnerInstitution: string
  country: string
  validUntil: string
  status: "Active" | "Will Expire" | "Expired" | "Draft"
  startDate: string
  endDate: string
}

export async function getPublicMouBySlug(slug: string) {
  const p = await prisma.partnership.findFirst({
    where: publicPartnershipWhere({ slug }),
    include: {
      partner: true,
      documents: {
        where: { deletedAt: null },
        orderBy: { createdAt: "asc" },
      },
    },
  })

  if (!p) return null

  const primaryDoc =
    p.documents.find((d) => {
      if (d.status !== DocumentStatus.Approved) return false
      const primary: DocumentType[] = [
        DocumentType.MoU,
        DocumentType.MoA,
        DocumentType.IA,
        DocumentType.PKS,
      ]
      return primary.includes(d.type)
    }) || p.documents[0]

  if (!primaryDoc) return null

  const mouNumber =
    primaryDoc.officialNumber?.trim() ||
    `${primaryDoc.type}/UTDI/${p.slug.slice(0, 8).toUpperCase()}`

  const summary: PublicMouSummary = {
    id: p.id,
    slug: p.slug,
    partnerSlug: p.partner.slug,
    mouNumber,
    type: primaryDoc.type as PublicMouSummary["type"],
    title: p.activityName,
    partnerInstitution: p.partner.name,
    country: p.partner.country,
    validUntil: formatDisplayDate(p.endedAt),
    status: mapPartnershipStatusToMouLabel(p.status),
    startDate: formatDisplayDate(p.startedAt),
    endDate: formatDisplayDate(p.endedAt),
  }

  return summary
}

export async function getPublicMouStats() {
  const [mouCount, countryRows, partnerCount] = await Promise.all([
    prisma.partnership.count({ where: publicPartnershipWhere() }),
    prisma.partner.findMany({
      where: publicApprovedPartnerWhere,
      select: { country: true },
      distinct: ["country"],
    }),
    prisma.partner.count({ where: publicApprovedPartnerWhere }),
  ])

  return {
    activeMous: mouCount,
    partnerCountries: countryRows.length,
    partnerInstitutions: partnerCount,
  }
}
