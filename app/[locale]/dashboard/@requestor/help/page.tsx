import { redirect } from "next/navigation"
import { getTranslations } from "next-intl/server"

import { PageDescription } from "../../components/common/page-description"
import { HelpCenter } from "../../components/help/help-center"
import { getSessionServer } from "@/lib/auth/server"

export default async function RequestorHelpPage() {
  const session = await getSessionServer()
  if (!session?.user) {
    redirect("/login")
  }

  const t = await getTranslations("dashboard.help")

  return (
    <PageDescription title={t("title")} description={t("description")}>
      <HelpCenter role={session.user.role} />
    </PageDescription>
  )
}
