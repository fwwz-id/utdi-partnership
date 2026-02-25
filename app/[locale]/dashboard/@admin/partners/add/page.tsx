import { ArrowLeftIcon } from "lucide-react";

import { Link } from "@/i18n/navigation";

import { getCountriesName } from "@/lib/services";

import { PageDescription } from "../../../components/common/page-description";
import { getTranslations } from "next-intl/server";
import { AddPartnerForm } from "./components/add-partner-form";
import { NewPartnerFields } from "../../../components/partners/admin/new-partner-fields";
import { Button } from "@/components/ui/button";

export default async function AdminAddNewPartnerPage() {
  const t = await getTranslations("dashboard.partner.add");

  const countries = await getCountriesName();

  return (
    <>
      <Button variant="ghost" className="max-w-fit" asChild>
        <Link href="/dashboard/partners">
          <ArrowLeftIcon className="mr-2" />
          Back to Partner List
        </Link>
      </Button>
      <PageDescription
        title={t("admin.title")}
        description={t("admin.description")}
      >
        <AddPartnerForm>
          <NewPartnerFields countries={countries} />
          <div className="flex justify-end">
            <Button type="submit">Add Partner</Button>
          </div>
        </AddPartnerForm>
      </PageDescription>
    </>
  );
}
