"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useDebounce } from "@uidotdev/usehooks";
import { fetchAnnouncements } from "../service";

type Announcement = {
  id: string;
  title: string;
  slug: string;
  category: string;
  published: boolean;
  coverImageKey: string | null;
  createdAt: Date;
  updatedAt: Date;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
};

export function useAnnouncementList() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
    hasNext: false,
    hasPrev: false,
  });

  const [searchQuery, setSearchQuery] = useState(
    searchParams.get("search") || ""
  );
  const debouncedSearch = useDebounce(searchQuery, 500);

  const category = searchParams.get("category") || null;
  const publishedParam = searchParams.get("published");
  const published =
    publishedParam === "true" ? true : publishedParam === "false" ? false : null;
  const sortBy = (searchParams.get("sortBy") as "newest" | "oldest") || "newest";
  const page = parseInt(searchParams.get("page") || "1", 10);

  const loadAnnouncements = useCallback(async () => {
    const data = await fetchAnnouncements({
      search: debouncedSearch,
      category: category || undefined,
      published: published ?? undefined,
      sortBy,
      page,
      limit: 10,
    });

    setAnnouncements(data.announcements || []);
    setPagination(
      data.pagination || {
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
        hasNext: false,
        hasPrev: false,
      }
    );
  }, [debouncedSearch, category, published, sortBy, page]);

  useEffect(() => {
    startTransition(() => {
      loadAnnouncements();
    });
  }, [loadAnnouncements]);

  const updateURL = useCallback(
    (updates: {
      search?: string;
      category?: string | null;
      published?: boolean | null;
      sortBy?: string;
      page?: number;
    }) => {
      const params = new URLSearchParams(searchParams.toString());

      if (updates.search !== undefined) {
        if (updates.search) params.set("search", updates.search);
        else params.delete("search");
      }
      if (updates.category !== undefined) {
        if (updates.category) params.set("category", updates.category);
        else params.delete("category");
      }
      if (updates.published !== undefined) {
        if (updates.published === true) params.set("published", "true");
        else if (updates.published === false) params.set("published", "false");
        else params.delete("published");
      }
      if (updates.sortBy !== undefined) {
        if (updates.sortBy && updates.sortBy !== "newest")
          params.set("sortBy", updates.sortBy);
        else params.delete("sortBy");
      }
      if (updates.page !== undefined) {
        if (updates.page > 1) params.set("page", updates.page.toString());
        else params.delete("page");
      }

      router.push(`?${params.toString()}`, { scroll: false });
    },
    [searchParams, router]
  );

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchQuery(value);
      updateURL({ search: value, page: 1 });
    },
    [updateURL]
  );

  const handleCategoryChange = useCallback(
    (value: string) => {
      const newCategory = value === "all" ? null : value;
      updateURL({ category: newCategory, page: 1 });
    },
    [updateURL]
  );

  const handlePublishedChange = useCallback(
    (value: string) => {
      const newPublished =
        value === "all" ? null : value === "published";
      updateURL({ published: newPublished, page: 1 });
    },
    [updateURL]
  );

  const handleSortChange = useCallback(
    (value: string) => {
      updateURL({ sortBy: value, page: 1 });
    },
    [updateURL]
  );

  const handlePageChange = useCallback(
    (newPage: number) => {
      updateURL({ page: newPage });
    },
    [updateURL]
  );

  return {
    announcements,
    pagination,
    isPending,
    searchQuery,
    category,
    published,
    sortBy,
    handleSearchChange,
    handleCategoryChange,
    handlePublishedChange,
    handleSortChange,
    handlePageChange,
  };
}
