"use server";

import { prisma } from "@/prisma/client";
import { Prisma } from "@/prisma/generated/client";
import { PartnerCategory } from "@/prisma/generated/enums";

export type GetPartnersParams = {
  search?: string;
  category?: PartnerCategory;
  sortBy?: "newest" | "oldest";
  page?: number;
  limit?: number;
};

export async function getPartners(params: GetPartnersParams = {}) {
  const {
    search = "",
    category,
    sortBy = "newest",
    page = 1,
    limit = 10,
  } = params;

  const skip = (page - 1) * limit;

  const where: Prisma.PartnerWhereInput = {};

  if (search) {
    where.OR = [
      { name: { contains: search } },
      { country: { contains: search } },
      { address: { contains: search } },
    ];
  }

  if (category) {
    where.category = category;
  }

  // Order by created date
  const orderBy: Prisma.PartnerOrderByWithRelationInput =
    sortBy === "oldest"
      ? { createdAt: "asc" }
      : { createdAt: "desc" };

  const [partners, total] = await Promise.all([
    prisma.partner.findMany({
      where,
      skip,
      take: limit,
      select: {
        id: true,
        slug: true,
        name: true,
        website: true,
        category: true,
        country: true,
        requestStatus: true,
        partnerships: {
          where: {
            status: "Active",
          },
          select: {
            id: true,
          },
        },
      },
      orderBy,
    }),
    prisma.partner.count({ where }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return {
    partners,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  };
}

export async function getPartnerById(id: string) {
  const partner = await prisma.partner.findUnique({
    where: { id },
    include: {
      partnerships: {
        include: {
          documents: {
            orderBy: {
              createdAt: "asc" as const,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  return partner;
}

export async function getPartnerDetails(slug: string) {
  const session = await import("@/lib/auth/server").then(m => m.getSessionServer());

  if (!session?.user) {
    throw new Error("Unauthorized");
  }

  const partner = await prisma.partner.findUnique({
    where: { slug },
    include: {
      partnerships: {
        include: {
          documents: {
            orderBy: {
              createdAt: "asc" as const,
            },
          },
          requestor: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      },
      requestor: true,
    },
  });

  if (!partner) {
    throw new Error("Partner not found");
  }

  return partner;
}

export async function getPartnerActivities(
  partnerId: string,
  _page: number = 1,
  pageSize: number = 10
) {
  const session = await import("@/lib/auth/server").then(m => m.getSessionServer());

  if (!session?.user) {
    throw new Error("Unauthorized");
  }

  const activities = await prisma.partnership.findMany({
    where: { partnerId },
    include: {
      students: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const total = await prisma.partnership.count({
    where: { partnerId },
  });

  return {
    activities,
    total,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

