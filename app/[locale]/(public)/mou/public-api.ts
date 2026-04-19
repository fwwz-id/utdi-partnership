"use client"

import type { PublicMouListRow } from "@/lib/public/types"

export type PublicMouPayload = {
  mous: PublicMouListRow[]
  stats: {
    activeMous: number
    partnerCountries: number
    partnerInstitutions: number
  }
  countries: string[]
}

export async function fetchPublicMou(params: {
  search?: string
  type?: string
  country?: string
}): Promise<PublicMouPayload> {
  const sp = new URLSearchParams()
  if (params.search) sp.set("search", params.search)
  if (params.type) sp.set("type", params.type)
  if (params.country) sp.set("country", params.country)

  const res = await fetch(`/api/public/mou?${sp.toString()}`)
  if (!res.ok) throw new Error("Failed to load MoU directory")
  return res.json()
}
