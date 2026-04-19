"use server";

import { prisma } from "@/prisma/client";
import type { Prisma } from "@/prisma/generated/client";
import { getSessionServer } from "@/lib/auth/server";
import { createActivityLog, extractClientIp } from "@/lib/logs/write";
import { toPlainJsonObject } from "@/lib/json";
import { slugify } from "@/lib/slugify";
import { headers } from "next/headers";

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

  const slug = input.slug ?? (input.title ? slugify(input.title) : undefined);

  if (slug) {
    const existing = await prisma.announcement.findFirst({
      where: { slug, id: { not: id } },
    });
    if (existing) throw new Error("An announcement with this slug already exists");
  }

  const normalizedContent =
    input.content !== undefined ? toPlainJsonObject(input.content) : undefined;

  await prisma.announcement.update({
    where: { id },
    data: {
      ...(input.title !== undefined && { title: input.title }),
      ...(slug !== undefined && { slug }),
      ...(normalizedContent !== undefined && {
        content: normalizedContent as Prisma.InputJsonValue,
      }),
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
