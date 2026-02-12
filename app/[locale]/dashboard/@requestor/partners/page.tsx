"use client";

import { PlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useSession } from "@/lib/auth/client";

import { PageDescription } from "../../components/common/page-description";
import {
  FilterPartnersByCategory,
  SearchPartners,
} from "../../components/partners/search-filters";
import { FilterOnlyMine } from "../../components/partners/filter-only-mine";
import { PartnerList } from "../../components/partners/partner-list";
import { PartnerListSkeleton } from "../../components/partners/partner-skeleton";
import { PartnerEmptyState } from "../../components/partners/partner-empty-state";
import { PartnerPagination } from "../../components/partners/partner-pagination";
import { Button } from "@/components/ui/button";
import { usePartnerList } from "./hooks/usePartnerList";

export default function PartnerOverviewDashboard() {
  const t = useTranslations("dashboard.partner");
  const { data: session } = useSession();

  const {
    partners,
    pagination,
    isPending,
    searchQuery,
    category,
    onlyMine,
    handleSearchChange,
    handleCategoryChange,
    handleMineToggle,
    handlePageChange,
  } = usePartnerList(session?.user?.id);

  const hasPartners = pagination.total > 0;
  const showEmptyState = !isPending && !hasPartners;

  return (
    <PageDescription
      title={t("requestor.title")}
      description={t("requestor.description")}
    >
      <div className="flex flex-col xl:flex-row gap-4">
        <SearchPartners
          value={searchQuery}
          onChange={handleSearchChange}
          disabled={!hasPartners && !searchQuery}
        />
        <div className="flex items-center gap-x-2">
          <FilterPartnersByCategory
            value={category || "all"}
            onChange={handleCategoryChange}
            disabled={!hasPartners && !category}
          />
          <Button asChild>
            <Link href="/dashboard/partners/add">
              <PlusIcon />
              {t("common.add_partner")}
            </Link>
          </Button>
        </div>
      </div>

      <div>
        <FilterOnlyMine
          checked={onlyMine}
          onChange={handleMineToggle}
          disabled={!hasPartners && !onlyMine}
          label={t("filter.only_mine")}
        />
      </div>

      <div className="space-y-6">
        {isPending && <PartnerListSkeleton />}

        {showEmptyState && (
          <PartnerEmptyState
            title={t("empty.title")}
            description={t("empty.description")}
          />
        )}

        {!isPending && hasPartners && (
          <>
            <PartnerList partners={partners} />
            <PartnerPagination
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
