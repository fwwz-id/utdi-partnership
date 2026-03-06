"use client";

import { ArrowRightIcon, CalendarIcon } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export type LatestAnnouncementItem = {
  id: string;
  title: string;
  slug: string;
  category: string;
  coverImageKey: string | null;
  createdAt: Date;
};

type LatestAnnouncementsProps = {
  items: LatestAnnouncementItem[];
};

const badgeColors: Record<string, string> = {
  exchange_programs: "bg-secondary text-secondary-foreground",
  scholarships: "bg-accent text-accent-foreground",
  partnerships: "bg-muted text-muted-foreground",
  announcements: "bg-primary/20 text-primary",
};

export default function LatestAnnouncements({ items }: LatestAnnouncementsProps) {
  const t = useTranslations("latest_announcements");

  function getCoverUrl(coverImageKey: string | null): string {
    if (!coverImageKey) return "/images/avatar-default.jpg";
    return `/api/public/announcements/asset?key=${encodeURIComponent(coverImageKey)}`;
  }

  return (
    <div className="max-w-6xl mx-auto px-6">
      <div className="flex justify-between items-end mb-10">
        <div>
          <h2 className="text-3xl font-bold text-primary mb-2">
            {t("title")}
          </h2>
          <p className="text-muted-foreground">{t("subtitle")}</p>
        </div>
        <Link
          href="/announcements"
          className="hidden md:flex items-center text-sm font-medium text-primary hover:underline"
        >
          {t("view_all")} <ArrowRightIcon className="ml-1 h-4 w-4" />
        </Link>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item) => (
          <div
            key={item.id}
            className="group border rounded-2xl overflow-hidden bg-card hover:shadow-lg transition-all duration-300"
          >
            <div className="relative h-48 overflow-hidden">
              <Image
                width={320}
                height={320}
                src={getCoverUrl(item.coverImageKey)}
                alt={item.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                unoptimized={!!item.coverImageKey}
              />
            </div>
            <div className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <span
                  className={cn(
                    "px-2.5 py-0.5 rounded-full text-xs font-medium",
                    badgeColors[item.category] ?? "bg-muted text-muted-foreground"
                  )}
                >
                  {item.category}
                </span>
                <div className="flex items-center text-xs text-muted-foreground">
                  <CalendarIcon className="mr-1 h-3 w-3" />
                  {format(new Date(item.createdAt), "MMM d, yyyy")}
                </div>
              </div>
              <h3 className="text-xl font-bold mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                {item.title}
              </h3>
              <Link
                href={`/announcements/${item.slug}`}
                className="inline-flex items-center text-sm font-medium text-primary hover:underline"
              >
                {t("read_more")} <ArrowRightIcon className="ml-1 h-4 w-4" />
              </Link>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 text-center md:hidden">
        <Link
          href="/announcements"
          className="inline-flex items-center text-sm font-medium text-primary hover:underline"
        >
          {t("view_all")} <ArrowRightIcon className="ml-1 h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
