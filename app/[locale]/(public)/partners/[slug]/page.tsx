import { notFound } from "next/navigation"
import { getTranslations } from "next-intl/server"
import {
  ArrowLeftIcon,
  Building2,
  CheckCircle2,
  FileText,
  MapPin,
} from "lucide-react"
import { Link } from "@/i18n/navigation"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Partner } from "@/definitions/partner"
import { getPublicPartnerBySlug } from "@/lib/public/queries"
import { PartnerContactCard } from "../_detail/partner-contact-card"
import { PartnerLocationCard } from "../_detail/partner-location-card"

type Props = {
  params: Promise<{ slug: string; locale: string }>
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const row = await getPublicPartnerBySlug(slug)
  if (!row) {
    return { title: "Partner" }
  }
  return {
    title: `${row.name} — Partners`,
    description: row.about.slice(0, 160),
  }
}

export default async function PublicPartnerDetailPage({ params }: Props) {
  const { slug } = await params
  const t = await getTranslations("partner_detail")
  const row = await getPublicPartnerBySlug(slug)

  if (!row) {
    notFound()
  }

  const partner: Partner = {
    id: row.id,
    name: row.name,
    category: row.category,
    country: row.country,
    address: row.address,
    website: row.website ?? undefined,
    about: row.about,
    cpName: row.cpName,
    cpPosition: row.cpPosition,
    cpEmail: row.cpEmail,
    cpPhoneNumber: row.cpPhoneNumber,
    mous: row.mous,
    status: "Aktif",
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-primary/5 via-background to-secondary/5">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <nav className="mb-6">
          <Button variant="ghost" className="max-w-fit" asChild>
            <Link href="/partners">
              <ArrowLeftIcon className="mr-2 h-4 w-4" />
              {t("back_to_list")}
            </Link>
          </Button>
        </nav>

        <div className="relative overflow-hidden bg-linear-to-br from-primary via-primary/95 to-primary/90 rounded-2xl border border-primary/20 p-8 md:p-12 mb-8 shadow-2xl">
          <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="flex flex-1 items-start gap-4">
              <div className="rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm">
                <Building2 className="h-10 w-10 text-secondary" />
              </div>
              <div>
                <h1 className="mb-3 text-3xl font-bold text-white md:text-5xl">
                  {partner.name}
                </h1>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="border-chart-2/30 bg-chart-2/20 text-chart-2 backdrop-blur-sm hover:bg-chart-2/30">
                    <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                    {t("status.active")}
                  </Badge>
                  <Badge className="border-white/20 bg-white/10 text-white hover:bg-white/20">
                    <Building2 className="mr-1.5 h-3.5 w-3.5" />
                    {partner.category}
                  </Badge>
                  <Badge className="border-secondary/30 bg-secondary/20 text-secondary hover:bg-secondary/30">
                    <MapPin className="mr-1.5 h-3.5 w-3.5" />
                    {partner.country}
                  </Badge>
                  {partner.mous != null && partner.mous > 0 && (
                    <Badge variant="outline" className="border-white/30 text-white">
                      <FileText className="mr-1.5 h-3.5 w-3.5" />
                      {partner.mous} MoU
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="rounded-2xl border border-primary/10 bg-card p-8 shadow-lg">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-linear-to-br from-primary to-primary/80 p-2 shadow-lg">
                  <FileText className="h-5 w-5 text-white" />
                </div>
                <h2 className="text-2xl font-bold">{t("sections.about")}</h2>
              </div>
              <p className="text-muted-foreground text-base leading-relaxed">
                {partner.about}
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <PartnerContactCard partner={partner} />
            <PartnerLocationCard partner={partner} />
          </div>
        </div>
      </div>
    </div>
  )
}
