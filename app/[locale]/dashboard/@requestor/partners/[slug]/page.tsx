import { ArrowLeftIcon, PencilIcon, Building2Icon } from "lucide-react"
import { getTranslations } from "next-intl/server"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Link } from "@/i18n/navigation"
import { getSessionServer } from "@/lib/auth/server"
import { OverviewTab } from "@/app/[locale]/dashboard/components/partners/detail/overview-tab"
import { MousTab } from "@/app/[locale]/dashboard/components/partners/detail/mous-tab"
import { ActivitiesTab } from "@/app/[locale]/dashboard/components/partners/detail/activities-tab"
import { getPartnerDetails } from "@/app/[locale]/dashboard/@requestor/partners/action"
import { notFound } from "next/navigation"
import type { Partner, Partnership, Document, User } from "@/prisma/generated/client"

type PartnerDetailPageProps = {
  params: Promise<{ locale: string; slug: string }>
}

export default async function RequestorPartnerDetailPage({
  params,
}: PartnerDetailPageProps) {
  const { slug } = await params
  const session = await getSessionServer()
  const t = await getTranslations("dashboard.partner")

  if (!session?.user || session.user.role !== "Requestor") {
    throw new Error("Unauthorized")
  }

  let partnerData: (Partner & {
    partnerships: (Partnership & { 
      documents: Document[]
      requestor: User
    })[]
    requestor: User
  })
  try {
    partnerData = await getPartnerDetails(slug)
  } catch {
    notFound()
  }

  const categoryLabel =
    partnerData.category === "University" ? "University" : "Company"

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <Button variant="ghost" className="max-w-fit mb-4" asChild>
            <Link href="/dashboard/partners">
              <ArrowLeftIcon className="mr-2 h-4 w-4" />
              {t("detail.back_to_list")}
            </Link>
          </Button>

          <div className="space-y-2">
            <div className="flex items-start gap-4">
              <div className="rounded-lg p-3">
                <Building2Icon className="h-8 w-8" />
              </div>
              <div className="space-y-2">
                <h1 className="text-3xl font-bold">{partnerData.name}</h1>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{categoryLabel}</Badge>
                  <span className="text-sm text-muted-foreground">
                    📍 {partnerData.country}
                  </span>
                </div>
              </div>
              <div className="ml-auto">
                <Badge
                  variant="outline"
                  className={
                    partnerData.requestStatus === "Approved"
                      ? "bg-status-success text-status-success-foreground"
                      : partnerData.requestStatus === "Rejected"
                        ? "bg-status-error text-status-error-foreground"
                        : "bg-muted text-muted-foreground"
                  }
                >
                  {partnerData.requestStatus}
                </Badge>
              </div>
            </div>
          </div>
        </div>

        {partnerData.requestorId === session.user.id && (
          <Button asChild className="gap-2">
            <Link href={`/dashboard/partners/${slug}/edit`}>
              <PencilIcon className="h-4 w-4" />
              {t("detail.edit_partner")}
            </Link>
          </Button>
        )}
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">{t("detail.tabs.overview")}</TabsTrigger>
          <TabsTrigger value="mous">
            {t("detail.tabs.mous")} ({partnerData.partnerships.length})
          </TabsTrigger>
          <TabsTrigger value="activities">
            {t("detail.tabs.activities")} ({partnerData.partnerships.length})
          </TabsTrigger>
        </TabsList>

        <div className="mt-6">
          <TabsContent value="overview" className="space-y-4">
            <OverviewTab
              partner={{
                address: partnerData.address,
                website: partnerData.website || "",
                cpName: partnerData.cpName,
                cpPosition: partnerData.cpPosition,
                cpEmail: partnerData.cpEmail,
                cpPhoneNumber: partnerData.cpPhoneNumber,
                about: partnerData.about,
                requestStatus: null,
              }}
              isAdmin={false}
            />
          </TabsContent>

          <TabsContent value="mous" className="space-y-4">
            <MousTab partnerships={partnerData.partnerships} />
          </TabsContent>

          <TabsContent value="activities" className="space-y-4">
            <ActivitiesTab partnerships={partnerData.partnerships} />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  )
}
