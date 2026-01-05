import { formatDistanceToNow } from "date-fns";
import { enUS, id } from "date-fns/locale";

export function formatRelativeTime(date: Date, locale: "en" | "id" = "en"): string {
  const dateLocale = locale === "id" ? id : enUS;
  return formatDistanceToNow(date, {
    addSuffix: true,
    locale: dateLocale,
  });
}