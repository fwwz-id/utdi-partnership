import { NextRequest } from "next/server";
import { getSessionServer } from "@/lib/auth/server";
import { createObject } from "@/actions/s3";
import env from "@/lib/env";

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
];

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSessionServer();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.user.role !== "Admin" && session.user.role !== "Moderator") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const formData = await request.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return Response.json(
        { error: "Missing or invalid file (use field 'file')" },
        { status: 400 }
      );
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      return Response.json(
        { error: "Invalid file type. Allowed: JPEG, PNG, GIF, WebP" },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const safeName = sanitizeFilename(file.name.replace(/\.[^.]+$/, "") || "image");
    const key = `announcements/${session.user.id}/${Date.now()}-${safeName}.${ext}`;

    await createObject({
      Bucket: env.S3_BUCKET_NAME,
      Key: key,
      Body: buffer,
      ContentType: file.type,
    });

    const url = `/api/public/announcements/asset?key=${encodeURIComponent(key)}`;
    return Response.json({ url, key });
  } catch (error) {
    console.error("Announcement image upload error:", error);
    return Response.json(
      { error: "Upload failed" },
      { status: 500 }
    );
  }
}
