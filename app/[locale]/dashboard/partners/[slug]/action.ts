"use server"

import { prisma } from "@/prisma/client"
import { getSessionServer } from "@/lib/auth/server"

export async function getPartnerDetails(slug: string) {
  const session = await getSessionServer()

  if (!session?.user) {
    throw new Error("Unauthorized")
  }

  const partner = await prisma.partner.findUnique({
    where: { slug },
    include: {
      partnerships: {
        include: {
          document: true,
          requestor: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      },
      requestor: true,
    },
  })

  if (!partner) {
    throw new Error("Partner not found")
  }

  return partner
}

export async function getPartnerActivities(partnerId: string, page: number = 1, pageSize: number = 10) {
  const session = await getSessionServer()

  if (!session?.user) {
    throw new Error("Unauthorized")
  }

  const skip = (page - 1) * pageSize

  // Get partnerships with their students to see activities
  const activities = await prisma.partnership.findMany({
    where: { partnerId },
    include: {
      students: {
        take: pageSize,
        skip,
      },
      partner: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  })

  const total = await prisma.partnership.count({
    where: { partnerId },
  })

  return {
    activities,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  }
}
