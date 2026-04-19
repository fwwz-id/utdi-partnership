"use server";

import { prisma } from "@/prisma/client";
import type { Prisma } from "@/prisma/generated/client";
import { getSessionServer } from "@/lib/auth/server";
import { createActivityLog, extractClientIp } from "@/lib/logs/write";
import { headers } from "next/headers";

export type GetAnnouncementsParams = {
  search?: string;
  category?: string;
  published?: boolean;
  sortBy?: "newest" | "oldest";
  page?: number;
  limit?: number;
};

export async function getAnnouncements(params: GetAnnouncementsParams = {}) {
  const {
    search = "",
    category,
    published,
    sortBy = "newest",
    page = 1,
    limit = 10,
  } = params;

  const skip = (page - 1) * limit;

  const where: Prisma.AnnouncementWhereInput = {
    deletedAt: null,
  };

  if (search) {
    where.OR = [
      { title: { contains: search } },
      { slug: { contains: search } },
      { category: { contains: search } },
    ];
  }

  if (category) {
    where.category = category;
  }

  if (published !== undefined) {
    where.published = published;
  }

  const orderBy: Prisma.AnnouncementOrderByWithRelationInput =
    sortBy === "oldest" ? { createdAt: "asc" } : { createdAt: "desc" };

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
        published: true,
        coverImageKey: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy,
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

export async function getAnnouncementById(id: string) {
  const announcement = await prisma.announcement.findFirst({
    where: { id, deletedAt: null },
  });
  return announcement;
}

export async function getAnnouncementBySlug(slug: string) {
  const announcement = await prisma.announcement.findFirst({
    where: { slug, deletedAt: null },
  });
  return announcement;
}

export type CreateAnnouncementInput = {
  title: string;
  slug: string;
  content: Record<string, unknown>;
  category: string;
  published: boolean;
  coverImageKey?: string | null;
};

export async function createAnnouncement(input: CreateAnnouncementInput) {
  const session = await getSessionServer();
  if (!session?.user?.id) throw new Error("Unauthorized");
  if (session.user.role !== "Admin" && session.user.role !== "Moderator") {
    throw new Error("Forbidden");
  }

  const existing = await prisma.announcement.findUnique({
    where: { slug: input.slug },
  });
  if (existing) throw new Error("An announcement with this slug already exists");

  const { id: createdId, slug: createdSlug } = await prisma.announcement.create({
    data: {
      title: input.title,
      slug: input.slug,
      content: input.content as Prisma.InputJsonValue,
      category: input.category,
      published: input.published,
      coverImageKey: input.coverImageKey ?? undefined,
    },
    select: { id: true, slug: true },
  });

  await createActivityLog({
    userId: session.user.id,
    action: "Create Announcement",
    endpoint: "/dashboard/announcements/add",
    severity: "Success",
    ipAddress: extractClientIp(await headers()),
  })
  return { success: true, id: createdId, slug: createdSlug };
}

export type UpdateAnnouncementInput = {
  title?: string;
  slug?: string;
  content?: Record<string, unknown>;
  category?: string;
  published?: boolean;
  coverImageKey?: string | null;
};

export async function updateAnnouncement(
  id: string,
  input: UpdateAnnouncementInput
) {
  const session = await getSessionServer();
  if (!session?.user?.id) throw new Error("Unauthorized");
  if (session.user.role !== "Admin" && session.user.role !== "Moderator") {
    throw new Error("Forbidden");
  }

  if (input.slug) {
    const existing = await prisma.announcement.findFirst({
      where: { slug: input.slug, id: { not: id } },
    });
    if (existing) throw new Error("An announcement with this slug already exists");
  }

  await prisma.announcement.update({
    where: { id },
    data: {
      ...(input.title !== undefined && { title: input.title }),
      ...(input.slug !== undefined && { slug: input.slug }),
      ...(input.content !== undefined && { content: input.content as Prisma.InputJsonValue }),
      ...(input.category !== undefined && { category: input.category }),
      ...(input.published !== undefined && { published: input.published }),
      ...(input.coverImageKey !== undefined && {
        coverImageKey: input.coverImageKey ?? undefined,
      }),
    },
  });

  await createActivityLog({
    userId: session.user.id,
    action: "Update Announcement",
    endpoint: `/dashboard/announcements/${id}/edit`,
    severity: "Success",
    ipAddress: extractClientIp(await headers()),
  })
  return { success: true };
}

export async function deleteAnnouncement(id: string) {
  const session = await getSessionServer();
  if (!session?.user?.id) throw new Error("Unauthorized");
  if (session.user.role !== "Admin" && session.user.role !== "Moderator") {
    throw new Error("Forbidden");
  }

  await prisma.announcement.update({
    where: { id },
    data: { deletedAt: new Date() },
  });

  await createActivityLog({
    userId: session.user.id,
    action: "Delete Announcement",
    endpoint: `/dashboard/announcements/${id}`,
    severity: "Warning",
    ipAddress: extractClientIp(await headers()),
  })
  return { success: true };
}
