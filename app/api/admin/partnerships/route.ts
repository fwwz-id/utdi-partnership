import { NextRequest } from "next/server";
import { z } from "zod";
import { DocumentStatus, PartnershipStatus } from "@/prisma/generated/enums";
import { getPartnerships } from "@/app/[locale]/dashboard/@admin/partnerships/action";

const querySchema = z.object({
  search: z.string().optional(),
  documentStatus: z.nativeEnum(DocumentStatus).optional(),
  partnershipStatus: z.nativeEnum(PartnershipStatus).optional(),
  sortBy: z.enum(["newest", "oldest", "expiring"]).default("newest"),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
});

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;

  const params = querySchema.parse({
    search: searchParams.get("search") || undefined,
    documentStatus: searchParams.get("documentStatus") || undefined,
    partnershipStatus: searchParams.get("partnershipStatus") || undefined,
    sortBy: searchParams.get("sortBy") || "newest",
    page: searchParams.get("page") || "1",
    limit: searchParams.get("limit") || "10",
  });

  const result = await getPartnerships(params);

  return Response.json(result);
}
