import { headers } from "next/headers";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { prismaAdapter } from "better-auth/adapters/prisma";

import { UserRole } from "@/prisma/generated/enums";

import { prisma } from "../../prisma/client";
import env from "../env";

/** Cypress needs this on the Next process (use `bun run dev:test` or set UTDI_E2E=1 / E2E_AUTH_ENABLED=true). */
const e2eEmailAuth =
    env.E2E_AUTH_ENABLED === "true" ||
    env.UTDI_E2E === "1" ||
    (env.NODE_ENV === "testing" && env.E2E_AUTH_ENABLED !== "false")

export const auth = betterAuth({
    baseURL: process.env.BETTER_AUTH_URL,
    secret: process.env.BETTER_AUTH_SECRET,

    database: prismaAdapter(prisma, {
        provider: "mysql"
    }),

    advanced: {
        cookiePrefix: 'oia-utdi-platform',
    },

    ...(e2eEmailAuth
        ? {
            trustedOrigins: [
                "http://localhost:3000",
                "http://127.0.0.1:3000",
            ],
        }
        : {}),

    emailAndPassword: e2eEmailAuth
        ? {
            enabled: true,
            disableSignUp: true,
            requireEmailVerification: false,
        }
        : {
            enabled: false,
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

export async function getSessionServer() {
    const session = await auth.api.getSession({
        headers: await headers()
    })

    return session;
}