import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { prismaAdapter } from "better-auth/adapters/prisma";

import { prisma } from "../../prisma/client";
import env from "../env";

export const auth = betterAuth({
    database: prismaAdapter(prisma, {
        provider: "mysql"
    }),

    advanced: {
        cookiePrefix: 'oia-utdi-platform',
        database: {
            generateId: false
        }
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
            scope: [
                'https://www.googleapis.com/auth/drive.readonly',
                'https://www.googleapis.com/auth/drive.file'
            ],
            accessType: 'offline',
            prompt: 'consent'
        }
    },

    plugins: [nextCookies()]
});

export type Auth = typeof auth;
export type Session = typeof auth.$Infer.Session;

import { headers } from "next/headers";
import { UserRole } from "@/prisma/generated/enums";

export async function getSessionServer() {
    const session = await auth.api.getSession({
        headers: await headers()
    })

    return session;
}