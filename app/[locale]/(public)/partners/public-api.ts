"use client"

import type { PublicPartnerListRow } from "@/lib/public/types"

export type PublicPartnersPayload = {
  partners: PublicPartnerListRow[]
  stats: {
    totalPartners: number
    totalCountries: number
    totalMous: number
  }
  countries: string[]
}

export async function fetchPublicPartners(params: {
  search?: string
  category?: string
  country?: string
}): Promise<PublicPartnersPayload> {
  const sp = new URLSearchParams()
  if (params.search) sp.set("search", params.search)
  if (params.category) sp.set("category", params.category)
  if (params.country) sp.set("country", params.country)

  const res = await fetch(`/api/public/partners?${sp.toString()}`)
  if (!res.ok) throw new Error("Failed to load partners")
  return res.json()
}
