import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { PageDescription } from "@/app/[locale]/dashboard/components/common/page-description";
import { getAnnouncementById } from "../../action";
import { EditAnnouncementForm } from "./components/edit-announcement-form";

type Props = { params: Promise<{ id: string }> };

export default async function AdminEditAnnouncementPage({ params }: Props) {
  const { id } = await params;
  const t = await getTranslations("dashboard.announcements");

  const announcement = await getAnnouncementById(id);
  if (!announcement) notFound();

  const content = announcement.content as Record<string, unknown>;

  return (
    <PageDescription
      title={t("edit_page_title")}
      description={t("edit_page_description")}
    >
      <EditAnnouncementForm
        id={id}
        initial={{
          title: announcement.title,
          slug: announcement.slug,
          category: announcement.category,
          published: announcement.published,
          content: content ?? { type: "doc", content: [] },
          coverImageKey: announcement.coverImageKey,
        }}
      />
    </PageDescription>
  );
}
