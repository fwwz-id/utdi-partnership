#!/usr/bin/env bun

import { Command } from "@commander-js/extra-typings"

import { prisma } from "@/prisma/client"
import { UserRole } from "@/prisma/generated/enums"

const UTDI_EMAIL_PATTERN = /^[a-zA-Z0-9._%+-]+@(students\.)?utdi\.ac\.id$/i

type AdminCliOptions = {
  email: string
  name: string
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

async function upsertAdminUser({ email, name }: AdminCliOptions) {
  const normalizedEmail = normalizeEmail(email)

  if (!UTDI_EMAIL_PATTERN.test(normalizedEmail)) {
    throw new Error(
      "Invalid email domain. Use someone@utdi.ac.id or someone@students.utdi.ac.id.",
    )
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  })

  if (existingUser) {
    const user = await prisma.user.update({
      where: { id: existingUser.id },
      data: {
        name,
        role: UserRole.Admin,
        emailVerified: true,
      },
    })

    return { user, created: false }
  }

  const user = await prisma.user.create({
    data: {
      email: normalizedEmail,
      name,
      role: UserRole.Admin,
      emailVerified: true,
    },
  })

  return { user, created: true }
}

async function main() {
  const program = new Command()
    .name("create-admin")
    .description("Create or promote a UTDI admin user for the platform")
    .requiredOption("--email <email>", "admin email address (must use @utdi.ac.id or @students.utdi.ac.id)")
    .requiredOption("--name <name>", "admin display name")
    .parse(Bun.argv)

  const options = program.opts() as AdminCliOptions

  const result = await upsertAdminUser({
    email: options.email,
    name: options.name,
  })

  const action = result.created ? "created" : "updated"
  console.log(`Admin user ${action}: ${result.user.email} (${result.user.name})`)
  console.log(`Role: ${result.user.role}`)
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
