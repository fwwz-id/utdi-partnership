import { describe, expect, test } from "bun:test";
import {
  getPublishedAnnouncements,
  getAnnouncementBySlugPublic,
  getLatestAnnouncements,
} from "./announcements";

describe("Public announcements actions", () => {
  describe("getPublishedAnnouncements", () => {
    test("returns announcements and pagination shape", async () => {
      const result = await getPublishedAnnouncements({
        page: 1,
        limit: 10,
      });

      expect(result).toBeDefined();
      expect(result.announcements).toBeDefined();
      expect(Array.isArray(result.announcements)).toBe(true);
      expect(result.pagination).toBeDefined();
      expect(result.pagination.page).toBe(1);
      expect(result.pagination.limit).toBe(10);
      expect(typeof result.pagination.total).toBe("number");
      expect(typeof result.pagination.totalPages).toBe("number");
      expect(typeof result.pagination.hasNext).toBe("boolean");
      expect(typeof result.pagination.hasPrev).toBe("boolean");
    });

    test("each announcement has required fields when present", async () => {
      const result = await getPublishedAnnouncements({ page: 1, limit: 5 });

      for (const a of result.announcements) {
        expect(a.id).toBeDefined();
        expect(a.title).toBeDefined();
        expect(a.slug).toBeDefined();
        expect(a.category).toBeDefined();
        expect(a.coverImageKey === null || typeof a.coverImageKey === "string").toBe(true);
        expect(a.createdAt).toBeDefined();
      }
    });

    test("filters by category when provided", async () => {
      const result = await getPublishedAnnouncements({
        category: "announcements",
        page: 1,
        limit: 10,
      });

      expect(result.announcements).toBeDefined();
      for (const a of result.announcements) {
        expect(a.category).toBe("announcements");
      }
    });
  });

  describe("getLatestAnnouncements", () => {
    test("returns at most limit items", async () => {
      const result = await getLatestAnnouncements(3);
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeLessThanOrEqual(3);
    });

    test("each item has required fields when present", async () => {
      const result = await getLatestAnnouncements(2);
      for (const a of result) {
        expect(a.id).toBeDefined();
        expect(a.title).toBeDefined();
        expect(a.slug).toBeDefined();
        expect(a.category).toBeDefined();
      }
    });
  });

  describe("getAnnouncementBySlugPublic", () => {
    test("returns null for non-existent slug", async () => {
      const result = await getAnnouncementBySlugPublic("non-existent-slug-xyz");
      expect(result).toBeNull();
    });

    test("returns announcement with content when slug exists and published", async () => {
      const list = await getPublishedAnnouncements({ page: 1, limit: 1 });
      if (list.announcements.length === 0) return;

      const slug = list.announcements[0].slug;
      const result = await getAnnouncementBySlugPublic(slug);

      expect(result).not.toBeNull();
      if (!result) return;
      expect(result.slug).toBe(slug);
      expect(result.title).toBeDefined();
      expect(result.published).toBe(true);
      expect(result).toHaveProperty("content");
    });
  });
});
