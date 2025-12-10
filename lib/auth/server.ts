import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";

import { prisma } from "../prisma";
import env from "../env";

export const auth = betterAuth({
    database: prismaAdapter(prisma, {
        provider: "mysql"
    }),

    emailAndPassword: {
        enabled: process.env.NODE_ENV !== 'production'
    },

    user: {
        additionalFields: {
            role: {
                type: [UserRole.Admin, UserRole.Moderator, UserRole.InternalViewer, UserRole.Requestor],
                input: false
            }
        }
    },

    socialProviders: {
        google: {
            clientId: env.GOOGLE_CLIENT_ID,
            clientSecret: env.GOOGLE_CLIENT_SECRET,
            scope: ['https://www.googleapis.com/auth/drive.activity.readonly']
        }
    }
});

export type Session = typeof auth.$Infer.Session;

import { headers } from "next/headers";
import { UserRole } from "@/prisma/generated/enums";

export async function isAuthSSR() {
    const session = await auth.api.getSession({
        headers: await headers()
    })

    return session;
}