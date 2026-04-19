import { NextResponse } from "next/server";
import { z } from "zod";

import { getSessionServer } from "@/lib/auth/server";
import { UserRole } from "@/prisma/generated/enums";
import { getInternationalStudentById, updateInternationalStudentStatus } from "@/app/[locale]/dashboard/@admin/international-students/action";

const INTERNAL = new Set<UserRole>([
  UserRole.Admin,
  UserRole.Moderator,
  UserRole.InternalViewer,
]);

const EDITORS = new Set<UserRole>([UserRole.Admin, UserRole.Moderator]);

const updateSchema = z.object({
  status: z.enum(["Active", "Inactive"]),
  visaStatus: z.enum(["Approved", "UnderReview", "Empty"]),
});

type Params = {
  params: Promise<{ id: string }>;
};

export async function GET(_: Request, { params }: Params) {
  const session = await getSessionServer();
  if (!session?.user || !INTERNAL.has(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const student = await getInternationalStudentById(id);

  if (!student) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ student });
}

export async function PATCH(request: Request, { params }: Params) {
  const session = await getSessionServer();
  if (!session?.user || !EDITORS.has(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = await request.json();
  const parsed = updateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const student = await updateInternationalStudentStatus(id, parsed.data);

  if (!student) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ student });
}
