import { NextRequest } from "next/server";
import { z } from "zod";
import { PartnerRequestStatus } from "@/prisma/generated/enums";
import { getSessionServer } from "@/lib/auth/server";
import { prisma } from "@/prisma/client";

const statusSchema = z.object({
  status: z.nativeEnum(PartnerRequestStatus),
});

export async function PATCH(
  request: NextRequest,
  props: { params: Promise<{ slug: string }> }
) {
  const params = await props.params;
  const { slug } = params;

  try {
    const session = await getSessionServer();
    if (!session || !session.user) {
      return Response.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Only allow admin/moderator to update status
    if (session.user.role !== "Admin" && session.user.role !== "Moderator") {
      return Response.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { status } = statusSchema.parse(body);

    const partner = await prisma.partner.findUnique({
      where: { slug },
    });

    if (!partner) {
      return Response.json(
        { error: "Partner not found" },
        { status: 404 }
      );
    }

    const updated = await prisma.partner.update({
      where: { slug },
      data: { requestStatus: status },
      select: {
        id: true,
        slug: true,
        name: true,
        requestStatus: true,
      },
    });

    return Response.json(updated);
  } catch (error) {
    console.error("Error updating partner status:", error);

    if (error instanceof z.ZodError) {
      return Response.json(
        { error: "Invalid request data", details: error.issues },
        { status: 400 }
      );
    }

    return Response.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
