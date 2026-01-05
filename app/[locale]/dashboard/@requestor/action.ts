"use server";

import { prisma } from "@/prisma/client";
import { getSessionServer } from "@/lib/auth/server";

/**
 * Get submissions for the current user (requestor).
 * 
 * @returns 
 */
export async function getRequestorSubmissions() {
    const session = await getSessionServer();

    if (!session) {
        return null
    }

    const submissions = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: {
            partnerships: {
                take: 10,
                orderBy: {
                    createdAt: 'desc'
                },
                include: {
                    partner: {
                        select: {
                            name: true
                        }
                    }
                }
            }
        }
    });

    return submissions
}