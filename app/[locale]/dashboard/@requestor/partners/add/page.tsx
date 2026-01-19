import { getCountriesName } from "@/lib/services";

import { PageDescription } from "../../../components/common/page-description";
import { getTranslations } from "next-intl/server";
import { AddPartnerForm } from "./components/add-partner-form";
import { NewPartnerFields } from "../../../components/partners/requestor/new-partner-fields";
import { Button } from "@/components/ui/button";

export default async function AddNewPartnerPage() {
  const t = await getTranslations("dashboard.partner.add");

  const countries = await getCountriesName();

  return (
    <PageDescription
      title={t("requestor.title")}
      description={t("requestor.description")}
    >
      <AddPartnerForm>
        <NewPartnerFields countries={countries} />
        <div className="flex justify-end">
          <Button type="submit">Submit Partner</Button>
        </div>
      </AddPartnerForm>
    </PageDescription>
  );
}
