"use server"

import { headers } from "next/headers"

import { getSessionServer } from "@/lib/auth/server"
import { createActivityLog, extractClientIp } from "@/lib/logs/write"
import { prisma } from "@/prisma/client"
import {
  DocumentStatus,
  PartnershipActivityCategory,
  PartnershipEditRequestStatus,
  PartnershipStatus,
  UserRole,
} from "@/prisma/generated/enums"

type RequestedDocumentPayload = {
  existingDocumentId?: string
  type: string
  filename: string
  mimeType: string
  path: string
  size: number
  officialNumber?: string | null
}

type PartnershipEditPayload = {
  title?: string
  description?: string
  activityName?: string
  activityLocation?: string | null
  activityFormat?: string | null
  activityOutput?: string | null
  faculty?: string
  campusRepresentativeName?: string
  partnerRepresentativeName?: string
  partnerRepresentativePosition?: string
  startedAt?: string
  endedAt?: string
  activityCategory?: string | null
  partnerSlug?: string
  requestedDocuments?: RequestedDocumentPayload[]
}

type FieldDiff = {
  field: string
  current: string
  requested: string
}

export type PartnershipEditRequestDiff = {
  hasPendingRequest: boolean
  fieldDiffs: FieldDiff[]
  currentPartnerName: string | null
  requestedPartnerName: string | null
  currentDocuments: Array<{ id: string; type: string; filename: string }>
  requestedDocuments: Array<{
    type: string
    filename: string
    source: "existing" | "new"
  }>
}

function toDisplayValue(value: unknown) {
  if (value === null || value === undefined || value === "") {
    return "—"
  }

  if (typeof value === "string") {
    const trimmed = value.trim()
    const parsed = Date.parse(trimmed)
    if (!Number.isNaN(parsed)) {
      return new Date(parsed).toISOString().slice(0, 10)
    }
    return trimmed
  }

  if (value instanceof Date) {
    return value.toISOString().slice(0, 10)
  }

  return String(value)
}

function resolveRequestedValue(params: {
  current: string | null
  preferred?: string | null
  fallback?: string | null
}) {
  const { current, preferred, fallback } = params

  const preferredTrimmed = preferred?.trim()
  if (preferredTrimmed && preferredTrimmed !== current) {
    return preferredTrimmed
  }

  const fallbackTrimmed = fallback?.trim()
  if (fallbackTrimmed) {
    return fallbackTrimmed
  }

  return undefined
}

function pushDiff(
  diffs: FieldDiff[],
  field: string,
  current: unknown,
  requested: unknown,
) {
  const currentDisplay = toDisplayValue(current)
  const requestedDisplay = toDisplayValue(requested)

  if (currentDisplay !== requestedDisplay) {
    diffs.push({
      field,
      current: currentDisplay,
      requested: requestedDisplay,
    })
  }
}

function assertInternalRole(role?: UserRole) {
  return role === UserRole.Admin || role === UserRole.Moderator
}

export async function updatePartnershipStatus(slug: string, status: PartnershipStatus) {
  const session = await getSessionServer()

  if (!session?.user || !assertInternalRole(session.user.role)) {
    throw new Error("Unauthorized")
  }

  const updated = await prisma.partnership.update({
    where: { slug },
    data: { status },
    select: { slug: true, status: true },
  })

  await createActivityLog({
    userId: session.user.id,
    action: "Update Partnership Status",
    endpoint: `/dashboard/partnerships/${slug}`,
    severity: "Success",
    ipAddress: extractClientIp(await headers()),
  })

  return updated
}

export async function reviewPartnershipEditRequest(input: {
  slug: string
  decision: "approve" | "reject"
  reviewNote?: string
}) {
  const session = await getSessionServer()

  if (!session?.user || !assertInternalRole(session.user.role)) {
    throw new Error("Unauthorized")
  }

  const partnership = await prisma.partnership.findUnique({
    where: { slug: input.slug },
    select: {
      id: true,
      slug: true,
      activityName: true,
      activityOutput: true,
      editRequestStatus: true,
      editRequestPayload: true,
      partnerId: true,
    },
  })

  if (!partnership) {
    throw new Error("Partnership not found")
  }

  if (partnership.editRequestStatus !== PartnershipEditRequestStatus.Pending) {
    throw new Error("No pending edit request")
  }

  if (input.decision === "approve") {
    const payload = partnership.editRequestPayload as PartnershipEditPayload | null

    if (!payload) {
      throw new Error("Missing requested edit payload")
    }

    let nextPartnerId = partnership.partnerId
    if (payload.partnerSlug) {
      const partner = await prisma.partner.findUnique({
        where: { slug: payload.partnerSlug },
        select: { id: true },
      })
      if (!partner) {
        throw new Error("Requested partner not found")
      }
      nextPartnerId = partner.id
    }

    const nextActivityCategory =
      payload.activityCategory &&
      Object.values(PartnershipActivityCategory).includes(
        payload.activityCategory as PartnershipActivityCategory,
      )
        ? (payload.activityCategory as PartnershipActivityCategory)
        : null

    const nextActivityName = resolveRequestedValue({
      current: partnership.activityName,
      preferred: payload.title,
      fallback: payload.activityName,
    })

    const nextActivityOutput = resolveRequestedValue({
      current: partnership.activityOutput,
      preferred: payload.description,
      fallback: payload.activityOutput,
    })

    await prisma.$transaction(async (transaction) => {
      await transaction.partnership.update({
        where: { id: partnership.id },
        data: {
          activityName: nextActivityName,
          activityLocation: payload.activityLocation ?? null,
          activityFormat: payload.activityFormat ?? null,
          activityOutput:
            nextActivityOutput !== undefined ? nextActivityOutput : undefined,
          faculty: payload.faculty,
          campusRepresentativeName: payload.campusRepresentativeName,
          partnerRepresentativeName: payload.partnerRepresentativeName,
          partnerRepresentativePosition: payload.partnerRepresentativePosition,
          startedAt: payload.startedAt ? new Date(payload.startedAt) : undefined,
          endedAt: payload.endedAt ? new Date(payload.endedAt) : undefined,
          activityCategory: nextActivityCategory,
          partnerId: nextPartnerId,
          editRequestStatus: PartnershipEditRequestStatus.Approved,
          editRequestReviewedAt: new Date(),
          editReviewedById: session.user.id,
          editRequestReviewNote: input.reviewNote?.trim() || "Edit request approved",
        },
      })

      if (payload.requestedDocuments && payload.requestedDocuments.length > 0) {
        const existingDocumentIds = payload.requestedDocuments
          .map((document) => document.existingDocumentId)
          .filter((id): id is string => Boolean(id))

        await transaction.document.updateMany({
          where: {
            partnershipId: partnership.id,
            deletedAt: null,
            ...(existingDocumentIds.length > 0
              ? { id: { notIn: existingDocumentIds } }
              : {}),
          },
          data: {
            deletedAt: new Date(),
          },
        })

        const existingDocumentsToKeep = payload.requestedDocuments.filter(
          (document) => Boolean(document.existingDocumentId),
        )

        await Promise.all(
          existingDocumentsToKeep.map((document) =>
            transaction.document.update({
              where: {
                id: document.existingDocumentId,
                partnershipId: partnership.id,
              },
              data: {
                type: document.type as never,
                filename: document.filename,
                mimeType: document.mimeType,
                path: document.path,
                size: document.size,
                status: DocumentStatus.Submitted,
                officialNumber: document.officialNumber?.trim() || null,
                deletedAt: null,
              },
            }),
          ),
        )

        const newDocuments = payload.requestedDocuments.filter(
          (document) => !document.existingDocumentId,
        )

        if (newDocuments.length > 0) {
          await transaction.document.createMany({
            data: newDocuments.map((document) => ({
              partnershipId: partnership.id,
              type: document.type as never,
              filename: document.filename,
              mimeType: document.mimeType,
              path: document.path,
              size: document.size,
              status: DocumentStatus.Submitted,
              officialNumber: document.officialNumber?.trim() || null,
            })),
          })
        }
      }
    })

    const updated = { slug: partnership.slug }

    await createActivityLog({
      userId: session.user.id,
      action: "Approve Partnership Edit Request",
      endpoint: `/dashboard/partnerships/${updated.slug}`,
      severity: "Success",
      ipAddress: extractClientIp(await headers()),
    })

    return updated
  }

  const updated = await prisma.partnership.update({
    where: { id: partnership.id },
    data: {
      editRequestStatus: PartnershipEditRequestStatus.Rejected,
      editRequestReviewedAt: new Date(),
      editReviewedById: session.user.id,
      editRequestReviewNote: input.reviewNote?.trim() || "Edit request rejected",
    },
    select: { slug: true },
  })

  await createActivityLog({
    userId: session.user.id,
    action: "Reject Partnership Edit Request",
    endpoint: `/dashboard/partnerships/${updated.slug}`,
    severity: "Warning",
    ipAddress: extractClientIp(await headers()),
  })

  return updated
}

export async function getPartnershipEditRequestDiff(
  slug: string,
): Promise<PartnershipEditRequestDiff> {
  const session = await getSessionServer()

  if (!session?.user || !assertInternalRole(session.user.role)) {
    throw new Error("Unauthorized")
  }

  const partnership = await prisma.partnership.findUnique({
    where: { slug },
    select: {
      activityName: true,
      activityLocation: true,
      activityFormat: true,
      activityOutput: true,
      faculty: true,
      campusRepresentativeName: true,
      partnerRepresentativeName: true,
      partnerRepresentativePosition: true,
      startedAt: true,
      endedAt: true,
      activityCategory: true,
      editRequestStatus: true,
      editRequestPayload: true,
      partner: {
        select: {
          name: true,
        },
      },
      documents: {
        where: {
          deletedAt: null,
        },
        select: {
          id: true,
          type: true,
          filename: true,
        },
      },
    },
  })

  if (!partnership) {
    throw new Error("Partnership not found")
  }

  if (partnership.editRequestStatus !== PartnershipEditRequestStatus.Pending) {
    return {
      hasPendingRequest: false,
      fieldDiffs: [],
      currentPartnerName: partnership.partner.name,
      requestedPartnerName: null,
      currentDocuments: partnership.documents,
      requestedDocuments: [],
    }
  }

  const payload = partnership.editRequestPayload as PartnershipEditPayload | null

  if (!payload) {
    return {
      hasPendingRequest: true,
      fieldDiffs: [],
      currentPartnerName: partnership.partner.name,
      requestedPartnerName: null,
      currentDocuments: partnership.documents,
      requestedDocuments: [],
    }
  }

  const fieldDiffs: FieldDiff[] = []

  const requestedTitle = resolveRequestedValue({
    current: partnership.activityName,
    preferred: payload.title,
    fallback: payload.activityName,
  })

  pushDiff(
    fieldDiffs,
    "Partnership Title",
    partnership.activityName,
    requestedTitle,
  )
  pushDiff(
    fieldDiffs,
    "Activity Location",
    partnership.activityLocation,
    payload.activityLocation,
  )
  pushDiff(
    fieldDiffs,
    "Activity Format",
    partnership.activityFormat,
    payload.activityFormat,
  )
  const requestedDescription = resolveRequestedValue({
    current: partnership.activityOutput,
    preferred: payload.description,
    fallback: payload.activityOutput,
  })

  pushDiff(
    fieldDiffs,
    "Description",
    partnership.activityOutput,
    requestedDescription,
  )
  pushDiff(fieldDiffs, "Faculty", partnership.faculty, payload.faculty)
  pushDiff(
    fieldDiffs,
    "Campus Representative",
    partnership.campusRepresentativeName,
    payload.campusRepresentativeName,
  )
  pushDiff(
    fieldDiffs,
    "Partner Representative",
    partnership.partnerRepresentativeName,
    payload.partnerRepresentativeName,
  )
  pushDiff(
    fieldDiffs,
    "Partner Representative Position",
    partnership.partnerRepresentativePosition,
    payload.partnerRepresentativePosition,
  )
  pushDiff(fieldDiffs, "Start Date", partnership.startedAt, payload.startedAt)
  pushDiff(fieldDiffs, "End Date", partnership.endedAt, payload.endedAt)
  pushDiff(
    fieldDiffs,
    "Activity Category",
    partnership.activityCategory,
    payload.activityCategory,
  )

  let requestedPartnerName: string | null = null
  if (payload.partnerSlug) {
    const requestedPartner = await prisma.partner.findUnique({
      where: { slug: payload.partnerSlug },
      select: { name: true },
    })
    requestedPartnerName = requestedPartner?.name ?? payload.partnerSlug
    pushDiff(
      fieldDiffs,
      "Partner",
      partnership.partner.name,
      requestedPartnerName,
    )
  }

  const requestedDocuments = (payload.requestedDocuments ?? []).map((document) => ({
    type: String(document.type),
    filename: document.filename,
    source: document.existingDocumentId ? ("existing" as const) : ("new" as const),
  }))

  return {
    hasPendingRequest: true,
    fieldDiffs,
    currentPartnerName: partnership.partner.name,
    requestedPartnerName,
    currentDocuments: partnership.documents,
    requestedDocuments,
  }
}
