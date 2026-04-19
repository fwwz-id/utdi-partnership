"use client";

import { useTranslations } from "next-intl";
import { PlusIcon } from "lucide-react";
import { useSession } from "@/lib/auth/client";

import { PageDescription } from "../../components/common/page-description";
import {
  SearchPartnerships,
  FilterByDocumentStatus,
  FilterByDocumentType,
  FilterByFaculty,
  FilterByPartnerCountry,
  FilterByPartnershipStatus,
  SortPartnerships,
} from "../../components/partnerships/list/search-filters";
import { PartnershipList } from "../../components/partnerships/list/partnership-list";
import { PartnershipListSkeleton } from "../../components/partnerships/list/partnership-skeleton";
import { PartnershipEmptyState } from "../../components/partnerships/list/partnership-empty-state";
import { PartnershipPagination } from "../../components/partnerships/list/partnership-pagination";
import { usePartnershipList } from "./hooks/usePartnershipList";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { FilterOnlyMine } from "../../components/partners/filter-only-mine";

export default function AdminPartnershipDashboard() {
  const t = useTranslations("dashboard.partnership");
  const { data: session } = useSession();

  const {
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
  } = usePartnershipList(session?.user?.id);

  const hasPartnerships = pagination.total > 0;
  const showEmptyState = !isPending && !hasPartnerships;

  return (
    <PageDescription
      title={t("admin.title")}
      description={t("admin.description")}
    >
      <div className="flex flex-col xl:flex-row gap-4">
        <SearchPartnerships
          value={searchQuery}
          onChange={handleSearchChange}
          disabled={isPending}
        />
      </div>

      <div className="flex flex-col xl:flex-row gap-2 flex-wrap">
        <FilterByDocumentStatus
          value={documentStatus}
          onChange={handleDocumentStatusChange}
          disabled={isPending}
        />
        <FilterByDocumentType
          value={documentType}
          onChange={handleDocumentTypeChange}
          disabled={isPending}
        />
        <FilterByPartnershipStatus
          value={partnershipStatus}
          onChange={handlePartnershipStatusChange}
          disabled={isPending}
        />
        <FilterByPartnerCountry
          value={partnerCountry || "all"}
          onChange={handlePartnerCountryChange}
          disabled={isPending}
          options={countryOptions}
        />
        <FilterByFaculty
          value={faculty || "all"}
          onChange={handleFacultyChange}
          disabled={isPending}
          options={facultyOptions}
        />
        <SortPartnerships
          value={sortBy}
          onChange={handleSortChange}
          disabled={isPending}
        />
        <Button asChild>
          <Link href="/dashboard/partnerships/add">
            <PlusIcon />
            {t("add.admin.title")}
          </Link>
        </Button>
      </div>

      <FilterOnlyMine
        checked={onlyMine}
        onChange={handleMineToggle}
        disabled={isPending}
        label={t("filter.only_mine")}
      />

      {isPending && <PartnershipListSkeleton count={5} />}

      {showEmptyState && (
        <PartnershipEmptyState
          title={t("empty.title")}
          description={t("empty.description")}
        />
      )}

      {!isPending && hasPartnerships && (
        <>
          <PartnershipList partnerships={partnerships} />
          <PartnershipPagination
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
