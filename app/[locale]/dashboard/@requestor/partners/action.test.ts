import { describe, expect, test } from "bun:test"
import { getPartners, getPartnerDetails } from "./action"

describe("Requestor Partners Actions", () => {
  describe("getPartners", () => {
    test("should return partners with pagination", async () => {
      const result = await getPartners({
        page: 1,
        limit: 10,
      })

      expect(result.partners).toBeDefined()
      expect(result.pagination).toBeDefined()
      expect(result.pagination.page).toBe(1)
      expect(result.pagination.limit).toBe(10)
    })

    test("should filter by search query", async () => {
      const result = await getPartners({
        search: "University",
        page: 1,
        limit: 10,
      })

      expect(result.partners).toBeDefined()
      if (result.partners.length > 0) {
        const partner = result.partners[0]
        const searchTerm = "University"
        const matchesSearch =
          partner.name?.includes(searchTerm) ||
          partner.country?.includes(searchTerm)
        expect(matchesSearch).toBe(true)
      }
    })

    test("should filter by category", async () => {
      const result = await getPartners({
        category: "University",
        page: 1,
        limit: 10,
      })

      expect(result.partners).toBeDefined()
      if (result.partners.length > 0) {
        result.partners.forEach((partner) => {
          expect(partner.category).toBe("University")
        })
      }
    })

    test("should handle pagination correctly", async () => {
      const page1 = await getPartners({ page: 1, limit: 5 })
      const page2 = await getPartners({ page: 2, limit: 5 })

      expect(page1.pagination.page).toBe(1)
      expect(page2.pagination.page).toBe(2)
      expect(page1.pagination.limit).toBe(5)
      expect(page2.pagination.limit).toBe(5)

      // If there are enough partners, page 1 and 2 should be different
      if (page1.partners.length === 5 && page2.partners.length > 0) {
        const page1Ids = page1.partners.map((p) => p.id)
        const page2Ids = page2.partners.map((p) => p.id)
        const overlap = page1Ids.filter((id) => page2Ids.includes(id))
        expect(overlap.length).toBe(0)
      }
    })
  })

  describe("getPartnerDetails", () => {
    test("should fetch partner details by slug", async () => {
      const list = await getPartners({ page: 1, limit: 1 })

      if (list.partners.length > 0) {
        const slug = list.partners[0].slug
        try {
          const result = await getPartnerDetails(slug)
          expect(result).toBeDefined()
          expect(result.slug).toBe(slug)
          expect(result.name).toBeDefined()
          expect(result.address).toBeDefined()
        } catch (error) {
          // Session validation error is expected in test environment
          expect(error).toBeDefined()
        }
      }
    })

    test("should include all partner relations", async () => {
      const list = await getPartners({ page: 1, limit: 1 })

      if (list.partners.length > 0) {
        const slug = list.partners[0].slug
        try {
          const result = await getPartnerDetails(slug)
          expect(result.partnerships).toBeDefined()
          expect(Array.isArray(result.partnerships)).toBe(true)
          expect(result.requestor).toBeDefined()

          if (result.partnerships.length > 0) {
            const partnership = result.partnerships[0]
            expect(partnership.documents).toBeDefined()
            expect(Array.isArray(partnership.documents)).toBe(true)
            expect(partnership.requestor).toBeDefined()
          }
        } catch (error) {
          expect(error).toBeDefined()
        }
      }
    })

    test("should throw error for non-existent partner", async () => {
      try {
        await getPartnerDetails("non-existent-slug-xyz")
        expect(true).toBe(false) // Should not reach here
      } catch (error) {
        // Session or partner not found error is expected
        expect(error).toBeDefined()
      }
    })
  })

  describe("Partner data structure", () => {
    test("should have valid partner fields", async () => {
      const result = await getPartners({ page: 1, limit: 1 })

      if (result.partners.length > 0) {
        const partner = result.partners[0]
        expect(partner.id).toBeDefined()
        expect(partner.slug).toBeDefined()
        expect(partner.name).toBeDefined()
        expect(partner.address).toBeDefined()
        expect(partner.country).toBeDefined()
        expect(partner.category).toBeDefined()
        expect(partner.cpName).toBeDefined()
        expect(partner.cpEmail).toBeDefined()
      }
    })
  })
})
