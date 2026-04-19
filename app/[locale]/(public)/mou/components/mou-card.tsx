"use client";

import { FileText, Building2, MapPin, Calendar, ExternalLink } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { useTranslations } from "next-intl";
import type { Mou } from "@/definitions/mou";

interface MouCardProps {
  mou: Mou & { slug?: string };
}

export function MouCard({ mou }: MouCardProps) {
  const t = useTranslations("mou_page.card");
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active":
        return "bg-status-success text-status-success-foreground hover:bg-status-success border-status-success";
      case "Will Expire":
        return "bg-status-warning text-status-warning-foreground hover:bg-status-warning border-status-warning";
      case "Expired":
        return "bg-status-error text-status-error-foreground hover:bg-status-error border-status-error";
      case "Draft":
        return "bg-status-neutral text-status-neutral-foreground hover:bg-status-neutral border-status-neutral";
      default:
        return "bg-status-neutral text-status-neutral-foreground hover:bg-status-neutral border-status-neutral";
    }
  };

  return (
    <div className="bg-card rounded-xl border shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden flex flex-col h-full group">
      <div className="p-6 flex flex-col flex-1">
        <div className="flex items-start gap-3 mb-4">
          <div className="p-3 bg-primary/10 rounded-xl shrink-0">
            <FileText className="h-7 w-7 text-primary" />
          </div>
          
          {/* MoU Info */}
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-lg text-foreground mb-1.5 leading-tight line-clamp-2">
              {mou.title}
            </h3>
            <div className="flex items-center text-sm text-muted-foreground">
              <span className="truncate font-mono">{mou.mouNumber}</span>
            </div>
          </div>
        </div>

        {/* Badges Section */}
        <div className="flex items-center gap-2 flex-wrap mb-4">
          <Badge 
            variant={mou.type === "MoU" ? "default" : "secondary"}
            className="text-xs font-semibold px-2.5 py-0.5"
          >
            {mou.type}
          </Badge>
          <Badge 
            variant="outline"
            className={`text-xs font-medium px-2.5 py-0.5 ${getStatusColor(mou.status)}`}
          >
            {mou.status}
          </Badge>
        </div>

        {/* Partner Institution */}
        <div className="flex items-start gap-2 mb-2">
          <Building2 className="h-3.5 w-3.5 text-muted-foreground mt-0.5 shrink-0" />
          <span className="text-sm text-foreground line-clamp-2">
            {mou.partnerInstitution}
          </span>
        </div>

        {/* Country */}
        <div className="flex items-center gap-2 mb-2">
          <MapPin className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
          <span className="text-sm text-muted-foreground truncate">
            {mou.country}
          </span>
        </div>

        {/* Valid Until */}
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
          <span className="text-sm text-muted-foreground">
            {t("valid_until")}: {mou.validUntil}
          </span>
        </div>

        <div className="flex-1"></div>

        {/* View Details */}
        <Link 
          href={`/mou/${mou.slug ?? mou.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary/80 transition-colors mt-2"
        >
          {t("view_details")}
          <ExternalLink className="h-3.5 w-3.5 transition-all" />
        </Link>
      </div>
    </div>
  );
}
