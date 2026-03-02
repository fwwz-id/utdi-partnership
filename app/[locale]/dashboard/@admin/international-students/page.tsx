"use client";

import { useTranslations } from "next-intl";

import { PageDescription } from "../../components/common/page-description";
import { InternationalStudentsList } from "../../components/international-students/international-students-list";
import { InternationalStudentsSkeleton } from "../../components/international-students/international-students-skeleton";
import { InternationalStudentsEmptyState } from "../../components/international-students/international-students-empty-state";
import { InternationalStudentsPagination } from "../../components/international-students/international-students-pagination";
import { useInternationalStudentList } from "./hooks/useInternationalStudentList";

export default function AdminInternationalStudentsDashboard() {
  const t = useTranslations("dashboard.internationalStudents");

  const {
    students,
    pagination,
    isPending,
    searchQuery,
    program,
    status,
    handleSearchChange,
    handleProgramChange,
    handleStatusChange,
    handlePageChange,
  } = useInternationalStudentList();

  const hasStudents = pagination.total > 0;
  const showEmptyState = !isPending && !hasStudents;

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
            disabled={!hasStudents && !searchQuery}
            placeholder={t("search.placeholder")}
          />
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <InternationalStudentsList.ProgramFilter
            value={program || "all"}
            onChange={handleProgramChange}
            disabled={!hasStudents && !program}
          />
          <InternationalStudentsList.StatusFilter
            value={status || "all"}
            onChange={handleStatusChange}
            disabled={!hasStudents && !status}
          />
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

