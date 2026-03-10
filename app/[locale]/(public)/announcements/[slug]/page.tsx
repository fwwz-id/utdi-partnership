import { notFound } from "next/navigation";
import Image from "next/image";
import { getAnnouncementBySlugPublic } from "@/actions/announcements";
import { RichTextReader } from "@/components/rich-text-reader";
import { format } from "date-fns";

type Props = { params: Promise<{ slug: string }> };

function getCoverImageUrl(coverImageKey: string | null): string | null {
  if (!coverImageKey) return null;
  return `/api/public/announcements/asset?key=${encodeURIComponent(coverImageKey)}`;
}

export default async function PublicAnnouncementDetailPage({ params }: Props) {
  const { slug } = await params;
  const announcement = await getAnnouncementBySlugPublic(slug);
  if (!announcement) notFound();

  const content = announcement.content as Record<string, unknown>;
  const coverUrl = getCoverImageUrl(announcement.coverImageKey);

  return (
    <div className="min-h-screen bg-muted/30">
      <article className="container mx-auto max-w-3xl px-4 sm:px-6 py-8 sm:py-10 md:py-12">
        <header className="mb-6 sm:mb-8">
          <p className="text-sm text-muted-foreground mb-2">
            {format(new Date(announcement.createdAt), "MMMM d, yyyy")} ·{" "}
            <span className="font-medium text-foreground">
              {announcement.category}
            </span>
          </p>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight wrap-break-word leading-tight">
            {announcement.title}
          </h1>
        </header>

        {coverUrl && (
          <div className="relative aspect-video w-full rounded-xl overflow-hidden mb-8">
            <Image
              src={coverUrl}
              alt=""
              fill
              className="object-cover"
              unoptimized
            />
          </div>
        )}

        <div className="prose dark:prose-invert max-w-none">
          <RichTextReader content={content} headingPreset="compact" />
        </div>
      </article>
    </div>
  );
}
