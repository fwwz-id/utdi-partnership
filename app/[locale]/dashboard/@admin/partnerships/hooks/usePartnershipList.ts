"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useDebounce } from "@uidotdev/usehooks";
import {
  DocumentStatus,
  PartnershipStatus,
  DocumentType,
} from "@/prisma/generated/enums";
import { fetchPartnerships } from "../service";

type Partnership = {
  id: string;
  activityName: string;
  activityFormat: string | null;
  status: PartnershipStatus;
  startedAt: Date;
  endedAt: Date;
  partner: {
    id: string;
    name: string;
    country: string;
  };
  document: {
    id: string;
    type: DocumentType;
    status: DocumentStatus;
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

export function usePartnershipList() {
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

  const documentStatus = searchParams.get(
    "documentStatus"
  ) as DocumentStatus | null;
  const partnershipStatus = searchParams.get(
    "partnershipStatus"
  ) as PartnershipStatus | null;
  const sortBy =
    (searchParams.get("sort") as "newest" | "oldest" | "expiring") || "newest";
  const page = parseInt(searchParams.get("page") || "1", 10);

  const loadPartnerships = useCallback(async () => {
    const data = await fetchPartnerships({
      search: debouncedSearch,
      documentStatus: documentStatus || undefined,
      partnershipStatus: partnershipStatus || undefined,
      sortBy,
      page,
      limit: 10,
    });

    setPartnerships(data.partnerships || []);
    setPagination(data.pagination || pagination);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, documentStatus, partnershipStatus, sortBy, page]);

  useEffect(() => {
    startTransition(() => {
      loadPartnerships();
    });
  }, [loadPartnerships]);

  const updateURL = useCallback(
    (updates: {
      search?: string;
      documentStatus?: DocumentStatus | null;
      partnershipStatus?: PartnershipStatus | null;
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

      if (updates.documentStatus !== undefined) {
        if (updates.documentStatus) {
          params.set("documentStatus", updates.documentStatus);
        } else {
          params.delete("documentStatus");
        }
      }

      if (updates.partnershipStatus !== undefined) {
        if (updates.partnershipStatus) {
          params.set("partnershipStatus", updates.partnershipStatus);
        } else {
          params.delete("partnershipStatus");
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

  const handleDocumentStatusChange = useCallback(
    (value: string) => {
      const newStatus = value === "all" ? null : (value as DocumentStatus);
      updateURL({ documentStatus: newStatus, page: 1 });
    },
    [updateURL]
  );

  const handlePartnershipStatusChange = useCallback(
    (value: string) => {
      const newStatus = value === "all" ? null : (value as PartnershipStatus);
      updateURL({ partnershipStatus: newStatus, page: 1 });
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
    partnerships,
    pagination,
    isPending,
    searchQuery,
    documentStatus,
    partnershipStatus,
    sortBy,
    handleSearchChange,
    handleDocumentStatusChange,
    handlePartnershipStatusChange,
    handleSortChange,
    handlePageChange,
  };
}
