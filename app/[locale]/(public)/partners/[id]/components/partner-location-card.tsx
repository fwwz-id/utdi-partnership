import { MapPin, Globe } from "lucide-react";
import type { Partner } from "@/definitions/partner";
import { useTranslations } from "next-intl";

interface PartnerLocationCardProps {
  partner: Partner;
}

export function PartnerLocationCard({ partner }: PartnerLocationCardProps) {
  const t = useTranslations("partner_detail.location");
  
  return (
    <div className="bg-card rounded-xl shadow-sm border p-6 hover:shadow-md transition-shadow">
      <div className="flex items-center gap-2 mb-5">
        <MapPin className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-bold">{t("title")}</h2>
      </div>
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-orange-500/10 rounded-lg mt-0.5">
            <MapPin className="h-4 w-4 text-orange-600" />
          </div>
          <div className="flex-1">
            <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
              {t("address")}
            </div>
            <div className="text-sm text-foreground leading-relaxed">
              {partner.address}
            </div>
          </div>
        </div>

        {partner.website && (
          <div className="border-t pt-4">
            <a
              href={partner.website}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors group"
            >
              <div className="p-2 bg-cyan-500/10 rounded-lg group-hover:bg-cyan-500/20 transition-colors">
                <Globe className="h-4 w-4 text-cyan-600" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs text-muted-foreground mb-0.5">{t("website")}</div>
                <div className="text-sm font-medium text-cyan-600 truncate group-hover:underline">
                  {t("visit_website")}
                </div>
              </div>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
