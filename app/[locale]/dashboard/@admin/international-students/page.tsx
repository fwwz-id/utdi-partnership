"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { PlusIcon } from "lucide-react";
import { useSession } from "@/lib/auth/client";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { PageDescription } from "../../components/common/page-description";
import { InternationalStudentsList } from "../../components/international-students/international-students-list";
import { InternationalStudentsSkeleton } from "../../components/international-students/international-students-skeleton";
import { InternationalStudentsEmptyState } from "../../components/international-students/international-students-empty-state";
import { InternationalStudentsPagination } from "../../components/international-students/international-students-pagination";
import { useInternationalStudentList } from "./hooks/useInternationalStudentList";

export default function AdminInternationalStudentsDashboard() {
  const t = useTranslations("dashboard.internationalStudents");
  const { data: session } = useSession();

  const {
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
  } = useInternationalStudentList();

  const [nationalityOptions, setNationalityOptions] = useState<string[]>([]);

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch(
          "/api/admin/international-students/nationalities",
        );
        if (!res.ok) return;
        const data = (await res.json()) as { nationalities?: string[] };
        setNationalityOptions(data.nationalities ?? []);
      } catch {
        setNationalityOptions([]);
      }
    })();
  }, []);

  const hasStudents = pagination.total > 0;
  const showEmptyState = !isPending && !hasStudents;
  const canManage =
    session?.user.role === "Admin" || session?.user.role === "Moderator";

  return (
    <PageDescription
      title={t("title")}
      description={t("description")}
    >
      {/* Filters */}
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="flex-1">
          <InternationalStudentsList.Search
            value={searchQuery}
            onChange={handleSearchChange}
            disabled={isPending}
            placeholder={t("search.placeholder")}
          />
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <InternationalStudentsList.ProgramFilter
            value={program || "all"}
            onChange={handleProgramChange}
            disabled={isPending}
          />
          <InternationalStudentsList.NationalityFilter
            value={nationality || "all"}
            onChange={handleNationalityChange}
            disabled={isPending}
            options={nationalityOptions}
          />
          <InternationalStudentsList.StatusFilter
            value={status || "all"}
            onChange={handleStatusChange}
            disabled={isPending}
          />
          <Button
            asChild
            aria-hidden={!canManage}
            tabIndex={canManage ? 0 : -1}
            className={cn(!canManage && "pointer-events-none invisible")}
          >
              <Link href="/dashboard/international-students/add">
                <PlusIcon />
                {t("actions.add")}
              </Link>
          </Button>
        </div>
      </div>

      {/* Loading */}
      {isPending && <InternationalStudentsSkeleton />}

      {/* Empty */}
      {showEmptyState && (
        <InternationalStudentsEmptyState
          title={t("empty.title")}
          description={t("empty.description")}
        />
      )}

      {/* List */}
      {!isPending && hasStudents && (
        <>
          <InternationalStudentsList.Table students={students} />
          <InternationalStudentsPagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            hasNext={pagination.hasNext}
            hasPrev={pagination.hasPrev}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </PageDescription>
  );
}

