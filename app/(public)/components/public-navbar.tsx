"use client";

import { GraduationCapIcon, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";
import { useState } from "react";

const navItems = [
  { key: "home", href: "/" },
  { key: "partners", href: "/partners" },
  { key: "mou_directory", href: "/mou" },
  { key: "international_students", href: "/international-students" },
  { key: "announcements", href: "/announcements" },
];

export default function PublicNavbar() {
  const pathname = usePathname();
  const t = useTranslations("navbar");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-card/95 backdrop-blur supports-backdrop-filter:bg-card/60">
      <div className="max-w-7xl mx-auto px-6 flex h-16 items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <GraduationCapIcon className="h-6 w-6" />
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

        {/* Button (Desktop) */}
        <div className="hidden md:flex items-center justify-center gap-3">
          <Button variant="default" size="sm" asChild>
            <Link href="/login">
              {t("login")}
            </Link>
          </Button>
        </div>

        {/* Button (Mobile) */}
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