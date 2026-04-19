"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { useDebounce } from "@uidotdev/usehooks";
import { useRouter, useSearchParams } from "next/navigation";

import type { StudentStatus } from "@/prisma/generated/enums";
import { fetchInternationalStudents } from "../service";

type Student = {
  id: string;
  name: string;
  studentId: string;
  nationality: string;
  program: string;
  status: StudentStatus;
  visaStatus: string;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
};

export function useInternationalStudentList() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [students, setStudents] = useState<Student[]>([]);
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

  const program = searchParams.get("program");
  const nationality = searchParams.get("nationality");
  const status = searchParams.get("status") as StudentStatus | null;
  const page = parseInt(searchParams.get("page") || "1", 10);

  const loadStudents = useCallback(async () => {
    const data = await fetchInternationalStudents({
      search: debouncedSearch,
      program: program || undefined,
      nationality: nationality || undefined,
      status: status || undefined,
      page,
      limit: 10,
    });

    setStudents(data.students || []);
    setPagination(data.pagination || pagination);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, program, nationality, status, page]);

  useEffect(() => {
    startTransition(() => {
      loadStudents();
    });
  }, [loadStudents]);

  const updateURL = useCallback(
    (updates: {
      search?: string;
      program?: string | null;
      nationality?: string | null;
      status?: string | null;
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

      if (updates.program !== undefined) {
        if (updates.program) {
          params.set("program", updates.program);
        } else {
          params.delete("program");
        }
      }

      if (updates.nationality !== undefined) {
        if (updates.nationality) {
          params.set("nationality", updates.nationality);
        } else {
          params.delete("nationality");
        }
      }

      if (updates.status !== undefined) {
        if (updates.status) {
          params.set("status", updates.status);
        } else {
          params.delete("status");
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

  const handleProgramChange = useCallback(
    (value: string) => {
      const newProgram = value === "all" ? null : value;
      updateURL({ program: newProgram, page: 1 });
    },
    [updateURL]
  );

  const handleNationalityChange = useCallback(
    (value: string) => {
      const v = value === "all" ? null : value;
      updateURL({ nationality: v, page: 1 });
    },
    [updateURL]
  );

  const handleStatusChange = useCallback(
    (value: string) => {
      const newStatus = value === "all" ? null : value;
      updateURL({ status: newStatus, page: 1 });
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
    students,
    pagination,
    isPending,
    searchQuery,
    program,
    nationality,
    status,
    handleSearchChange,
    handleProgramChange,
    handleNationalityChange,
    handleStatusChange,
    handlePageChange,
  };
}

