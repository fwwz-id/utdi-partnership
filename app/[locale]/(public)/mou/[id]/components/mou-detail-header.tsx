"use client";

import { Link } from "@/i18n/navigation";
import { ArrowLeft, FileText, Building2, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";
import type { Mou } from "@/definitions/mou";

interface MouDetailHeaderProps {
  mou: Mou;
  getStatusColor: (status: string) => string;
}

export function MouDetailHeader({ mou, getStatusColor }: MouDetailHeaderProps) {
  const t = useTranslations("mou_detail");

  return (
    <div className="bg-linear-135 from-gradient-hero-start to-gradient-hero-stop py-8">
      <div className="container px-8">
        <Link href="/mou">
          <Button variant="ghost" className="text-primary-foreground hover:bg-primary-foreground/10 mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t("back_to_list")}
          </Button>
        </Link>
        
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <FileText className="h-5 w-5 text-primary-foreground/80" />
              <span className="text-sm font-mono text-primary-foreground/80">
                {mou.mouNumber}
              </span>
              <Badge 
                variant={mou.type === "MoU" ? "default" : "secondary"}
                className="text-xs"
              >
                {mou.type}
              </Badge>
            </div>
            
            <h1 className="text-3xl font-bold text-primary-foreground mb-2">
              {mou.title}
            </h1>
            
            <div className="flex flex-wrap items-center gap-4 text-primary-foreground/80">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4" />
                <span>{mou.partnerInstitution}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                <span>{mou.country}</span>
              </div>
            </div>
          </div>
          
          <Badge className={`${getStatusColor(mou.status)} text-sm px-4 py-2`}>
            {mou.status}
          </Badge>
        </div>
      </div>
    </div>
  );
}
