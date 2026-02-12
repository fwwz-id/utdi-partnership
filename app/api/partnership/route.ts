import type { NextRequest } from "next/server";

import z4 from "zod/v4";

import { DocumentStatus } from "@/prisma/generated/enums";
import { getPartnerships } from "@/app/[locale]/dashboard/@requestor/partnerships/action";

const getPartnershipSchema = z4.object({
  search: z4.string().optional(),
  documentStatus: z4.enum(DocumentStatus).optional(),
  userId: z4.string().optional(),
  sortBy: z4.enum(["newest", "oldest", "expiring"]).optional(),
  page: z4.string().transform((val) => parseInt(val, 10)).optional(),
  limit: z4.string().transform((val) => parseInt(val, 10)).optional(),
});

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;

  const { success, data: parsedData, error } = getPartnershipSchema.safeParse(Object.fromEntries(searchParams.entries()));

  if (!success) {
    return Response.json(
      { error: "Invalid query parameters", details: error.issues },
      { status: 400 }
    );
  }

  const {
    search,
    documentStatus,
    userId,
    sortBy = "newest",
    page = "1",
    limit = "10",
  } = parsedData;

  const data = await getPartnerships({
    search: search ?? undefined,
    documentStatus: documentStatus,
    onlyMine: Boolean(userId),
    requestorId: userId ?? undefined,
    sortBy: sortBy ?? "newest",
    page: parseInt(String(page), 10) ?? 1,
    limit: parseInt(String(limit), 10) ?? 10,
  });

  return Response.json(data);
}
