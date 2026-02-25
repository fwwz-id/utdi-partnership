import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { getCountriesName } from "@/lib/services";
import { PageDescription } from "../../../../components/common/page-description";
import { getPartnerById } from "./action";
import { PartnerEditPageClient } from "./page-client";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function RequestorPartnerEditPage({ params }: Props) {
  const { slug } = await params;

  const partner = await getPartnerById(slug);
  if (!partner) {
    notFound();
  }

  const t = await getTranslations("dashboard.partner.edit");
  const countries = await getCountriesName();

  return (
    <>
      <Button variant="ghost" className="max-w-fit" asChild>
        <Link href="/dashboard/partners">
          <ArrowLeftIcon className="mr-2" />
          {t("back_to_list")}
        </Link>
      </Button>

      <PageDescription
        title={t("requestor.title")}
        description={t("requestor.description")}
      >
        <PartnerEditPageClient
          partnerSlug={slug}
          partner={partner}
          countries={countries}
        />
      </PageDescription>
    </>
  );
}
