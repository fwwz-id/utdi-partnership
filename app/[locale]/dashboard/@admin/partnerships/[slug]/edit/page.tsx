import { notFound } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Link } from "@/i18n/navigation"
import { getTranslations } from "next-intl/server"

import { getPartnershipDetails } from "../../action"
import { PartnershipEditForm } from "@/app/[locale]/dashboard/components/partnerships/edit/partnership-edit-form"

type Props = {
  params: Promise<{ slug: string }>
}

export default async function AdminPartnershipEditPage({ params }: Props) {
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
        <h1 className="text-3xl font-bold">Edit partnership</h1>
        <p className="text-muted-foreground">
          Update the partnership details for review.
        </p>
      </div>

      <PartnershipEditForm
        mode="direct"
        partnership={{
          slug: partnership.slug,
          activityName: partnership.activityName,
          activityLocation: partnership.activityLocation,
          activityFormat: partnership.activityFormat,
          activityOutput: partnership.activityOutput,
          faculty: partnership.faculty,
          campusRepresentativeName: partnership.campusRepresentativeName,
          partnerRepresentativeName: partnership.partnerRepresentativeName,
          partnerRepresentativePosition: partnership.partnerRepresentativePosition,
        }}
      />
    </div>
  )
}
