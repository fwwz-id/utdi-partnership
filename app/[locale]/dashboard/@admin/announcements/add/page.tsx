import { getTranslations } from "next-intl/server";
import AddAnnouncementPageClient from "./components/add-announcement-page-client";

export default async function AdminAddAnnouncementPage() {
  const t = await getTranslations("dashboard.announcements");

  return (
    <AddAnnouncementPageClient
      title={t("add_page_title")}
      description={t("add_page_description")}
    />
  );
}
