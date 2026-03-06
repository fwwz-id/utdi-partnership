"use server";

import { prisma } from "@/prisma/client";

export async function getHomepageStats() {
  const [partnersCount, activeMous, countriesCount, studentsCount] =
    await Promise.all([
      prisma.partner.count({ where: { requestStatus: "Approved" } }),
      prisma.partnership.count({
        where: { status: "Active", deletedAt: null },
      }),
      prisma.partner.findMany({ select: { country: true }, distinct: ["country"] }).then((r) => r.length),
      prisma.student.count({ where: { status: "Active" } }),
    ]);
  return {
    partnersCount,
    activeMous,
    countriesCount,
    studentsCount,
  };
}

export async function getFeaturedPartners(limit = 6) {
  const partners = await prisma.partner.findMany({
    where: { featuredOrder: { not: null } },
    orderBy: { featuredOrder: "asc" },
    take: limit,
    select: {
      id: true,
      slug: true,
      name: true,
      category: true,
      country: true,
      _count: { select: { partnerships: true } },
    },
  });
  return partners.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    category: p.category,
    country: p.country,
    mous: p._count.partnerships,
  }));
}
