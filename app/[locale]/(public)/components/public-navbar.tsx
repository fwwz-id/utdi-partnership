"use client";

import { Menu, X } from "lucide-react";

import { type TransitionStartFunction, useState, useTransition, useEffect } from "react";
import { useTranslations } from "next-intl";

import { Link, useRouter, usePathname } from "@/i18n/navigation";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useParams } from "next/navigation";

const navItems = [
  { key: "home", href: "/" },
  { key: "partners", href: "/partners" },
  { key: "mou_directory", href: "/mou" },
  { key: "international_students", href: "/international-students" },
  { key: "announcements", href: "/announcements" },
] as const;

type PublicNavbarProps = {
  locale: string;
  locales: Array<{ short: string; long: string }>; // [{short: 'id', long: 'Indonesia'}, {short: 'en', long: 'English'}];
};

export default function PublicNavbar({ locale, locales }: PublicNavbarProps) {
  const pathname = usePathname();

  const t = useTranslations("navbar");

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-card/95 backdrop-blur supports-backdrop-filter:bg-card/60">
      <div className="max-w-7xl mx-auto px-6 flex h-16 items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg">
            <Image
              src="/logo/utdi-ori.png"
              width={150}
              height={150}
              alt="UTDI Logo"
            />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold text-primary leading-tight">
              UTDI
            </span>
            <span className="text-[10px] text-muted-foreground leading-tight">
              International Office
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="flex-1 hidden md:flex items-center gap-1 justify-center">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "px-4 py-2 text-sm font-medium rounded-md transition-colors",
                pathname === item.href
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
              )}
            >
              {t(item.key)}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex mr-2">
          {mounted && (
            <LanguageSwitcher
              locale={locale}
              locales={locales}
              isPending={isPending}
              cb={startTransition}
            />
          )}
        </div>

        {/* Button (Desktop) */}
        <div className="hidden md:flex items-center justify-center gap-3">
          <Button variant="outline" asChild>
            <Link href="/login">{t("login")}</Link>
          </Button>
        </div>

        {/* Hamburger (Mobile) */}
        <button
          className="md:hidden p-2 rounded-md hover:bg-secondary text-foreground"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </button>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-card animate-in slide-in-from-top-5 fade-in duration-200">
          <nav className="container mx-auto px-6 py-4 flex flex-col gap-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  "px-4 py-3 text-sm font-medium rounded-md transition-colors",
                  pathname === item.href
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                )}
              >
                {t(item.key)}
              </Link>
            ))}
            <hr className="my-2 border-border" />
            {mounted && (
              <LanguageSwitcher
                locale={locale}
                locales={locales}
                isPending={isPending}
                cb={startTransition}
              />
            )}
            <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="default" className="w-full">
                {t("login")}
              </Button>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

type SelectLanguageProps = {
  isPending: boolean;
  cb: TransitionStartFunction;
} & PublicNavbarProps;

function LanguageSwitcher({
  locale,
  locales,
  isPending,
  cb,
}: SelectLanguageProps) {
  const router = useRouter();

  const pathname = usePathname();
  const params = useParams();

  const onSwitch = (value: string) => {
    cb(() => {
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-expect-error
      router.replace({ pathname, params }, { locale: value });
    });
  };

  return (
    <Select value={locale} onValueChange={onSwitch}>
      <SelectTrigger className="w-full" disabled={isPending}>
        <SelectValue placeholder="id" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {locales.map((l) => (
            <SelectItem key={l.short} value={l.short}>
              {l.long}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
