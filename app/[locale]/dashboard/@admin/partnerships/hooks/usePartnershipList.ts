"use client";

import {
  useCallback,
  useEffect,
  useState,
  useTransition,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useDebounce } from "@uidotdev/usehooks";
import {
  DocumentStatus,
  PartnershipStatus,
  DocumentType,
  PartnershipEditRequestStatus,
} from "@/prisma/generated/enums";
import { fetchPartnershipFilterOptions, fetchPartnerships } from "../service";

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

  const documentStatus = searchParams.get(
    "documentStatus"
  ) as DocumentStatus | null;
  const onlyMine = searchParams.get("mine") === "true";
  const editRequestStatus = searchParams.get(
    "editRequestStatus",
  ) as PartnershipEditRequestStatus | null;
  const partnershipStatus = searchParams.get(
    "partnershipStatus"
  ) as PartnershipStatus | null;
  const partnerCountry = searchParams.get("partnerCountry");
  const faculty = searchParams.get("faculty");
  const documentTypeRaw = searchParams.get("documentType");
  const documentType =
    documentTypeRaw &&
    Object.values(DocumentType).includes(documentTypeRaw as DocumentType)
      ? (documentTypeRaw as DocumentType)
      : null;
  const sortBy =
    (searchParams.get("sort") as "newest" | "oldest" | "expiring") || "newest";
  const page = parseInt(searchParams.get("page") || "1", 10);

  const loadPartnerships = useCallback(async () => {
    const data = await fetchPartnerships({
      search: debouncedSearch,
      documentStatus: documentStatus || undefined,
      partnershipStatus: partnershipStatus || undefined,
      editRequestStatus: editRequestStatus || undefined,
      onlyMine,
      requestorId: userId,
      partnerCountry: partnerCountry || undefined,
      faculty: faculty || undefined,
      documentType: documentType || undefined,
      sortBy,
      page,
      limit: 10,
    });

    setPartnerships(data.partnerships || []);
    setPagination(data.pagination || pagination);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    debouncedSearch,
    documentStatus,
    partnershipStatus,
    editRequestStatus,
    onlyMine,
    userId,
    partnerCountry,
    faculty,
    documentType,
    sortBy,
    page,
  ]);

  useEffect(() => {
    startTransition(() => {
      loadPartnerships();
    });
  }, [loadPartnerships]);

  const [countryOptions, setCountryOptions] = useState<string[]>([]);
  const [facultyOptions, setFacultyOptions] = useState<string[]>([]);

  useEffect(() => {
    void (async () => {
      try {
        const opts = await fetchPartnershipFilterOptions();
        setCountryOptions(opts.countries ?? []);
        setFacultyOptions(opts.faculties ?? []);
      } catch {
        setCountryOptions([]);
        setFacultyOptions([]);
      }
    })();
  }, []);

  const updateURL = useCallback(
    (updates: {
      search?: string;
      documentStatus?: DocumentStatus | null;
      partnershipStatus?: PartnershipStatus | null;
      editRequestStatus?: PartnershipEditRequestStatus | null;
      mine?: boolean;
      partnerCountry?: string | null;
      faculty?: string | null;
      documentType?: DocumentType | null;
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

      if (updates.editRequestStatus !== undefined) {
        if (updates.editRequestStatus) {
          params.set("editRequestStatus", updates.editRequestStatus);
        } else {
          params.delete("editRequestStatus");
        }
      }

      if (updates.mine !== undefined) {
        if (updates.mine) {
          params.set("mine", "true");
        } else {
          params.delete("mine");
        }
      }

      if (updates.partnerCountry !== undefined) {
        if (updates.partnerCountry) {
          params.set("partnerCountry", updates.partnerCountry);
        } else {
          params.delete("partnerCountry");
        }
      }

      if (updates.faculty !== undefined) {
        if (updates.faculty) {
          params.set("faculty", updates.faculty);
        } else {
          params.delete("faculty");
        }
      }

      if (updates.documentType !== undefined) {
        if (updates.documentType) {
          params.set("documentType", updates.documentType);
        } else {
          params.delete("documentType");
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

  const handlePartnerCountryChange = useCallback(
    (value: string) => {
      const v = value === "all" ? null : value;
      updateURL({ partnerCountry: v, page: 1 });
    },
    [updateURL]
  );

  const handleFacultyChange = useCallback(
    (value: string) => {
      const v = value === "all" ? null : value;
      updateURL({ faculty: v, page: 1 });
    },
    [updateURL]
  );

  const handleDocumentTypeChange = useCallback(
    (value: string) => {
      const v = value === "all" ? null : (value as DocumentType);
      updateURL({ documentType: v, page: 1 });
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

  const handleMineToggle = useCallback(
    (value: boolean) => {
      updateURL({ mine: value, page: 1 });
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
    onlyMine,
    partnerCountry,
    faculty,
    documentType,
    countryOptions,
    facultyOptions,
    sortBy,
    handleSearchChange,
    handleDocumentStatusChange,
    handlePartnershipStatusChange,
    handlePartnerCountryChange,
    handleFacultyChange,
    handleDocumentTypeChange,
    handleSortChange,
    handleMineToggle,
    handlePageChange,
  };
}
