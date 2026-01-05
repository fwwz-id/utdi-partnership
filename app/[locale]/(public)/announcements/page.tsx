import { useTranslations } from "next-intl";
import { AnnouncementsList } from "./components/announcements-list";

export default function AnnouncementsPage() {
  const t = useTranslations("announcements");
  const announcements = t.raw("list") as Array<{
    id: number;
    title: string;
    date: string;
    category: string;
    description: string;
  }>;

  const translations = {
    search_placeholder: t("search_placeholder"),
    categories: {
      all: t("categories.all"),
      exchange_programs: t("categories.exchange_programs"),
      scholarships: t("categories.scholarships"),
      partnerships: t("categories.partnerships"),
      announcements: t("categories.announcements"),
    },
    showing: t.raw("showing") as string,
    read_more: t("read_more"),
    no_announcements: t("no_announcements"),
  };

  return (
    <div className="flex flex-col min-h-screen bg-muted/30">
      {/* Header Section */}
      <div className="bg-primary text-primary-foreground py-16 relative overflow-hidden">
        {/* Background Pattern */}
        <div 
            className="absolute inset-0 opacity-10 pointer-events-none " 
            style={{ 
                backgroundImage: 'radial-gradient(currentColor 1px, transparent 1px)', 
                backgroundSize: '24px 24px'
            }}
        />
        
        <div className="container relative z-10 mx-auto max-w-7xl px-8">
          <h1 className="text-4xl font-bold mb-4">{t("title")}</h1>
          <p className="text-lg text-primary-foreground/80 max-w-2xl">
            {t("subtitle")}
          </p>
        </div>
      </div>

      <AnnouncementsList announcements={announcements} translations={translations} />
    </div>
  );
}
