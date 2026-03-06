"use server";

import { prisma } from "@/prisma/client";
import type { Prisma } from "@/prisma/generated/client";

export type GetPublishedAnnouncementsParams = {
  category?: string;
  page?: number;
  limit?: number;
};

export async function getPublishedAnnouncements(
  params: GetPublishedAnnouncementsParams = {}
) {
  const { category, page = 1, limit = 12 } = params;
  const skip = (page - 1) * limit;

  const where: Prisma.AnnouncementWhereInput = {
    published: true,
    deletedAt: null,
  };
  if (category) where.category = category;

  const [announcements, total] = await Promise.all([
    prisma.announcement.findMany({
      where,
      skip,
      take: limit,
      select: {
        id: true,
        title: true,
        slug: true,
        category: true,
        coverImageKey: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.announcement.count({ where }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    announcements,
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

export async function getLatestAnnouncements(limit = 3) {
  const announcements = await prisma.announcement.findMany({
    where: { published: true, deletedAt: null },
    take: limit,
    select: {
      id: true,
      title: true,
      slug: true,
      category: true,
      coverImageKey: true,
      createdAt: true,
      content: true,
    },
    orderBy: { createdAt: "desc" },
  });
  return announcements;
}

export async function getAnnouncementBySlugPublic(slug: string) {
  const announcement = await prisma.announcement.findFirst({
    where: { slug, published: true, deletedAt: null },
  });
  return announcement;
}
