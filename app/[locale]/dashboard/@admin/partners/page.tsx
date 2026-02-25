"use client";

import { useTranslations } from "next-intl";
import { PlusIcon } from "lucide-react";

import { PageDescription } from "../../components/common/page-description";
import {
  FilterPartnersByCategory,
  SearchPartners,
  SortPartners,
} from "../../components/partners/search-filters";
import { AdminPartnerList } from "../../components/partners/admin-partner-list";
import { PartnerListSkeleton } from "../../components/partners/partner-skeleton";
import { PartnerEmptyState } from "../../components/partners/partner-empty-state";
import { PartnerPagination } from "../../components/partners/partner-pagination";
import { usePartnerList } from "./hooks/usePartnerList";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";

export default function AdminPartnerDashboard() {
  const t = useTranslations("dashboard.partner");

  const {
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
  } = usePartnerList();

  const hasPartners = pagination.total > 0;
  const showEmptyState = !isPending && !hasPartners;

  return (
    <PageDescription
      title={t("admin.title")}
      description={t("admin.description")}
    >
      <div className="flex flex-col xl:flex-row gap-4">
        <SearchPartners
          value={searchQuery}
          onChange={handleSearchChange}
          disabled={!hasPartners && !searchQuery}
        />
      </div>

      <div className="flex flex-col xl:flex-row gap-2">
        <FilterPartnersByCategory
          value={category || "all"}
          onChange={handleCategoryChange}
          disabled={!hasPartners && !category}
        />
        <SortPartners
          value={sortBy}
          onChange={handleSortChange}
          disabled={!hasPartners}
        />
        <Button asChild>
          <Link href="/dashboard/partners/add">
            <PlusIcon />
            {t("add.admin.title")}
          </Link>
        </Button>
      </div>

      {isPending && <PartnerListSkeleton />}

      {showEmptyState && (
        <PartnerEmptyState
          title={t("empty.title")}
          description={t("empty.description")}
        />
      )}

      {!isPending && hasPartners && (
        <>
          <AdminPartnerList partners={partners} />
          <PartnerPagination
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
