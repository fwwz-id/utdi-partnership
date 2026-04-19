import { useTranslations } from "next-intl";
import { format, isBefore } from "date-fns";
import { CalendarIcon, FileTextIcon, MapPinIcon, BuildingIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DocumentStatus,
  DocumentType,
  PartnershipEditRequestStatus,
  PartnershipStatus,
} from "@/prisma/generated/enums";
import { getPartnershipStatusKey, getDocumentStatusKey, getDocumentTypeKey } from "../../../util";

type PartnershipCardProps = {
  partnership: {
    id: string;
    slug: string;
    activityName: string;
    endedAt: Date;
    status: PartnershipStatus;
    editRequestStatus: PartnershipEditRequestStatus;
    partner: {
      name: string;
      country: string;
    };
    document: {
      id: string;
      type: DocumentType;
      status: DocumentStatus;
    } | null;
  };
};

export function PartnershipCard({ partnership }: PartnershipCardProps) {
  const t = useTranslations("dashboard.partnership");
  const tps = useTranslations("partnership.status");
  const tds = useTranslations("document.status");
  const tdt = useTranslations("document.type");

  const isExpired = isBefore(new Date(partnership.endedAt), new Date());
  const validityLabel = isExpired ? t("common.expired_on") : t("common.valid_until");

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="pt-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="font-semibold text-lg mb-2 line-clamp-2">
              {partnership.activityName}
            </h3>
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <BuildingIcon className="h-4 w-4" />
                <span className="line-clamp-1">{partnership.partner.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPinIcon className="h-4 w-4" />
                <span>{partnership.partner.country}</span>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-2 items-end">
            <Badge
              className={
                partnership.status === "Draft"
                  ? "bg-muted text-muted-foreground"
                  : partnership.status === "Active"
                    ? "bg-status-success text-status-success-foreground"
                    : partnership.status === "Expiring"
                      ? "bg-status-warning text-status-warning-foreground"
                      : "bg-status-error text-status-error-foreground"
              }
            >
              {tps(getPartnershipStatusKey(partnership.status))}
            </Badge>
            {partnership.document && (
              <Badge
                variant="outline"
                className={
                  partnership.document.status === "Submitted"
                    ? "bg-muted text-muted-foreground"
                    : partnership.document.status === "Approved"
                      ? "bg-status-success text-status-success-foreground"
                      : "bg-status-error text-status-error-foreground"
                }
              >
                {tds(getDocumentStatusKey(partnership.document.status))}
              </Badge>
            )}
            {partnership.editRequestStatus === PartnershipEditRequestStatus.Pending && (
              <Badge variant="outline" className="bg-status-warning text-status-warning-foreground">
                {t("common.edit_request_pending")}
              </Badge>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4 text-sm">
          {partnership.document && (
            <div className="flex items-center gap-1 text-muted-foreground">
              <FileTextIcon className="h-4 w-4" />
              <span>{tdt(getDocumentTypeKey(partnership.document.type))}</span>
            </div>
          )}
          <div className="flex items-center gap-1 text-muted-foreground">
            <CalendarIcon className="h-4 w-4" />
            <span>
              {validityLabel} {format(new Date(partnership.endedAt), "MMM dd, yyyy")}
            </span>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Link href={`/dashboard/partnerships/${partnership.slug}`} className="w-full">
          <Button variant="ghost" className="w-full">
            {t("common.view_details")}
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
