"use client";

import { Users } from "lucide-react";
import { useTranslations } from "next-intl";
import type { Signatory } from "@/definitions/mou";

interface MouSignatoriesProps {
  signatories: Signatory[];
}

export function MouSignatories({ signatories }: MouSignatoriesProps) {
  const t = useTranslations("mou_detail.signatories");

  if (!signatories || signatories.length === 0) return null;

  return (
    <div className="bg-card rounded-xl border shadow-sm p-6">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        <Users className="h-5 w-5 text-primary" />
        {t("title")}
      </h2>
      
      <div className="space-y-4">
        {signatories.map((signatory, index) => (
          <div key={index} className="border-l-4 border-primary pl-4">
            <h3 className="font-semibold text-foreground">{signatory.name}</h3>
            <p className="text-sm text-muted-foreground">{signatory.position}</p>
            <p className="text-sm text-muted-foreground">{signatory.institution}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
