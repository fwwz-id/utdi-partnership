"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useDebounce } from "@uidotdev/usehooks";
import {
  DocumentStatus,
  PartnershipStatus,
  DocumentType,
  PartnershipEditRequestStatus,
} from "@/prisma/generated/enums";
import { fetchPartnerships } from "../service";

type Partnership = {
  id: string;
  slug: string;
  activityName: string;
  endedAt: Date;
  status: PartnershipStatus;
  editRequestStatus: PartnershipEditRequestStatus;
  partner: {
    id: string;
    name: string;
    country: string;
    category: string;
  };
  document: {
    id: string;
    type: DocumentType;
    status: DocumentStatus;
    filename: string;
  } | null;
  requestor: {
    id: string;
    name: string;
    email: string;
  };
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
};

export function usePartnershipList(userId?: string) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [partnerships, setPartnerships] = useState<Partnership[]>([]);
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

  const documentStatus =
    (searchParams.get("status") as DocumentStatus);
  const sortBy = (searchParams.get("sort") as "newest" | "oldest" | "expiring") || "newest";
  const onlyMine = searchParams.get("mine") === "true";
  const page = parseInt(searchParams.get("page") || "1", 10);

  const loadPartnerships = useCallback(async () => {
    const data = await fetchPartnerships({
      search: debouncedSearch,
      documentStatus: documentStatus,
      sortBy,
      onlyMine,
      requestorId: userId,
      page,
      limit: 10,
    });

    setPartnerships(data.partnerships || []);
    setPagination(data.pagination || pagination);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, documentStatus, sortBy, onlyMine, userId, page]);

  useEffect(() => {
    startTransition(() => {
      loadPartnerships();
    });
  }, [loadPartnerships]);

  const updateURL = useCallback(
    (updates: {
      search?: string;
      status?: DocumentStatus | null;
      sort?: string;
      mine?: boolean;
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

      if (updates.status !== undefined) {
        if (updates.status) {
          params.set("status", updates.status);
        } else {
          params.delete("status");
        }
      }

      if (updates.sort !== undefined) {
        if (updates.sort && updates.sort !== "newest") {
          params.set("sort", updates.sort);
        } else {
          params.delete("sort");
        }
      }

      if (updates.mine !== undefined) {
        if (updates.mine) {
          params.set("mine", "true");
        } else {
          params.delete("mine");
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

  const handleStatusChange = useCallback(
    (value: string) => {
      const newStatus = value === "all" ? null : (value as DocumentStatus);
      updateURL({ status: newStatus, page: 1 });
    },
    [updateURL]
  );

  const handleSortChange = useCallback(
    (value: string) => {
      updateURL({ sort: value, page: 1 });
    },
    [updateURL]
  );

  const handleMineToggle = useCallback(
    (value: boolean) => {
      updateURL({ mine: value, page: 1 });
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
    partnerships,
    pagination,
    isPending,
    searchQuery,
    documentStatus,
    sortBy,
    onlyMine,
    handleSearchChange,
    handleStatusChange,
    handleSortChange,
    handleMineToggle,
    handlePageChange,
  };
}
