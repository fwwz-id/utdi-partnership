import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getDocumentTypeKey, getDocumentStatusKey } from "../../../util";
import type { DocumentStatus, DocumentType, PartnershipStatus } from "@/prisma/generated/enums";

type Partner = {
  name: string;
};

type Document = {
  type: DocumentType;
  status: DocumentStatus;
  description: string | null;
} | null;

type OverviewTabProps = {
  partnership: {
    activityName: string;
    activityFormat: string | null;
    activityLocation: string | null;
    activityOutput: string | null;
    startedAt: Date;
    endedAt: Date;
    status: PartnershipStatus;
    faculty: string;
    campusRepresentativeName: string;
    partnerRepresentativeName: string;
    partnerRepresentativePosition: string;
    partner: Partner;
    document: Document;
  };
  translations: {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    t: (key: any) => string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    tps: (key: any) => string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    tdt: (key: any) => string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    tds: (key: any) => string;
  };
};

export function OverviewTab({ partnership, translations }: OverviewTabProps) {
  const { t, tdt, tds } = translations;

  const getDocumentStatusTooltipKey = (status: DocumentStatus) => {
    switch (status) {
      case "Submitted":
        return "tooltip.submitted";
      case "Approved":
        return "tooltip.approved";
      case "Rejected":
        return "tooltip.rejected";
      default:
        return "tooltip.submitted";
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Agreement Details */}
        <Card>
          <CardHeader>
            <CardTitle>{t("agreement_details.title")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  {t("agreement_details.type")}
                </p>
                <p className="font-medium">
                  {partnership.document
                    ? tdt(getDocumentTypeKey(partnership.document.type))
                    : "N/A"}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  {t("agreement_details.status")}
                </p>
                {partnership.document ? (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Badge variant="outline" className="cursor-help">
                          {tds(getDocumentStatusKey(partnership.document.status))}
                        </Badge>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{t(getDocumentStatusTooltipKey(partnership.document.status))}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                ) : (
                  <Badge variant="outline">N/A</Badge>
                )}
              </div>
            </div>

            <Separator />

            <div>
              <p className="text-sm font-medium text-muted-foreground">
                {t("agreement_details.sector")}
              </p>
              <p className="font-medium">
                {partnership.activityFormat || "N/A"}
              </p>
            </div>

            <div>
              <p className="text-sm font-medium text-muted-foreground">
                {t("agreement_details.faculty")}
              </p>
              <p className="font-medium">{partnership.faculty}</p>
            </div>

            <Separator />

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  {t("agreement_details.valid_from")}
                </p>
                <p className="font-medium">
                  {format(new Date(partnership.startedAt), "PPP")}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  {t("agreement_details.valid_until")}
                </p>
                <p className="font-medium">
                  {format(new Date(partnership.endedAt), "PPP")}
                </p>
              </div>
            </div>

            {partnership.activityLocation && (
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  {t("agreement_details.location")}
                </p>
                <p className="font-medium">{partnership.activityLocation}</p>
              </div>
            )}

            {partnership.activityOutput && (
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  {t("agreement_details.output")}
                </p>
                <p className="font-medium">{partnership.activityOutput}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Signatories */}
        <Card>
          <CardHeader>
            <CardTitle>{t("signatories.title")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">
                  {t("signatories.campus_rep")}
                </p>
                <p className="font-semibold text-lg">
                  {partnership.campusRepresentativeName}
                </p>
                <p className="text-sm text-muted-foreground">Rector - UTDI</p>
              </div>
            </div>

            <Separator />

            <div className="flex items-start gap-4">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">
                  {t("signatories.partner_rep")}
                </p>
                <p className="font-semibold text-lg">
                  {partnership.partnerRepresentativeName}
                </p>
                <p className="text-sm text-muted-foreground">
                  {partnership.partnerRepresentativePosition} -{" "}
                  {partnership.partner.name}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Description */}
      {partnership.document?.description && (
        <Card>
          <CardHeader>
            <CardTitle>{t("description.title")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground leading-relaxed">
              {partnership.document.description}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
