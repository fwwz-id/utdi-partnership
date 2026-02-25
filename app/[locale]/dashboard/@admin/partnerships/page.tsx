"use client";

import { useTranslations } from "next-intl";
import { PlusIcon } from "lucide-react";

import { PageDescription } from "../../components/common/page-description";
import {
  SearchPartnerships,
  FilterByDocumentStatus,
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

export default function AdminPartnershipDashboard() {
  const t = useTranslations("dashboard.partnership");

  const {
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
  } = usePartnershipList();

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
          disabled={!hasPartnerships && !searchQuery}
        />
      </div>

      <div className="flex flex-col xl:flex-row gap-2">
        <FilterByDocumentStatus
          value={documentStatus}
          onChange={handleDocumentStatusChange}
          disabled={!hasPartnerships && !documentStatus}
        />
        <FilterByPartnershipStatus
          value={partnershipStatus}
          onChange={handlePartnershipStatusChange}
          disabled={!hasPartnerships && !partnershipStatus}
        />
        <SortPartnerships
          value={sortBy}
          onChange={handleSortChange}
          disabled={!hasPartnerships}
        />
        <Button asChild>
          <Link href="/dashboard/partnerships/add">
            <PlusIcon />
            {t("add.admin.title")}
          </Link>
        </Button>
      </div>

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
