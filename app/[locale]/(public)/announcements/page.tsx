import { getTranslations } from "next-intl/server";
import { getPublishedAnnouncements } from "@/actions/announcements";
import { AnnouncementsList } from "./components/announcements-list";

type SearchParams = { page?: string; category?: string };

export default async function AnnouncementsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page ?? "1", 10));
  const category = params.category || undefined;

  const { announcements, pagination } = await getPublishedAnnouncements({
    category,
    page,
    limit: 12,
  });

  const t = await getTranslations("announcements");
  const translations = {
    search_placeholder: t("search_placeholder"),
    categories: {
      all: t("categories.all"),
      exchange_programs: t("categories.exchange_programs"),
      scholarships: t("categories.scholarships"),
      partnerships: t("categories.partnerships"),
      announcements: t("categories.announcements"),
    },
    read_more: t("read_more"),
    no_announcements: t("no_announcements"),
  };

  return (
    <div className="flex flex-col min-h-screen bg-muted/30">
      <div className="bg-primary text-primary-foreground py-16 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(currentColor 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />
        <div className="container relative z-10 mx-auto max-w-7xl px-8">
          <h1 className="text-4xl font-bold mb-4">{t("title")}</h1>
          <p className="text-lg text-primary-foreground/80 max-w-2xl">
            {t("subtitle")}
          </p>
        </div>
      </div>

      <AnnouncementsList
        announcements={announcements}
        translations={translations}
        pagination={pagination}
        initialCategory={category}
      />
    </div>
  );
}
