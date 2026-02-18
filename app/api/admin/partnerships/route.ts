import { NextRequest } from "next/server";
import { z4 } from "@/lib/utils";
import { DocumentStatus, PartnershipStatus } from "@/prisma/generated/enums";
import { getPartnerships } from "@/app/[locale]/dashboard/@admin/partnerships/action";

const querySchema = z4.object({
  search: z4.string().optional(),
  documentStatus: z4.nativeEnum(DocumentStatus).optional(),
  partnershipStatus: z4.nativeEnum(PartnershipStatus).optional(),
  sortBy: z4.enum(["newest", "oldest", "expiring"]).default("newest"),
  page: z4.coerce.number().int().positive().default(1),
  limit: z4.coerce.number().int().positive().max(100).default(10),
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
