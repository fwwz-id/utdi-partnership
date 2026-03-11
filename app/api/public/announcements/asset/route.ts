import { NextRequest } from "next/server";
import { getPresignedUrl } from "@/actions/s3";

function isValidKey(key: string): boolean {
  if (!key || typeof key !== "string") return false;
  const decoded = decodeURIComponent(key);
  if (decoded.includes("..") || decoded.startsWith("/")) return false;
  if (!decoded.startsWith("announcements/")) return false;
  return true;
}

export async function GET(request: NextRequest) {
  const key = request.nextUrl.searchParams.get("key");
  if (!key || !isValidKey(key)) {
    return Response.json({ error: "Invalid or missing key" }, { status: 400 });
  }

  try {
    const url = await getPresignedUrl(key, 3600);
    return Response.redirect(url, 302);
  } catch (error) {
    console.error("Announcement asset resolve error:", error);
    return Response.json({ error: "Asset not found" }, { status: 404 });
  }
}
