import { NextRequest } from "next/server";
import { z } from "zod";
import {
  DocumentStatus,
  DocumentType,
  PartnershipEditRequestStatus,
  PartnershipStatus,
} from "@/prisma/generated/enums";
import { getPartnerships } from "@/app/[locale]/dashboard/@admin/partnerships/action";

const querySchema = z.object({
  search: z.string().optional(),
  documentStatus: z.enum(DocumentStatus).optional(),
  partnershipStatus: z.enum(PartnershipStatus).optional(),
  editRequestStatus: z.enum(PartnershipEditRequestStatus).optional(),
  onlyMine: z.coerce.boolean().default(false),
  requestorId: z.string().optional(),
  partnerCountry: z.string().optional(),
  faculty: z.string().optional(),
  documentType: z.enum(DocumentType).optional(),
  sortBy: z.enum(["newest", "oldest", "expiring"]).default("newest"),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
});

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;

  const params = querySchema.parse({
    search: searchParams.get("search") || undefined,
    documentStatus: searchParams.get("documentStatus") || undefined,
    partnershipStatus: searchParams.get("partnershipStatus") || undefined,
    editRequestStatus: searchParams.get("editRequestStatus") || undefined,
    onlyMine: searchParams.get("mine") || "false",
    requestorId: searchParams.get("requestorId") || undefined,
    partnerCountry: searchParams.get("partnerCountry") || undefined,
    faculty: searchParams.get("faculty") || undefined,
    documentType: searchParams.get("documentType") || undefined,
    sortBy:
      searchParams.get("sortBy") ||
      searchParams.get("sort") ||
      "newest",
    page: searchParams.get("page") || "1",
    limit: searchParams.get("limit") || "10",
  });

  const result = await getPartnerships(params);

  return Response.json(result);
}
