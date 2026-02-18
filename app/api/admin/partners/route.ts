import { NextRequest } from "next/server";
import { z4 } from "@/lib/utils";
import { PartnerCategory } from "@/prisma/generated/enums";
import { getPartners } from "@/app/[locale]/dashboard/@admin/partners/action";

const querySchema = z4.object({
  search: z4.string().optional(),
  category: z4.nativeEnum(PartnerCategory).optional(),
  sortBy: z4.enum(["newest", "oldest"]).default("newest"),
  page: z4.coerce.number().int().positive().default(1),
  limit: z4.coerce.number().int().positive().max(100).default(10),
});

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;

  const params = querySchema.parse({
    search: searchParams.get("search") || undefined,
    category: searchParams.get("category") || undefined,
    sortBy: searchParams.get("sortBy") || "newest",
    page: searchParams.get("page") || "1",
    limit: searchParams.get("limit") || "10",
  });

  const result = await getPartners(params);

  return Response.json(result);
}
