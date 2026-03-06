import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSessionServer } from "@/lib/auth/server";
import {
  getAnnouncements,
  createAnnouncement,
} from "@/app/[locale]/dashboard/@admin/announcements/action";

const querySchema = z.object({
  search: z.string().optional(),
  category: z.string().optional(),
  published: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => (v === "true" ? true : v === "false" ? false : undefined)),
  sortBy: z.enum(["newest", "oldest"]).default("newest"),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
});

const createSchema = z.object({
  title: z.string().min(1),
  slug: z.string().min(1),
  category: z.string().min(1),
  published: z.boolean(),
  content: z.unknown(),
  coverImageKey: z.string().nullable().optional(),
});

export async function GET(request: NextRequest) {
  const session = await getSessionServer();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.user.role !== "Admin" && session.user.role !== "Moderator") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const searchParams = request.nextUrl.searchParams;
  const parsed = querySchema.safeParse({
    search: searchParams.get("search") || undefined,
    category: searchParams.get("category") || undefined,
    published: searchParams.get("published") || undefined,
    sortBy: searchParams.get("sortBy") || "newest",
    page: searchParams.get("page") || "1",
    limit: searchParams.get("limit") || "10",
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid query parameters", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const data = await getAnnouncements(parsed.data);
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const session = await getSessionServer();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.user.role !== "Admin" && session.user.role !== "Moderator") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const json = await request.json().catch(() => null);
  const parsed = createSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid body", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const announcement = await createAnnouncement({
      title: parsed.data.title,
      slug: parsed.data.slug,
      content: parsed.data.content as unknown as import("@/prisma/generated/client").Prisma.InputJsonValue,
      category: parsed.data.category,
      published: parsed.data.published,
      coverImageKey: parsed.data.coverImageKey ?? null,
    });

    return NextResponse.json(announcement, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create announcement";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
