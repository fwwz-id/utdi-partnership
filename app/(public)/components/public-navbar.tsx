import { GraduationCapIcon } from "lucide-react";

import Link from "next/link";

export default function PublicNavbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-card/95 backdrop-blur supports-backdrop-filter:bg-card/60">
      <div className="max-w-8xl mx-auto px-6 flex h-16 items-center justify-between">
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
      </div>
    </header>
  );
}
