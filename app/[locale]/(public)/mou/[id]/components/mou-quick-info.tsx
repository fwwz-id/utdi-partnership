"use client";

import { Badge } from "@/components/ui/badge";
import { useTranslations } from "next-intl";
import type { Mou } from "@/definitions/mou";

interface MouQuickInfoProps {
  mou: Mou;
  getStatusColor: (status: string) => string;
}

export function MouQuickInfo({ mou, getStatusColor }: MouQuickInfoProps) {
  const t = useTranslations("mou_detail.quick_info");

  return (
    <div className="bg-card rounded-xl border shadow-sm p-6">
      <h2 className="text-lg font-bold mb-4">{t("title")}</h2>
      
      <div className="space-y-3">
        <div>
          <h3 className="text-xs font-semibold text-muted-foreground mb-1">
            {t("status")}
          </h3>
          <Badge className={getStatusColor(mou.status)}>
            {mou.status}
          </Badge>
        </div>

        <div>
          <h3 className="text-xs font-semibold text-muted-foreground mb-1">
            {t("valid_period")}
          </h3>
          <p className="text-sm text-foreground">
            {mou.startDate || "-"} - {mou.endDate || mou.validUntil}
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold text-muted-foreground mb-1">
            {t("partner")}
          </h3>
          <p className="text-sm text-foreground">{mou.partnerInstitution}</p>
        </div>

        <div>
          <h3 className="text-xs font-semibold text-muted-foreground mb-1">
            {t("country")}
          </h3>
          <p className="text-sm text-foreground">{mou.country}</p>
        </div>

        {mou.activities && (
          <div>
            <h3 className="text-xs font-semibold text-muted-foreground mb-1">
              {t("total_activities")}
            </h3>
            <p className="text-sm text-foreground">{mou.activities.length} {t("activities")}</p>
          </div>
        )}
      </div>
    </div>
  );
}
