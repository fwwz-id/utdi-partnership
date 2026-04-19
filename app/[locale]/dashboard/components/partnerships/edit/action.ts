"use server"

import { headers } from "next/headers"

import { getSessionServer } from "@/lib/auth/server"
import { createActivityLog, extractClientIp } from "@/lib/logs/write"
import { prisma } from "@/prisma/client"
import { Prisma } from "@/prisma/generated/client"
import { PartnershipEditRequestStatus, UserRole } from "@/prisma/generated/enums"

export type PartnershipEditInput = {
  activityName: string
  activityLocation?: string
  activityFormat?: string
  activityOutput?: string
  faculty: string
  campusRepresentativeName: string
  partnerRepresentativeName: string
  partnerRepresentativePosition: string
}

type PartnershipEditMode = "updated" | "requested"

export type UpdatePartnershipDetailsResult = {
  slug: string
  mode: PartnershipEditMode
}

export async function updatePartnershipDetails(
  slug: string,
  input: PartnershipEditInput,
): Promise<UpdatePartnershipDetailsResult> {
  const session = await getSessionServer()

  if (!session?.user) {
    throw new Error("Unauthorized")
  }

  const partnership = await prisma.partnership.findUnique({
    where: { slug },
    select: {
      id: true,
      requestorId: true,
    },
  })

  if (!partnership) {
    throw new Error("Partnership not found")
  }

  const canEdit =
    session.user.role === UserRole.Admin ||
    session.user.role === UserRole.Moderator ||
    partnership.requestorId === session.user.id

  if (!canEdit) {
    throw new Error("Unauthorized to edit this partnership")
  }

  const normalizedPayload = {
    activityName: input.activityName,
    activityLocation: input.activityLocation?.trim() || null,
    activityFormat: input.activityFormat?.trim() || null,
    activityOutput: input.activityOutput?.trim() || null,
    faculty: input.faculty,
    campusRepresentativeName: input.campusRepresentativeName,
    partnerRepresentativeName: input.partnerRepresentativeName,
    partnerRepresentativePosition: input.partnerRepresentativePosition,
  }

  if (session.user.role === UserRole.Admin || session.user.role === UserRole.Moderator) {
    const updated = await prisma.partnership.update({
      where: { id: partnership.id },
      data: {
        ...normalizedPayload,
        editRequestStatus: PartnershipEditRequestStatus.None,
        editRequestPayload: Prisma.JsonNull,
        editRequestSubmittedAt: null,
        editRequestedById: null,
        editRequestReviewedAt: new Date(),
        editRequestReviewNote: "Applied directly by internal reviewer",
        editReviewedById: session.user.id,
      },
      select: {
        slug: true,
      },
    })

    await createActivityLog({
      userId: session.user.id,
      action: "Update Partnership",
      endpoint: `/dashboard/partnerships/${slug}/edit`,
      severity: "Success",
      ipAddress: extractClientIp(await headers()),
    })

    return { slug: updated.slug, mode: "updated" }
  }

  const requested = await prisma.partnership.update({
    where: { id: partnership.id },
    data: {
      editRequestStatus: PartnershipEditRequestStatus.Pending,
      editRequestPayload: normalizedPayload,
      editRequestSubmittedAt: new Date(),
      editRequestedById: session.user.id,
      editRequestReviewedAt: null,
      editRequestReviewNote: null,
      editReviewedById: null,
    },
    select: {
      slug: true,
    },
  })

  await createActivityLog({
    userId: session.user.id,
    action: "Request Partnership Edit",
    endpoint: `/dashboard/partnerships/${slug}/edit`,
    severity: "Warning",
    ipAddress: extractClientIp(await headers()),
  })

  return { slug: requested.slug, mode: "requested" }
}
