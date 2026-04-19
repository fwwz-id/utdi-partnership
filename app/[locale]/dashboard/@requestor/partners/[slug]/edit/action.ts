"use server";

import type { PartnerEditFormSchema } from "./hooks/usePartnerForm";
import { prisma } from "@/prisma/client";
import { getSessionServer } from "@/lib/auth/server";
import { createActivityLog, extractClientIp } from "@/lib/logs/write";
import { headers } from "next/headers";

export async function getPartnerById(slug: string) {
  const partner = await prisma.partner.findUnique({
    where: { slug },
    select: {
      id: true,
      slug: true,
      name: true,
      address: true,
      country: true,
      category: true,
      about: true,
      cpName: true,
      cpPosition: true,
      cpEmail: true,
      cpPhoneNumber: true,
      website: true,
      requestorId: true,
    },
  });

  return partner;
}

export async function updatePartner(
  slug: string,
  input: PartnerEditFormSchema
) {
  const session = await getSessionServer();
  if (!session || !session.user) {
    throw new Error("Unauthorized");
  }

  const partner = await prisma.partner.findUnique({
    where: { slug },
    select: { requestorId: true, id: true },
  });

  if (!partner) {
    throw new Error("Partner not found");
  }

  // Only allow owner or admin/moderator to edit
  const isOwner = partner.requestorId === session.user.id;
  const isAdmin = session.user.role === "Admin" || session.user.role === "Moderator";

  if (!isOwner && !isAdmin) {
    throw new Error("Unauthorized to edit this partner");
  }

  try {
    const updated = await prisma.partner.update({
      where: { id: partner.id },
      data: {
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
        requestStatus: "Pending",
        updatedAt: new Date(),
      },
      select: {
        id: true,
        slug: true,
        name: true,
      },
    });

    await createActivityLog({
      userId: session.user.id,
      action: "Update Partner",
      endpoint: `/dashboard/partners/${slug}/edit`,
      severity: "Success",
      ipAddress: extractClientIp(await headers()),
    })

    return updated;
  } catch (error) {
    console.error("Error updating partner:", error);
    throw error;
  }
}
