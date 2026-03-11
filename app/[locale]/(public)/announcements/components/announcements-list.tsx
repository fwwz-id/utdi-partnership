"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Search, Filter, Calendar, ArrowRight } from "lucide-react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

export type PublicAnnouncementItem = {
  id: string;
  title: string;
  slug: string;
  category: string;
  coverImageKey: string | null;
  createdAt: Date;
};

type Translations = {
  search_placeholder: string;
  categories: {
    all: string;
    exchange_programs: string;
    scholarships: string;
    partnerships: string;
    announcements: string;
  };
  read_more: string;
  no_announcements: string;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
};

const getBadgeStyles = (category: string) => {
  switch (category) {
    case "exchange_programs":
      return "bg-status-success text-status-success-foreground hover:bg-status-success/80 border-status-success/20";
    case "scholarships":
      return "bg-status-warning text-status-warning-foreground hover:bg-status-warning/80 border-status-warning/20";
    case "partnerships":
      return "bg-status-info text-status-info-foreground hover:bg-status-info/80 border-status-info/20";
    default:
      return "bg-status-neutral text-status-neutral-foreground hover:bg-status-neutral/80 border-status-neutral/20";
  }
};

function getCoverImageUrl(coverImageKey: string | null): string {
  if (!coverImageKey) return "/images/avatar-default.jpg";
  return `/api/public/announcements/asset?key=${encodeURIComponent(coverImageKey)}`;
}

export function AnnouncementsList({
  announcements,
  translations,
  initialCategory = "all",
}: {
  announcements: PublicAnnouncementItem[];
  translations: Translations;
  pagination?: Pagination;
  initialCategory?: string;
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState(initialCategory || "all");
  const t = useTranslations("announcements");

  const filteredAnnouncements = announcements.filter((item) => {
    const matchesSearch = item.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesCategory = category === "all" || item.category === category;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="container mx-auto max-w-7xl px-8 py-8">
      <div className="flex flex-col md:flex-row gap-3 bg-card p-6 rounded-xl border shadow-sm mb-8">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder={translations.search_placeholder}
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="md:w-48">
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-full">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4" />
                <SelectValue placeholder={translations.categories.all} />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{translations.categories.all}</SelectItem>
              <SelectItem value="exchange_programs">
                {translations.categories.exchange_programs}
              </SelectItem>
              <SelectItem value="scholarships">
                {translations.categories.scholarships}
              </SelectItem>
              <SelectItem value="partnerships">
                {translations.categories.partnerships}
              </SelectItem>
              <SelectItem value="announcements">
                {translations.categories.announcements}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mb-6 text-sm text-muted-foreground font-medium">
        {t("showing", { count: filteredAnnouncements.length })}
      </div>

      {filteredAnnouncements.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          {translations.no_announcements}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAnnouncements.map((item) => (
            <div
              key={item.id}
              className="group border rounded-2xl overflow-hidden bg-card hover:shadow-lg transition-all duration-300 flex flex-col"
            >
              <div className="relative h-48 overflow-hidden">
                <Image
                  src={getCoverImageUrl(item.coverImageKey)}
                  alt={item.title}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  unoptimized={!!item.coverImageKey}
                />
              </div>
              <div className="p-6 flex flex-col grow">
                <div className="grow">
                  <div className="flex items-center gap-3 mb-3">
                    <span
                      className={cn(
                        "px-2.5 py-0.5 rounded-full text-xs font-medium",
                        getBadgeStyles(item.category)
                      )}
                    >
                      {translations.categories[
                        item.category as keyof typeof translations.categories
                      ] || item.category}
                    </span>
                    <div className="flex items-center text-xs text-muted-foreground">
                      <Calendar className="mr-1 h-3 w-3" />
                      {format(new Date(item.createdAt), "MMM d, yyyy")}
                    </div>
                  </div>
                  <h3 className="text-xl font-bold mb-2 line-clamp-2 group-hover:text-primary transition-colors h-14">
                    {item.title}
                  </h3>
                </div>
                <div className="mt-auto">
                  <Link
                    href={`/announcements/${item.slug}`}
                    className="inline-flex items-center text-sm font-medium text-primary hover:underline"
                  >
                    {translations.read_more}{" "}
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
