import { Mail, Phone, Globe, MapPin } from "lucide-react";
import type { Partner } from "@/definitions/partner";
import { useTranslations } from "next-intl";

interface PartnerContactCardProps {
  partner: Partner;
}

export function PartnerContactCard({ partner }: PartnerContactCardProps) {
  const t = useTranslations("partner_detail.contact");
  
  return (
    <div className="bg-card rounded-xl shadow-sm border p-6 hover:shadow-md transition-shadow">
      <div className="flex items-center gap-2 mb-5">
        <Phone className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-bold">{t("title")}</h2>
      </div>
      <div className="space-y-5">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-primary/10 rounded-lg mt-1">
            <Mail className="h-4 w-4 text-primary" />
          </div>
          <div className="flex-1">
            <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
              {t("name")}
            </div>
            <div className="font-semibold text-foreground">{partner.cpName}</div>
            <div className="text-sm text-muted-foreground mt-1">{partner.cpPosition}</div>
          </div>
        </div>

        <div className="border-t pt-5 space-y-3">
          <a
            href={`mailto:${partner.cpEmail}`}
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors group"
          >
            <div className="p-2 bg-blue-500/10 rounded-lg group-hover:bg-blue-500/20 transition-colors">
              <Mail className="h-4 w-4 text-blue-600" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs text-muted-foreground mb-0.5">{t("email")}</div>
              <div className="text-sm font-medium text-blue-600 truncate group-hover:underline">
                {partner.cpEmail}
              </div>
            </div>
          </a>
          
          <a
            href={`tel:${partner.cpPhoneNumber}`}
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors group"
          >
            <div className="p-2 bg-purple-500/10 rounded-lg group-hover:bg-purple-500/20 transition-colors">
              <Phone className="h-4 w-4 text-purple-600" />
            </div>
            <div className="flex-1">
              <div className="text-xs text-muted-foreground mb-0.5">{t("phone")}</div>
              <div className="text-sm font-medium text-purple-600 group-hover:underline">
                {partner.cpPhoneNumber}
              </div>
            </div>
          </a>
          
          {partner.cpWA && (
            <a
              href={`https://wa.me/${partner.cpWA.replace(/[^0-9]/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors group"
            >
              <div className="p-2 bg-green-500/10 rounded-lg group-hover:bg-green-500/20 transition-colors">
                <Phone className="h-4 w-4 text-green-600" />
              </div>
              <div className="flex-1">
                <div className="text-xs text-muted-foreground mb-0.5">{t("whatsapp")}</div>
                <div className="text-sm font-medium text-green-600 group-hover:underline">
                  {partner.cpWA}
                </div>
              </div>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
