import { formatDistanceToNow } from "date-fns";
import { enUS, id } from "date-fns/locale";

export function formatRelativeTime(date: Date, locale: "en" | "id" = "en"): string {
  const dateLocale = locale === "id" ? id : enUS;
  return formatDistanceToNow(date, {
    addSuffix: true,
    locale: dateLocale,
  });
}

/**
 * Format bytes to human-readable size
 */
export function formatBytes(bytes: number | string | undefined): string {
  if (!bytes) return "0 B"
  
  const numBytes = typeof bytes === "string" ? parseInt(bytes, 10) : bytes
  if (isNaN(numBytes)) return "0 B"
  
  const units = ["B", "KB", "MB", "GB", "TB"]
  const k = 1024
  const i = Math.floor(Math.log(numBytes) / Math.log(k))
  
  return `${(numBytes / Math.pow(k, i)).toFixed(1)} ${units[i]}`
}

/**
 * Format ISO date string to locale date
 */
export function formatDate(dateString: string | undefined): string {
  if (!dateString) return ""
  
  try {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date)
  } catch {
    return dateString
  }
}