import { notFound } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Link } from "@/i18n/navigation"
import { getTranslations } from "next-intl/server"

import { getPartnershipDetails } from "../../action"
import { EditRequestFormClient } from "./request-edit-form-client"

type Props = {
  params: Promise<{ slug: string }>
}

export default async function RequestorPartnershipEditPage({ params }: Props) {
  const { slug } = await params
  const t = await getTranslations("dashboard.partnership.detail")

  const partnership = await getPartnershipDetails(slug).catch(() => null)

  if (!partnership) {
    notFound()
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" className="max-w-fit" asChild>
        <Link href={`/dashboard/partnerships/${slug}`}>
          <ArrowLeftIcon className="mr-2" />
          {t("back_to_list")}
        </Link>
      </Button>

      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Request partnership changes</h1>
        <p className="text-muted-foreground">
          Propose full edits including partner and documents. Admin/moderator will review before applying.
        </p>
      </div>

      <EditRequestFormClient
        slug={slug}
        initialValues={{
          slug: partnership.partner.slug,
          institution: partnership.partner.name,
          address: partnership.partner.address,
          country: partnership.partner.country,
          category: partnership.partner.category,
          partnerCPName: partnership.partner.cpName,
          partnerCPContact: partnership.partner.cpPhoneNumber,
          partnerCPPosition: partnership.partner.cpPosition,
          partnerWebsite: partnership.partner.website ?? "",
          title: partnership.activityName,
          description:
            partnership.activityOutput ||
            "—",
          activityName: partnership.activityName,
          activityLocation: partnership.activityLocation || "",
          activityFormat: partnership.activityFormat || "",
          activityCategory: partnership.activityCategory ?? "",
          activityOutput: partnership.activityOutput || "—",
          faculty: partnership.faculty,
          proposedAtIso: partnership.startedAt.toISOString(),
          endedAtIso: partnership.endedAt.toISOString(),
          campusRepresentativeName: partnership.campusRepresentativeName,
          partnerRepresentativeName: partnership.partnerRepresentativeName,
          partnerRepresentativePosition:
            partnership.partnerRepresentativePosition,
          documents: partnership.documents.map((document) => ({
            type: document.type,
            officialNumber: document.officialNumber ?? "",
            existingDocumentId: document.id,
            existingFilename: document.filename,
          })),
        }}
      />
    </div>
  )
}
