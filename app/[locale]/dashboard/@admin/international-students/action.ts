"use server"

import { prisma } from "@/prisma/client"
import { StudentStatus, VisaStatus } from "@/prisma/generated/enums"
import { getSessionServer } from "@/lib/auth/server"
import { createActivityLog, extractClientIp } from "@/lib/logs/write"
import { headers } from "next/headers"

export type InternationalStudentsFilterInput = {
  page?: number
  limit?: number
  search?: string
  program?: string
  nationality?: string
  status?: keyof typeof StudentStatus | "Active" | "Inactive"
}

export async function getInternationalStudents(input: InternationalStudentsFilterInput) {
  const page = input.page && input.page > 0 ? input.page : 1
  const limit = input.limit && input.limit > 0 ? input.limit : 10
  const skip = (page - 1) * limit

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const where: any = {}

  if (input.search) {
    const search = input.search
    where.OR = [
      { name: { contains: search } },
      { studentId: { contains: search } },
      { nationality: { contains: search } },
    ]
  }

  if (input.program) {
    where.program = input.program
  }

  if (input.nationality && input.nationality !== "all") {
    where.nationality = input.nationality
  }

  if (input.status) {
    where.status = input.status as StudentStatus
  }

  const [students, total] = await Promise.all([
    prisma.student.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.student.count({ where }),
  ])

  const totalPages = Math.max(1, Math.ceil(total / limit))

  return {
    students,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  }
}

export async function getInternationalStudentById(id: string) {
  const student = await prisma.student.findUnique({
    where: { id },
    include: {
      partnership: true,
      documents: {
        where: {
          deletedAt: null,
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  })

  return student
}

type CreateInternationalStudentInput = {
  name: string
  studentId: string
  nationality: string
  program: string
  status: keyof typeof StudentStatus | "Active" | "Inactive"
  visaStatus: keyof typeof VisaStatus | "Approved" | "UnderReview" | "Empty"
}

export async function createInternationalStudent(input: CreateInternationalStudentInput) {
  const session = await getSessionServer()

  if (!session || !session.user) {
    throw new Error("Unauthorized")
  }

  if (session.user.role !== "Admin" && session.user.role !== "Moderator") {
    throw new Error("Unauthorized to create international students")
  }

  const student = await prisma.student.create({
    data: {
      name: input.name,
      studentId: input.studentId,
      nationality: input.nationality,
      program: input.program,
      status: input.status as StudentStatus,
      visaStatus: input.visaStatus as VisaStatus,
    },
  })

  await createActivityLog({
    userId: session.user.id,
    action: "Create International Student",
    endpoint: "/dashboard/international-students/add",
    severity: "Success",
    ipAddress: extractClientIp(await headers()),
  })

  return student
}

type UpdateInternationalStudentStatusInput = {
  status?: keyof typeof StudentStatus | "Active" | "Inactive"
  visaStatus?: keyof typeof VisaStatus | "Approved" | "UnderReview" | "Empty"
}

export async function updateInternationalStudentStatus(
  id: string,
  input: UpdateInternationalStudentStatusInput,
) {
  const session = await getSessionServer()

  if (!session || !session.user) {
    throw new Error("Unauthorized")
  }

  if (session.user.role !== "Admin" && session.user.role !== "Moderator") {
    throw new Error("Unauthorized to update international students")
  }

  const existing = await prisma.student.findUnique({
    where: { id },
  })

  if (!existing) {
    return null
  }

  const updated = await prisma.student.update({
    where: { id },
    data: {
      status: input.status ? (input.status as StudentStatus) : existing.status,
      visaStatus: input.visaStatus
        ? (input.visaStatus as VisaStatus)
        : existing.visaStatus,
      updatedAt: new Date(),
    },
  })

  await createActivityLog({
    userId: session.user.id,
    action: "Update International Student",
    endpoint: `/dashboard/international-students/${id}/edit`,
    severity: "Success",
    ipAddress: extractClientIp(await headers()),
  })

  return updated
}

