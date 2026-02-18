import { describe, expect, test } from "bun:test";
import { getPartners, getPartnerById } from "./action";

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
      // Verify search filters name, country, or address
      if (result.partners.length > 0) {
        const partner = result.partners[0];
        const searchTerm = "University";
        const matchesSearch =
          partner.name?.includes(searchTerm) ||
          partner.country?.includes(searchTerm) ||
          partner.address?.includes(searchTerm);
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

    test("should sort by newest first (default)", async () => {
      const result = await getPartners({
        sortBy: "newest",
        page: 1,
        limit: 5,
      });

      expect(result.partners).toBeDefined();
      if (result.partners.length > 1) {
        const first = new Date(result.partners[0].createdAt);
        const second = new Date(result.partners[1].createdAt);
        expect(first >= second).toBe(true);
      }
    });

    test("should sort by oldest first", async () => {
      const result = await getPartners({
        sortBy: "oldest",
        page: 1,
        limit: 5,
      });

      expect(result.partners).toBeDefined();
      if (result.partners.length > 1) {
        const first = new Date(result.partners[0].createdAt);
        const second = new Date(result.partners[1].createdAt);
        expect(first <= second).toBe(true);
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

    test("should include active partnerships count", async () => {
      const result = await getPartners({
        page: 1,
        limit: 1,
      });

      if (result.partners.length > 0) {
        const partner = result.partners[0];
        expect(partner.partnerships).toBeDefined();
        expect(partner._count).toBeDefined();
        expect(partner._count.partnerships).toBeGreaterThanOrEqual(0);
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
});
