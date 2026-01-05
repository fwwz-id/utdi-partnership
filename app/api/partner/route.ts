import type { NextRequest } from "next/server";

import { prisma } from "@/prisma/client";
import { PartnerFindManyArgs } from "@/prisma/generated/models";

export async function GET(req: NextRequest) {
    const searchParams = req.nextUrl.searchParams;
    const name = searchParams.get("name");

    const query: PartnerFindManyArgs = {
        where: {},
        take: 10
    }

    if (name && name !== '') {
        query.where = {
            ...query.where,
            name: {
                contains: name
            }
        }
    }

    const partners = await prisma.partner.findMany(query);

    return Response.json({
        partners
    });
}