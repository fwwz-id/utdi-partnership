import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ArrowLeftIcon, EditIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getAnnouncementById } from "@/app/[locale]/dashboard/@admin/announcements/action";
import { RichTextReader } from "@/components/rich-text-reader";

type Props = { params: Promise<{ id: string }> };

export default async function AdminAnnouncementDetailPage({ params }: Props) {
  const { id } = await params;
  const t = await getTranslations("dashboard.announcements");

  const announcement = await getAnnouncementById(id);
  if (!announcement) notFound();

  const content = announcement.content as Record<string, unknown>;

  return (
    <div className="space-y-4">
      <Button variant="ghost" className="max-w-fit" asChild>
        <Link href="/dashboard/announcements">
          <ArrowLeftIcon className="mr-2" />
          {t("back_to_list")}
        </Link>
      </Button>

      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold">{announcement.title}</h1>
          <div className="flex gap-2 mt-2">
            <Badge variant="secondary">{announcement.category}</Badge>
            <Badge variant={announcement.published ? "default" : "outline"}>
              {announcement.published ? "Published" : "Draft"}
            </Badge>
          </div>
        </div>
        <Button asChild>
          <Link href={`/dashboard/announcements/${id}/edit`}>
            <EditIcon className="h-4 w-4 mr-2" />
            {t("edit")}
          </Link>
        </Button>
      </div>

      <div className="prose dark:prose-invert max-w-none">
        <RichTextReader content={content} />
      </div>
    </div>
  );
}
