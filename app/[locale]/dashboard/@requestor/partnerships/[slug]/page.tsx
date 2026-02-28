import { notFound } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { format } from "date-fns"
import {
  ArrowLeftIcon,
  DownloadIcon,
  PencilIcon,
  FileTextIcon,
  BuildingIcon,
  MapPinIcon,
  CalendarIcon,
} from "lucide-react"

import { Link } from "@/i18n/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { getPartnershipDetails, getDocumentAnnotations } from "../action"
import { getPartnershipStatusKey, getDocumentStatusKey } from "../../../util"
import { getDocumentUrl } from "@/lib/s3-utils"
import { OverviewTab } from "../../../components/partnerships/detail/overview-tab";
import { DocumentsTab } from "../../../components/partnerships/detail/documents-tab";
import { ActivitiesTab } from "../../../components/partnerships/detail/activities-tab";
import { TimelineTab } from "../../../components/partnerships/detail/timeline-tab";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function RequestorPartnershipDetailsPage({
  params,
}: Props) {
  const { slug } = await params;
  const partnership = await getPartnershipDetails(slug);

  if (!partnership) {
    notFound();
  }

  // Fetch annotations if document exists
  let annotations: Array<{
    id: string
    pageNumber: number
    positionX: number
    positionY: number
    width: number
    height: number
    type: "highlight" | "comment"
    content: string
    createdAt: Date
    user: {
      id: string
      name: string
      email: string
    }
  }> = []
  const firstDocument = partnership.documents[0];
  if (firstDocument) {
    try {
      const fetchedAnnotations = await getDocumentAnnotations(firstDocument.id);
      annotations = fetchedAnnotations.map((a) => ({
        id: a.id,
        pageNumber: a.pageNumber,
        positionX: a.positionX,
        positionY: a.positionY,
        width: a.width,
        height: a.height,
        type: a.type as "highlight" | "comment",
        content: a.content,
        createdAt: a.createdAt,
        user: a.user,
      }));
    } catch (error) {
      console.error("Failed to fetch annotations:", error);
    }
  }

  const t = await getTranslations("dashboard.partnership.detail");
  const tps = await getTranslations("partnership.status");
  const tdt = await getTranslations("document.type");
  const tds = await getTranslations("document.status");

  const documentId = firstDocument?.type || "N/A";

  return (
    <div className="flex flex-1 flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col space-y-2 gap-4">
        <div className="order-2 flex flex-col xl:flex-row gap-4 xl:items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Partnership Details</h1>
            <p className="text-muted-foreground">
              Document: {documentId}/{firstDocument?.id.slice(0, 8) || "N/A"}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline">
              <DownloadIcon className="mr-2 h-4 w-4" />
              {t("download_pdf")}
            </Button>
            <Button>
              <PencilIcon className="mr-2 h-4 w-4" />
              {t("edit_partnership")}
            </Button>
          </div>
        </div>

        <Button className="order-1 max-w-fit" variant="ghost" asChild>
          <Link href="/dashboard/partnerships">
            <ArrowLeftIcon className="mr-2 h-4 w-4" />
            {t("back_to_list")}
          </Link>
        </Button>
      </div>

      {/* Partnership Header Card */}
      <Card>
        <CardContent>
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4">
              <div className="rounded-lg p-3">
                <FileTextIcon className="h-8 w-8" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-semibold">
                  {partnership.activityName}
                </h2>
                <div className="flex flex-col xl:flex-row xl:items-center gap-4 text-sm">
                  <div className="flex items-center gap-1">
                    <BuildingIcon className="h-4 w-4" />
                    <span>{partnership.partner.name}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPinIcon className="h-4 w-4" />
                    <span>{partnership.partner.country}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <CalendarIcon className="h-4 w-4" />
                    <span>
                      {format(new Date(partnership.startedAt), "PPP")} -{" "}
                      {format(new Date(partnership.endedAt), "PPP")}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Badge
                variant="outline"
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
              {firstDocument && (
                <Badge
                  variant="outline"
                  className={
                    firstDocument.status === "Submitted"
                      ? "bg-muted text-muted-foreground"
                      : firstDocument.status === "Approved"
                        ? "bg-status-success text-status-success-foreground"
                        : "bg-status-error text-status-error-foreground"
                  }
                >
                  {tds(getDocumentStatusKey(firstDocument.status))}
                </Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList>
          <TabsTrigger value="overview">{t("tabs.overview")}</TabsTrigger>
          <TabsTrigger value="documents">{t("tabs.documents")}</TabsTrigger>
          <TabsTrigger value="activities">
            {t("tabs.activities")} ({partnership.students.length})
          </TabsTrigger>
          <TabsTrigger value="timeline">{t("tabs.timeline")}</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <OverviewTab
            partnership={partnership}
            translations={{ t, tps, tdt, tds }}
          />
        </TabsContent>

        <TabsContent value="documents">
          <DocumentsTab
            document={
              firstDocument
                ? {
                    id: firstDocument.id,
                    filename: firstDocument.filename,
                    path: await getDocumentUrl(firstDocument.path),
                    type: firstDocument.type,
                    status: firstDocument.status,
                    description: firstDocument.description,
                  }
                : undefined
            }
            annotations={annotations}
            isEditable={false}
          />
        </TabsContent>

        <TabsContent value="activities">
          <ActivitiesTab students={partnership.students} />
        </TabsContent>

        <TabsContent value="timeline">
          <TimelineTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
