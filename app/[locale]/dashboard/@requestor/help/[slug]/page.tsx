import { redirect } from "next/navigation"
import { getTranslations } from "next-intl/server"

import { PageDescription } from "../../../components/common/page-description"
import { HelpFeatureDetail } from "../../../components/help/help-feature-detail"
import { getSessionServer } from "@/lib/auth/server"
import { canAccessHelpFeature, isHelpFeatureSlug } from "@/lib/help/feature-guides"

type Props = {
  params: Promise<{ locale: string; slug: string }>
}

export default async function RequestorHelpFeatureDetailPage({ params }: Props) {
  const { locale, slug } = await params
  const session = await getSessionServer()

  if (!session?.user) {
    redirect("/login")
  }

  if (!isHelpFeatureSlug(slug) || !canAccessHelpFeature(slug, session.user.role)) {
    redirect(`/${locale}/unauthorized`)
  }

  const t = await getTranslations("dashboard.help")

  return (
    <PageDescription title={t("title")} description={t("description")}>
      <HelpFeatureDetail slug={slug} role={session.user.role} />
    </PageDescription>
  )
}
