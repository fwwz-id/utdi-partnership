import { useLocale } from "next-intl";
import { useTranslations } from "next-intl";

import { routing } from "@/i18n/routing";

import PublicNavbar from "@/app/[locale]/(public)/components/public-navbar";
import PublicFooter from "./components/public-footer";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const tnav = useTranslations("navbar");

  const locale = useLocale();
  const locales = routing.locales.map((l) => ({
    short: l,
    long: tnav("locale", { locale: l }),
  }));

  return (
    <div className="min-h-screen flex flex-col bg-background mx-auto">
      <PublicNavbar locale={locale} locales={locales} />
      <main className="flex-1">{children}</main>
      <PublicFooter />
    </div>
  );
}
