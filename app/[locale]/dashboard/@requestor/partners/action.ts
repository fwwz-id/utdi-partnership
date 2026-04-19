"use server";

import { prisma } from "@/prisma/client";
import { Prisma } from "@/prisma/generated/client";
import { PartnerCategory } from "@/prisma/generated/enums";
import { getOrSetCache } from "@/lib/memcache";

const ACTIVITIES_TTL_MS = 30_000;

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

export async function getPartnerDetails(slug: string) {
    const session = await import("@/lib/auth/server").then(m => m.getSessionServer());

    if (!session?.user || session.user.role !== "Requestor") {
        throw new Error("Unauthorized");
    }

    const partner = await prisma.partner.findUnique({
        where: { slug },
        include: {
            partnerships: {
                include: {
                    documents: true,
                    requestor: true,
                },
                orderBy: {
                    createdAt: "desc",
                },
            },
            requestor: true,
        },
    });

    if (!partner) {
        throw new Error("Partner not found");
    }

    return partner;
}

export async function getPartnerActivities(
    partnerId: string,
    pageSize: number = 10
) {
    const session = await import("@/lib/auth/server").then(m => m.getSessionServer());

    if (!session?.user || session.user.role !== "Requestor") {
        throw new Error("Unauthorized");
    }

    const cacheKey = `activities:requestor:${session.user.id}:${partnerId}:${pageSize}`;

    return getOrSetCache(cacheKey, ACTIVITIES_TTL_MS, async () => {
        const activities = await prisma.partnership.findMany({
            where: { partnerId },
            include: {
                students: true,
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        const total = await prisma.partnership.count({
            where: { partnerId },
        });

        return {
            activities,
            total,
            pageSize,
            totalPages: Math.ceil(total / pageSize),
        };
    });
}