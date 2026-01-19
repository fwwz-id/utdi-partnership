"use server";

import { prisma } from "@/prisma/client";
import { Prisma } from "@/prisma/generated/client";
import { PartnerCategory } from "@/prisma/generated/enums";

export type GetPartnersParams = {
    search?: string;
    category?: PartnerCategory;
    onlyMine?: boolean;
    requestorId?: string;
    page?: number;
    limit?: number;
};

export async function getPartners(params: GetPartnersParams = {}) {
    const {
        search = "",
        category,
        onlyMine = false,
        requestorId,
        page = 1,
        limit = 10,
    } = params;

    const skip = (page - 1) * limit;

    const where: Prisma.PartnerWhereInput = {};

    if (search) {
        where.OR = [
            { name: { contains: search, } },
            { country: { contains: search, } },
            { address: { contains: search, } },
        ];
    }

    if (category) {
        where.category = category;
    }

    if (onlyMine && requestorId) {
        where.requestorId = requestorId;
    }

    const [partners, total] = await Promise.all([
        prisma.partner.findMany({
            where,
            skip,
            take: limit,
            include: {
                partnerships: {
                    where: {
                        status: "Active",
                    },
                    select: {
                        id: true,
                    },
                },
                _count: {
                    select: {
                        partnerships: true,
                    },
                },
            },
            orderBy: {
                createdAt: "desc",
            },
        }),
        prisma.partner.count({ where }),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return {
        partners,
        pagination: {
            page,
            limit,
            total,
            totalPages,
            hasNext: page < totalPages,
            hasPrev: page > 1,
        },
    };
}