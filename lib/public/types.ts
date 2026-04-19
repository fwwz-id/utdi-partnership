/** Client-safe DTOs for public portal (avoid importing prisma queries from client). */

export type PublicPartnerListRow = {
  id: string
  slug: string
  name: string
  category: string
  country: string
  mous: number
}

export type PublicMouListRow = {
  id: string
  slug: string
  mouNumber: string
  type: "MoU" | "MoA" | "IA" | "PKS"
  title: string
  partnerInstitution: string
  country: string
  validUntil: string
  status: "Active" | "Will Expire" | "Expired" | "Draft"
  partnerSlug: string
}
