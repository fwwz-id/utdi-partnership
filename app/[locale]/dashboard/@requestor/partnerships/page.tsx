"use client";

import { PlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useSession } from "@/lib/auth/client";

import { PageDescription } from "../../components/common/page-description";
import {
  SearchPartnerships,
  FilterByDocumentStatus,
  SortPartnerships,
} from "../../components/partnerships/list/search-filters";
import { PartnershipList } from "../../components/partnerships/list/partnership-list";
import { PartnershipListSkeleton } from "../../components/partnerships/list/partnership-skeleton";
import { PartnershipEmptyState } from "../../components/partnerships/list/partnership-empty-state";
import { PartnershipPagination } from "../../components/partnerships/list/partnership-pagination";
import { Button } from "@/components/ui/button";
import { usePartnershipList } from "./hooks/usePartnershipList";
import { FilterOnlyMine } from "../../components/partners/filter-only-mine";

export default function RequestorPartnershipDashboard() {
  const t = useTranslations("dashboard.partnership");
  const { data: session } = useSession();

  const {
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
  } = usePartnershipList(session?.user?.id);

  const hasPartnerships = pagination.total > 0;
  const showEmptyState = !isPending && !hasPartnerships;

  return (
    <PageDescription
      title={t("requestor.title")}
      description={t("requestor.description")}
    >
      <div className="flex flex-col xl:flex-row gap-4">
        <SearchPartnerships
          value={searchQuery}
          onChange={handleSearchChange}
          disabled={!hasPartnerships && !searchQuery}
        />
        <div className="flex items-center gap-x-2 flex-wrap">
          <Button asChild>
            <Link href="/dashboard/partnerships/add">
              <PlusIcon />
              {t("common.add_partnership")}
            </Link>
          </Button>
        </div>
      </div>

      <div className="flex flex-col xl:flex-row gap-2">
        <FilterByDocumentStatus
          value={documentStatus}
          onChange={handleStatusChange}
          disabled={!hasPartnerships && !documentStatus}
        />
        <SortPartnerships
          value={sortBy}
          onChange={handleSortChange}
          disabled={!hasPartnerships}
        />
      </div>

      <FilterOnlyMine
        checked={onlyMine}
        onChange={handleMineToggle}
        disabled={!hasPartnerships && !onlyMine}
        label={t("filter.only_mine")}
      />

      <div className="space-y-6">
        {isPending && <PartnershipListSkeleton />}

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
              onPageChange={handlePageChange}
              hasNext={pagination.hasNext}
              hasPrev={pagination.hasPrev}
            />
          </>
        )}
      </div>
    </PageDescription>
  );
}
