"use client";

import { useTranslations } from "next-intl";
import { PlusIcon } from "lucide-react";

import { PageDescription } from "../../components/common/page-description";
import {
  SearchAnnouncements,
  FilterAnnouncementsByCategory,
  FilterAnnouncementsByPublished,
  SortAnnouncements,
} from "../../components/announcements/search-filters";
import { AdminAnnouncementList } from "../../components/announcements/admin-announcement-list";
import { AnnouncementListSkeleton } from "../../components/announcements/announcement-skeleton";
import { AnnouncementEmptyState } from "../../components/announcements/announcement-empty-state";
import { AnnouncementPagination } from "../../components/announcements/announcement-pagination";
import { useAnnouncementList } from "./hooks/useAnnouncementList";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";

export default function AdminAnnouncementsPage() {
  const t = useTranslations("dashboard.announcements");

  const {
    announcements,
    pagination,
    isPending,
    searchQuery,
    category,
    published,
    sortBy,
    handleSearchChange,
    handleCategoryChange,
    handlePublishedChange,
    handleSortChange,
    handlePageChange,
  } = useAnnouncementList();

  const hasAnnouncements = pagination.total > 0;
  const showEmptyState = !isPending && !hasAnnouncements;

  return (
    <PageDescription
      title={t("title")}
      description={t("description")}
    >
      <div className="flex flex-col xl:flex-row gap-4">
        <SearchAnnouncements
          value={searchQuery}
          onChange={handleSearchChange}
          disabled={!hasAnnouncements && !searchQuery}
          placeholder={t("search_placeholder")}
        />
      </div>

      <div className="flex flex-col xl:flex-row gap-2 flex-wrap">
        <FilterAnnouncementsByCategory
          value={category || "all"}
          onChange={handleCategoryChange}
          disabled={!hasAnnouncements && !category}
        />
        <FilterAnnouncementsByPublished
          value={published}
          onChange={handlePublishedChange}
          disabled={!hasAnnouncements}
        />
        <SortAnnouncements
          value={sortBy}
          onChange={handleSortChange}
          disabled={!hasAnnouncements}
        />
        <Button asChild>
          <Link href="/dashboard/announcements/add">
            <PlusIcon />
            {t("add")}
          </Link>
        </Button>
      </div>

      {isPending && <AnnouncementListSkeleton />}

      {showEmptyState && (
        <AnnouncementEmptyState
          title={t("empty_title")}
          description={t("empty_description")}
        />
      )}

      {!isPending && hasAnnouncements && (
        <>
          <AdminAnnouncementList announcements={announcements} />
          <AnnouncementPagination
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
