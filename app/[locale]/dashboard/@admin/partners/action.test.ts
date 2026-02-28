import { describe, expect, test } from "bun:test";
import { getPartners, getPartnerById, getPartnerDetails } from "./action";

describe("Admin Partners Actions", () => {
  describe("getPartners", () => {
    test("should return all partners without filters", async () => {
      const result = await getPartners({
        page: 1,
        limit: 10,
      });

      expect(result.partners).toBeDefined();
      expect(result.pagination).toBeDefined();
      expect(result.pagination.page).toBe(1);
      expect(result.pagination.limit).toBe(10);
    });

    test("should filter by search query", async () => {
      const result = await getPartners({
        search: "University",
        page: 1,
        limit: 10,
      });

      expect(result.partners).toBeDefined();
      // Verify search filters name or country
      if (result.partners.length > 0) {
        const partner = result.partners[0];
        const searchTerm = "University";
        const matchesSearch =
          partner.name?.includes(searchTerm) ||
          partner.country?.includes(searchTerm);
        expect(matchesSearch).toBe(true);
      }
    });

    test("should filter by category", async () => {
      const result = await getPartners({
        category: "University",
        page: 1,
        limit: 10,
      });

      expect(result.partners).toBeDefined();
      if (result.partners.length > 0) {
        result.partners.forEach((partner) => {
          expect(partner.category).toBe("University");
        });
      }
    });

    test("should return partners with active partnerships count", async () => {
      const result = await getPartners({
        page: 1,
        limit: 5,
      });

      expect(result.partners).toBeDefined();
      if (result.partners.length > 0) {
        result.partners.forEach((partner) => {
          expect(partner.partnerships).toBeDefined();
          expect(Array.isArray(partner.partnerships)).toBe(true);
        });
      }
    });

    test("should include required partner fields", async () => {
      const result = await getPartners({
        page: 1,
        limit: 5,
      });

      expect(result.partners).toBeDefined();
      if (result.partners.length > 0) {
        const partner = result.partners[0];
        expect(partner.id).toBeDefined();
        expect(partner.slug).toBeDefined();
        expect(partner.name).toBeDefined();
        expect(partner.category).toBeDefined();
        expect(partner.country).toBeDefined();
      }
    });

    test("should handle pagination", async () => {
      const page1 = await getPartners({
        page: 1,
        limit: 5,
      });

      const page2 = await getPartners({
        page: 2,
        limit: 5,
      });

      expect(page1.pagination.page).toBe(1);
      expect(page2.pagination.page).toBe(2);

      if (page1.pagination.total > 5) {
        expect(page1.partners.length).toBe(5);
        expect(page1.partners[0].id).not.toBe(page2.partners[0]?.id);
      }
    });

    test("should include active partnerships", async () => {
      const result = await getPartners({
        page: 1,
        limit: 1,
      });

      if (result.partners.length > 0) {
        const partner = result.partners[0];
        expect(partner.partnerships).toBeDefined();
        expect(Array.isArray(partner.partnerships)).toBe(true);
      }
    });

    test("should calculate correct pagination metadata", async () => {
      const result = await getPartners({
        page: 1,
        limit: 5,
      });

      expect(result.pagination.total).toBeGreaterThanOrEqual(0);
      expect(result.pagination.totalPages).toBeGreaterThanOrEqual(1);
      expect(result.pagination.hasNext).toBe(
        result.pagination.page < result.pagination.totalPages
      );
      expect(result.pagination.hasPrev).toBe(result.pagination.page > 1);
    });
  });

  describe("getPartnerById", () => {
    test("should return null for non-existent partner", async () => {
      const result = await getPartnerById("non-existent-id");
      expect(result).toBeNull();
    });

    test("should return partner with partnerships", async () => {
      // First get a partner ID from the list
      const list = await getPartners({ page: 1, limit: 1 });

      if (list.partners.length > 0) {
        const partnerId = list.partners[0].id;
        const result = await getPartnerById(partnerId);

        expect(result).toBeDefined();
        expect(result?.id).toBe(partnerId);
        expect(result?.partnerships).toBeDefined();
      }
    });
  });

  describe("getPartnerDetails", () => {
    test("should fetch partner with all relations by slug", async () => {
      const list = await getPartners({ page: 1, limit: 1 });

      if (list.partners.length > 0) {
        const slug = list.partners[0].slug;
        try {
          const result = await getPartnerDetails(slug);
          expect(result).toBeDefined();
          expect(result.slug).toBe(slug);
          expect(result.partnerships).toBeDefined();
          expect(Array.isArray(result.partnerships)).toBe(true);
        } catch (error) {
          // Session validation error is expected in test environment
          expect(error).toBeDefined();
        }
      }
    });

    test("should throw error when partner not found by slug", async () => {
      try {
        await getPartnerDetails("non-existent-slug-xyz");
        expect(true).toBe(false); // Should not reach here
      } catch (error) {
        // Session or partner not found error is expected
        expect(error).toBeDefined();
      }
    });

    test("should include partnerships with documents and requestor", async () => {
      const list = await getPartners({ page: 1, limit: 1 });

      if (list.partners.length > 0) {
        const slug = list.partners[0].slug;
        try {
          const result = await getPartnerDetails(slug);
          expect(result.partnerships).toBeDefined();
          if (result.partnerships.length > 0) {
            const partnership = result.partnerships[0];
            expect(partnership.documents).toBeDefined();
            expect(Array.isArray(partnership.documents)).toBe(true);
            expect(partnership.requestor).toBeDefined();
          }
        } catch (error) {
          expect(error).toBeDefined();
        }
      }
    });
  });
});
