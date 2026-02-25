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
          document: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  return partner;
}
