import type { NextRequest } from "next/server";

import z4 from "zod/v4";

import { PartnerCategory } from "@/prisma/generated/enums";
import { getPartners } from "@/app/[locale]/dashboard/@requestor/partners/action";

const getPartnerSchema = z4.object({
    search: z4.string().optional(),
    category: z4.enum(PartnerCategory).optional(),
    userId: z4.string().optional(),
    page: z4.string().transform((val) => parseInt(val, 10)).optional(),
    limit: z4.string().transform((val) => parseInt(val, 10)).optional(),
});

export async function GET(req: NextRequest) {
    const searchParams = req.nextUrl.searchParams;

    const { search, category, userId, page = "1", limit = "10" } = getPartnerSchema.parse(Object.fromEntries(searchParams.entries()));

    // const category = searchParams.get("category") as PartnerCategory;
    // const userId = searchParams.get("userId");
    // const page = parseInt(searchParams.get("page") || "1", 10);
    // const limit = parseInt(searchParams.get("limit") || "10", 10);
    // const search = searchParams.get("search");

    const data = await getPartners({
        search: search ?? undefined,
        category: category ?? undefined,
        onlyMine: Boolean(userId),
        requestorId: userId ?? undefined,
        page: parseInt(String(page), 10) ?? 1,
        limit: parseInt(String(limit), 10) ?? 10,
    });

    return Response.json(data);
}