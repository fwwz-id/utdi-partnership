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
import { getPartnershipDetails, getDocumentAnnotations, getDocumentPresignedUrls } from "../action"
import { getPartnershipStatusKey, getDocumentStatusKey } from "../../../util"
import { OverviewTab } from "../../../components/partnerships/detail/overview-tab"
import { DocumentsTab } from "../../../components/partnerships/detail/documents-tab"
import { ActivitiesTab } from "../../../components/partnerships/detail/activities-tab"
import { TimelineTab } from "../../../components/partnerships/detail/timeline-tab"
import { getSessionServer } from "@/lib/auth/server"
import { PartnershipWorkflowActions } from "../../../components/partnerships/detail/partnership-workflow-actions"

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function RequestorPartnershipDetailsPage({
  params,
}: Props) {
  const { slug } = await params;
  
  // Get user session
  const session = await getSessionServer();
  const userRole = session?.user?.role;
  
  const partnership = await getPartnershipDetails(slug);

  if (!partnership) {
    notFound();
  }

  // Fetch annotations for all documents
  type AnnotationType = {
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
  }

  const documentAnnotations: Record<string, AnnotationType[]> = {}

  for (const doc of partnership.documents) {
    try {
      const fetchedAnnotations = await getDocumentAnnotations(doc.id)
      documentAnnotations[doc.id] = fetchedAnnotations.map((a) => ({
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
      }))
    } catch (error) {
      console.error(`Failed to fetch annotations for document ${doc.id}:`, error)
      documentAnnotations[doc.id] = []
    }
  }

  // Fetch presigned URLs for all documents
  const presignedUrls = await getDocumentPresignedUrls(
    partnership.documents.map((doc) => doc.id),
  )

  const firstDocument = partnership.documents[0]

  const t = await getTranslations("dashboard.partnership.detail");
  const tps = await getTranslations("partnership.status");
  const tdt = await getTranslations("document.type");
  const tds = await getTranslations("document.status");

  const documentId = firstDocument?.type || "N/A";

  return (
    <div className="flex flex-1 flex-col gap-4 md:gap-6">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <Button className="max-w-fit" variant="ghost" asChild>
          <Link href="/dashboard/partnerships">
            <ArrowLeftIcon className="mr-2 h-4 w-4" />
            {t("back_to_list")}
          </Link>
        </Button>

        <div className="flex flex-col gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Partnership Details</h1>
            <p className="text-sm text-muted-foreground">
              Document: {documentId}/{firstDocument?.id.slice(0, 8) || "N/A"}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <Button variant="outline" className="w-full sm:w-auto">
              <DownloadIcon className="mr-2 h-4 w-4" />
              {t("download_pdf")}
            </Button>
            <Button className="w-full sm:w-auto" asChild>
              <Link href={`/dashboard/partnerships/${slug}/edit`}>
                <PencilIcon className="mr-2 h-4 w-4" />
                {t("workflow.request_edit")}
              </Link>
            </Button>
          </div>
          <PartnershipWorkflowActions
            slug={slug}
            status={partnership.status}
            editRequestStatus={partnership.editRequestStatus}
            userRole={userRole}
          />
        </div>
      </div>

      {/* Partnership Header Card */}
      <Card>
        <CardContent className="p-4 md:p-6">
          <div className="flex flex-col gap-4">
            <div className="flex items-start gap-3 md:gap-4">
              <div className="rounded-lg p-2 md:p-3 bg-muted shrink-0">
                <FileTextIcon className="h-6 w-6 md:h-8 md:w-8" />
              </div>
              <div className="flex-1 min-w-0 space-y-2">
                <h2 className="text-xl md:text-2xl font-semibold leading-tight">
                  {partnership.activityName}
                </h2>
                <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
                  <div className="flex items-center gap-1">
                    <BuildingIcon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{partnership.partner.name}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPinIcon className="h-4 w-4 shrink-0" />
                    <span>{partnership.partner.country}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <CalendarIcon className="h-4 w-4 shrink-0" />
                    <span className="text-xs md:text-sm">
                      {format(new Date(partnership.startedAt), "PP")} - {format(new Date(partnership.endedAt), "PP")}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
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
        <TabsList className="w-full justify-start overflow-x-auto">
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
            documents={partnership.documents}
            presignedUrls={presignedUrls}
            userRole={userRole}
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
