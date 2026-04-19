import { notFound } from "next/navigation"
import { getTranslations } from "next-intl/server"
import {
  ArrowLeftIcon,
  Building2,
  Calendar,
  FileText,
  Hash,
  MapPin,
} from "lucide-react"
import { Link } from "@/i18n/navigation"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  getPublicMouBySlug,
  type PublicMouSummary,
} from "@/lib/public/queries"

type Props = {
  params: Promise<{ slug: string; locale: string }>
}

function statusBadgeClass(status: PublicMouSummary["status"]) {
  switch (status) {
    case "Active":
      return "bg-status-success text-status-success-foreground hover:bg-status-success"
    case "Will Expire":
      return "bg-status-warning text-status-warning-foreground hover:bg-status-warning"
    case "Expired":
      return "bg-status-error text-status-error-foreground hover:bg-status-error"
    case "Draft":
      return "bg-status-neutral text-status-neutral-foreground hover:bg-status-neutral"
    default:
      return "bg-status-neutral text-status-neutral-foreground hover:bg-status-neutral"
  }
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const row = await getPublicMouBySlug(slug)
  if (!row) {
    return { title: "MoU" }
  }
  return {
    title: `${row.title} — MoU`,
    description: `${row.partnerInstitution} · ${row.country}`,
  }
}

export default async function PublicMouDetailPage({ params }: Props) {
  const { slug } = await params
  const t = await getTranslations("mou_detail")
  const tPub = await getTranslations("mou_detail.public_summary")
  const mou = await getPublicMouBySlug(slug)

  if (!mou) {
    notFound()
  }

  const statusClass = statusBadgeClass(mou.status)

  return (
    <div className="min-h-screen bg-linear-to-br from-primary/5 via-background to-secondary/5">
      <div className="container mx-auto max-w-7xl px-4 py-8">
        <nav className="mb-6">
          <Button variant="ghost" className="max-w-fit" asChild>
            <Link href="/mou">
              <ArrowLeftIcon className="mr-2 h-4 w-4" />
              {t("back_to_list")}
            </Link>
          </Button>
        </nav>

        <div className="relative mb-8 overflow-hidden rounded-2xl border border-primary/20 bg-linear-to-br from-primary via-primary/95 to-primary/90 p-8 shadow-2xl md:p-12">
          <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="flex flex-1 items-start gap-4">
              <div className="rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm">
                <FileText className="h-10 w-10 text-secondary" />
              </div>
              <div>
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm text-white/80">
                    {mou.mouNumber}
                  </span>
                  <Badge className="border-white/20 bg-white/10 text-white hover:bg-white/20">
                    {mou.type}
                  </Badge>
                </div>
                <h1 className="mb-3 text-3xl font-bold text-white md:text-4xl">
                  {mou.title}
                </h1>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className={statusClass}>{mou.status}</Badge>
                  <Link
                    href={`/partners/${mou.partnerSlug}`}
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-white/10 px-3 py-1 text-sm text-white hover:bg-white/20"
                  >
                    <Building2 className="h-3.5 w-3.5 shrink-0" />
                    {mou.partnerInstitution}
                  </Link>
                  <Badge className="border-secondary/30 bg-secondary/20 text-secondary hover:bg-secondary/30">
                    <MapPin className="mr-1.5 h-3.5 w-3.5" />
                    {mou.country}
                  </Badge>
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
                  <Hash className="h-5 w-5 text-white" />
                </div>
                <h2 className="text-2xl font-bold">{tPub("title")}</h2>
              </div>
              <dl className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <dt className="mb-1 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    {t("quick_info.valid_period")}
                  </dt>
                  <dd className="text-foreground">
                    {mou.startDate} — {mou.endDate}
                  </dd>
                </div>
                <div>
                  <dt className="mb-1 text-sm font-semibold text-muted-foreground">
                    {t("document_data.document_type")}
                  </dt>
                  <dd>
                    <Badge variant="outline">{mou.type}</Badge>
                  </dd>
                </div>
                <div>
                  <dt className="mb-1 text-sm font-semibold text-muted-foreground">
                    {t("quick_info.partner")}
                  </dt>
                  <dd>
                    <Link
                      href={`/partners/${mou.partnerSlug}`}
                      className="text-primary font-medium hover:underline"
                    >
                      {mou.partnerInstitution}
                    </Link>
                  </dd>
                </div>
                <div>
                  <dt className="mb-1 text-sm font-semibold text-muted-foreground">
                    {t("quick_info.country")}
                  </dt>
                  <dd className="text-foreground">{mou.country}</dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border border-primary/10 bg-card p-6 shadow-lg">
              <p className="text-muted-foreground mb-4 text-sm leading-relaxed">
                {tPub("dashboard_hint")}
              </p>
              <Button asChild className="w-full">
                <Link href={`/dashboard/partnerships/${mou.id}`}>
                  {tPub("open_dashboard")}
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
