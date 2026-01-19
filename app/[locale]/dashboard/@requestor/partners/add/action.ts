"use server";

import type { PartnerFormSchema } from "./hooks/usePartnerForm";

import { prisma } from "@/prisma/client";
import { getSessionServer } from "@/lib/auth/server";

export async function submitNewPartner(input: PartnerFormSchema & { slug: string }) {
    const session = await getSessionServer();

    if (!session || !session.user) {
        throw new Error("Unauthorized");
    }

    try {
        const partner = await prisma.partner.create({
            data: {
                slug: input.slug,
                name: input.name,
                address: input.address,
                country: input.country,
                category: input.category,
                about: input.about,
                cpName: input.cpName,
                cpPosition: input.cpPosition,
                cpEmail: input.cpEmail,
                cpPhoneNumber: input.cpPhoneNumber,
                website: input.website || null,
                requestorId: session.user.id,
            },
            select: {
                id: true,
                slug: true,
                name: true,
            },
        });

        return partner;
    } catch (error) {
        console.error("Error creating partner:", error);
        throw error;
    }
}
