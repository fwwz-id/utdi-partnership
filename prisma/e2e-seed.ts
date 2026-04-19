#!/usr/bin/env bun
/**
 * Creates fixed Better Auth credential users for Cypress e2e.
 * Run the app with `bun run dev:test` (loads `.env.test` with UTDI_E2E=1 or NODE_ENV=testing) so email sign-in works.
 *
 * Run: bun run e2e:seed (loads `.env.test` via Bun --env-file; script also calls loadTestEnv as fallback).
 */
import { loadTestEnv } from "@/lib/load-test-env"

loadTestEnv()

import { hashPassword } from "better-auth/crypto"

import { prisma } from "@/prisma/client"
import { UserRole } from "@/prisma/generated/enums"

/** Keep in sync with cypress.config.ts env.e2ePassword */
export const E2E_PASSWORD = "E2E_Test_Password_123!"

const E2E_USERS: { email: string; name: string; role: UserRole }[] = [
  { email: "e2e-admin@utdi.ac.id", name: "E2E Admin", role: UserRole.Admin },
  {
    email: "e2e-moderator@utdi.ac.id",
    name: "E2E Moderator",
    role: UserRole.Moderator,
  },
  {
    email: "e2e-requestor@students.utdi.ac.id",
    name: "E2E Requestor",
    role: UserRole.Requestor,
  },
  {
    email: "e2e-internal-viewer@utdi.ac.id",
    name: "E2E Internal Viewer",
    role: UserRole.InternalViewer,
  },
]

async function upsertCredentialUser(entry: (typeof E2E_USERS)[0], hash: string) {
  const email = entry.email.toLowerCase()
  let user = await prisma.user.findUnique({ where: { email } })

  if (!user) {
    user = await prisma.user.create({
      data: {
        email,
        name: entry.name,
        role: entry.role,
        emailVerified: true,
      },
    })
  } else {
    user = await prisma.user.update({
      where: { id: user.id },
      data: {
        name: entry.name,
        role: entry.role,
        emailVerified: true,
      },
    })
  }

  await prisma.account.deleteMany({
    where: { userId: user.id, providerId: "credential" },
  })

  await prisma.account.create({
    data: {
      userId: user.id,
      accountId: user.id,
      providerId: "credential",
      password: hash,
    },
  })

  console.log(`e2e user ready: ${email} (${entry.role})`)
}

async function main() {
  const hash = await hashPassword(E2E_PASSWORD)
  for (const u of E2E_USERS) {
    await upsertCredentialUser(u, hash)
  }
  console.log("e2e-seed done.")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
