"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useDebounce } from "@uidotdev/usehooks";
import { PartnerCategory, PartnerRequestStatus } from "@/prisma/generated/enums";
import { fetchPartners } from "../service";

type Partner = {
  id: string;
  slug: string;
  name: string;
  website: string | null;
  country: string;
  category: PartnerCategory;
  requestStatus: PartnerRequestStatus;
  featuredOrder: number | null;
  partnerships: { id: string }[];
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
};

export function usePartnerList() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [partners, setPartners] = useState<Partner[]>([]);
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

  const category = searchParams.get("category") as PartnerCategory | null;
  const sortBy = (searchParams.get("sort") as "newest" | "oldest") || "newest";
  const page = parseInt(searchParams.get("page") || "1", 10);

  const loadPartners = useCallback(async () => {
    const data = await fetchPartners({
      search: debouncedSearch,
      category: category || undefined,
      sortBy,
      page,
      limit: 10,
    });

    setPartners(data.partners || []);
    setPagination(data.pagination || pagination);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, category, sortBy, page]);

  useEffect(() => {
    startTransition(() => {
      loadPartners();
    });
  }, [loadPartners]);

  const updateURL = useCallback(
    (updates: {
      search?: string;
      category?: PartnerCategory | null;
      sort?: string;
      page?: number;
    }) => {
      const params = new URLSearchParams(searchParams.toString());

      if (updates.search !== undefined) {
        if (updates.search) {
          params.set("search", updates.search);
        } else {
          params.delete("search");
        }
      }

      if (updates.category !== undefined) {
        if (updates.category) {
          params.set("category", updates.category);
        } else {
          params.delete("category");
        }
      }

      if (updates.sort !== undefined) {
        if (updates.sort && updates.sort !== "newest") {
          params.set("sort", updates.sort);
        } else {
          params.delete("sort");
        }
      }

      if (updates.page !== undefined) {
        if (updates.page > 1) {
          params.set("page", updates.page.toString());
        } else {
          params.delete("page");
        }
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
      const newCategory = value === "all" ? null : (value as PartnerCategory);
      updateURL({ category: newCategory, page: 1 });
    },
    [updateURL]
  );

  const handleSortChange = useCallback(
    (value: string) => {
      updateURL({ sort: value, page: 1 });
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
    partners,
    pagination,
    isPending,
    searchQuery,
    category,
    sortBy,
    handleSearchChange,
    handleCategoryChange,
    handleSortChange,
    handlePageChange,
  };
}
