"use server";

import { prisma } from "@/prisma/client";
import { Prisma } from "@/prisma/generated/client";
import { DocumentStatus } from "@/prisma/generated/enums";

export type GetPartnershipsParams = {
  search?: string;
  documentStatus?: DocumentStatus;
  onlyMine?: boolean;
  requestorId?: string;
  sortBy?: "newest" | "oldest" | "expiring";
  page?: number;
  limit?: number;
};

export async function getPartnerships(params: GetPartnershipsParams = {}) {
  const {
    search = "",
    documentStatus,
    onlyMine = false,
    requestorId,
    sortBy = "newest",
    page = 1,
    limit = 10,
  } = params;

  const skip = (page - 1) * limit;

  const where: Prisma.PartnershipWhereInput = {
    deletedAt: null,
  };

  // Search filter
  if (search) {
    where.OR = [
      { activityName: { contains: search } },
      { activityFormat: { contains: search } },
      { documents: { some: { description: { contains: search } } } },
      {
        documents: {
          some: { officialNumber: { contains: search } },
        },
      },
    ];
  }

  // Document status filter
  if (documentStatus) {
    where.documents = {
      some: {
        status: documentStatus,
      },
    };
  }

  // Only mine filter
  if (onlyMine && requestorId) {
    where.requestorId = requestorId;
  }

  // Sorting
  let orderBy: Prisma.PartnershipOrderByWithRelationInput = {
    createdAt: "desc",
  };

  if (sortBy === "oldest") {
    orderBy = { createdAt: "asc" };
  } else if (sortBy === "expiring") {
    orderBy = { endedAt: "asc" };
  }

  const [partnerships, total] = await Promise.all([
    prisma.partnership.findMany({
      where,
      skip,
      take: limit,
      select: {
        id: true,
        slug: true,
        activityName: true,
        endedAt: true,
        status: true,
        editRequestStatus: true,
        partner: {
          select: {
            id: true,
            name: true,
            country: true,
            category: true,
          },
        },
        documents: {
          select: {
            id: true,
            type: true,
            status: true,
            filename: true,
            createdAt: true,
            updatedAt: true,
          },
          orderBy: {
            createdAt: "asc",
          },
        },
        requestor: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy,
    }),
    prisma.partnership.count({ where }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return {
    partnerships,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  };
}

export async function getPartnershipById(slug: string) {
  const partnership = await prisma.partnership.findUnique({
    where: {
      slug,
    },
    select: {
      id: true,
      slug: true,
      activityName: true,
      activityLocation: true,
      activityFormat: true,
      activityOutput: true,
      startedAt: true,
      endedAt: true,
      status: true,
      editRequestStatus: true,
      deletedAt: true,
      partner: {
        select: {
          id: true,
          name: true,
          country: true,
          category: true,
          website: true,
          cpName: true,
          cpPosition: true,
          cpEmail: true,
          cpPhoneNumber: true,
        },
      },
      documents: {
        select: {
          id: true,
          type: true,
          status: true,
          filename: true,
          path: true,
          description: true,
          size: true,
          mimeType: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: {
          createdAt: "asc",
        },
      },
      requestor: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
      students: {
        select: {
          id: true,
          name: true,
          studentId: true,
          nationality: true,
          program: true,
          status: true,
        },
      },
    },
  });

  if (!partnership || partnership.deletedAt) {
    return null;
  }

  return partnership;
}

export async function getPartnershipDetails(slug: string) {
  const session = await import("@/lib/auth/server").then(m => m.getSessionServer());

  if (!session?.user || session.user.role !== "Requestor") {
    throw new Error("Unauthorized");
  }

  const partnership = await prisma.partnership.findUnique({
    where: { slug },
    include: {
      partner: true,
      documents: {
        orderBy: {
          createdAt: "asc",
        },
      },
      requestor: true,
      students: true,
    },
  });

  if (!partnership) {
    throw new Error("Partnership not found");
  }

  return partnership;
}

export async function getDocumentAnnotations(documentId: string) {
  const session = await import("@/lib/auth/server").then(m => m.getSessionServer());

  if (!session?.user || session.user.role !== "Requestor") {
    throw new Error("Unauthorized");
  }

  // Verify document exists and user is the requestor
  const document = await prisma.document.findUnique({
    where: { id: documentId },
    include: {
      partnership: {
        select: {
          requestorId: true,
        },
      },
    },
  });

  if (!document || !document.partnership || document.partnership.requestorId !== session.user.id) {
    throw new Error("Document not found or unauthorized");
  }

  const annotations = await prisma.documentAnnotation.findMany({
    where: { documentId },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
    orderBy: {
      createdAt: "asc",
    },
  });

  return annotations;
}

export async function getDocumentPresignedUrls(
  documentIds: string[],
): Promise<Record<string, string>> {
  const session = await import("@/lib/auth/server").then(m => m.getSessionServer());

  if (!session?.user || session.user.role !== "Requestor") {
    throw new Error("Unauthorized");
  }

  const { getPresignedUrl } = await import("@/actions/s3");

  const presignedUrls: Record<string, string> = {};

  for (const docId of documentIds) {
    try {
      const document = await prisma.document.findUnique({
        where: { id: docId },
        include: {
          partnership: {
            select: {
              requestorId: true,
            },
          },
        },
      });

      if (
        document &&
        document.path &&
        document.partnership &&
        document.partnership.requestorId === session.user.id
      ) {
        const url = await getPresignedUrl(document.path);
        presignedUrls[docId] = url;
      }
    } catch (error) {
      console.error(`Failed to generate presigned URL for document ${docId}:`, error);
      // Continue with other documents if one fails
    }
  }

  return presignedUrls;
}
