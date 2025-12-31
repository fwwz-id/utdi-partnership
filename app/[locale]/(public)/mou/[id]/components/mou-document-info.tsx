"use client";

import { FileText, Calendar, Target, Briefcase } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useTranslations } from "next-intl";
import type { Mou } from "@/definitions/mou";

interface MouDocumentInfoProps {
  mou: Mou;
}

export function MouDocumentInfo({ mou }: MouDocumentInfoProps) {
  const t = useTranslations("mou_detail.document_data");

  return (
    <div className="bg-card rounded-xl border shadow-sm p-6">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        <FileText className="h-5 w-5 text-primary" />
        {t("title")}
      </h2>
      
      {mou.description && (
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-muted-foreground mb-2">
            {t("description")}
          </h3>
          <p className="text-foreground leading-relaxed">
            {mou.description}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <h3 className="text-sm font-semibold text-muted-foreground mb-1">
            {t("mou_number")}
          </h3>
          <p className="text-foreground font-mono">{mou.mouNumber}</p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-muted-foreground mb-1">
            {t("document_type")}
          </h3>
          <Badge variant="outline">{mou.type}</Badge>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-muted-foreground mb-1">
            {t("partner_country")}
          </h3>
          <p className="text-foreground">{mou.country}</p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-muted-foreground mb-1">
            {t("responsible_unit")}
          </h3>
          <p className="text-foreground">{mou.responsibleUnit || "-"}</p>
        </div>

        {mou.scope && (
          <div className="md:col-span-2">
            <h3 className="text-sm font-semibold text-muted-foreground mb-1 flex items-center gap-2">
              <Target className="h-4 w-4" />
              {t("scope")}
            </h3>
            <p className="text-foreground">{mou.scope}</p>
          </div>
        )}

        {mou.sector && (
          <div className="md:col-span-2">
            <h3 className="text-sm font-semibold text-muted-foreground mb-1 flex items-center gap-2">
              <Briefcase className="h-4 w-4" />
              {t("sector")}
            </h3>
            <p className="text-foreground">{mou.sector}</p>
          </div>
        )}

        <div>
          <h3 className="text-sm font-semibold text-muted-foreground mb-1 flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            {t("start_date")}
          </h3>
          <p className="text-foreground">{mou.startDate || "-"}</p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-muted-foreground mb-1 flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            {t("end_date")}
          </h3>
          <p className="text-foreground">{mou.endDate || mou.validUntil}</p>
        </div>
      </div>
    </div>
  );
}
