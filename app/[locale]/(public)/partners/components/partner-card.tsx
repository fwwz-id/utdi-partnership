"use client";

import { Building2, MapPin, ExternalLink } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { useTranslations } from "next-intl";
import type { Partner } from "@/definitions/partner";

interface PartnerCardProps {
  partner: Partner;
}

export function PartnerCard({ partner }: PartnerCardProps) {
  const t = useTranslations("partners_page.card");
  
  return (
    <div className="bg-card rounded-xl border shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden flex flex-col h-full group">
      <div className="p-6 flex flex-col flex-1">
        <div className="flex items-start gap-3 mb-4">
          <div className="p-3 bg-primary/10 rounded-xl shrink-0">
            <Building2 className="h-7 w-7 text-primary" />
          </div>
          
          {/* Partner Info */}
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-lg text-foreground mb-1.5 leading-tight line-clamp-2">
              {partner.name}
            </h3>
            <div className="flex items-center text-sm text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 mr-1 shrink-0" />
              <span className="truncate">{partner.country}</span>
            </div>
          </div>
        </div>

        {/* Badges Section */}
        <div className="flex items-center gap-2 flex-wrap mb-4">
          <Badge variant="secondary" className="text-xs font-medium px-2.5 py-0.5">
            {partner.category}
          </Badge>
          {partner.mous && (
            <Badge variant="outline" className="text-xs font-semibold px-2.5 py-0.5">
              {partner.mous} {partner.mous > 1 ? t("mous") : t("mou")}
            </Badge>
          )}
        </div>
        <div className="flex-1"></div>

        {/* View Details */}
        <Link 
          href={`/partners/${partner.slug ?? partner.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary/80 transition-colors mt-2"
        >
          {t("view_details")}
          <ExternalLink className="h-3.5 w-3.5 transition-all" />
        </Link>
      </div>
    </div>
  );
}
