import { ArrowRightIcon, CalendarIcon } from "lucide-react";

import Image from "next/image";
import { useTranslations } from "next-intl";

import {Link} from "@/i18n/navigation"

const latestAnnouncements = [
  {
    id: 1,
    date: "Dec 1, 2025",
    image:
      "https://images.unsplash.com/photo-1542051841857-5f90071e7989?q=80&w=2070&auto=format&fit=crop",
    badgeColor: "bg-secondary text-secondary-foreground",
  },
  {
    id: 2,
    date: "Nov 28, 2025",
    image:
      "https://plus.unsplash.com/premium_photo-1677567996070-68fa4181775a?q=80&w=2072&auto=format&fit=crop",
    badgeColor: "bg-accent text-accent-foreground",
  },
  {
    id: 3,
    date: "Nov 25, 2025",
    image:
      "https://images.unsplash.com/photo-1560179707-f14e90ef3623?q=80&w=2073&auto=format&fit=crop",
    badgeColor: "bg-muted text-muted-foreground",
  },
];

export default function LatestAnnouncements() {
  const t = useTranslations("latest_announcements");

  return (
    <div className="max-w-6xl mx-auto px-6">
      <div className="flex justify-between items-end mb-10">
        <div>
          <h2 className="text-3xl font-bold text-primary mb-2">
            {t("title")}
          </h2>
          <p className="text-muted-foreground">
            {t("subtitle")}
          </p>
        </div>
        <Link
          href="/announcements"
          className="hidden md:flex items-center text-sm font-medium text-primary hover:underline"
        >
          {t("view_all")} <ArrowRightIcon className="ml-1 h-4 w-4" />
        </Link>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {latestAnnouncements.map((item, index) => (
          <div
            key={item.id}
            className="group border rounded-2xl overflow-hidden bg-card hover:shadow-lg transition-all duration-300"
          >
            <div className="relative h-48 overflow-hidden">
              <Image
                width={320}
                height={320}
                src={item.image}
                alt={t(`items.${index}.title`)}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${item.badgeColor}`}
                >
                  {t(`items.${index}.category`)}
                </span>
                <div className="flex items-center text-xs text-muted-foreground">
                  <CalendarIcon className="mr-1 h-3 w-3" />
                  {item.date}
                </div>
              </div>
              <h3 className="text-xl font-bold mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                {t(`items.${index}.title`)}
              </h3>
              <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                {t(`items.${index}.description`)}
              </p>
              <Link
                href={`/announcements/${item.id}`}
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
