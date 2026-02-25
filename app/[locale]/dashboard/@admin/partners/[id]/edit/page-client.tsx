"use client";

import { Button } from "@/components/ui/button";
import { CountryName } from "@/lib/services";
import { PartnerEditForm } from "../../../../components/partners/edit/partner-edit-form";
import { AdminPartnerEditFields } from "../../../../components/partners/edit/admin-partner-edit-fields";
import { usePartnerEditForm, type AdminPartnerEditFormSchema } from "./hooks/usePartnerForm";

type PartnerData = {
  id: string;
  slug: string;
  name: string;
  address: string;
  country: string;
  category: string;
  about: string;
  cpName: string;
  cpPosition: string;
  cpEmail: string;
  cpPhoneNumber: string;
  website: string | null;
  requestorId: string;
  requestStatus: string;
};

type AdminPartnerEditPageClientProps = {
  partnerId: string;
  partner: PartnerData;
  countries: CountryName[];
};

export function AdminPartnerEditPageClient({
  partnerId,
  partner,
  countries,
}: AdminPartnerEditPageClientProps) {
  const initialValues: AdminPartnerEditFormSchema = {
    name: partner.name,
    address: partner.address,
    country: partner.country,
    category: partner.category as AdminPartnerEditFormSchema["category"],
    about: partner.about,
    cpName: partner.cpName,
    cpPosition: partner.cpPosition,
    cpEmail: partner.cpEmail,
    cpPhoneNumber: partner.cpPhoneNumber,
    website: partner.website || "",
    requestStatus: partner.requestStatus as AdminPartnerEditFormSchema["requestStatus"],
  };

  const { form, handleSubmit, errors, successMessage, isPending } =
    usePartnerEditForm(partnerId, initialValues);

  return (
    <PartnerEditForm
      form={form as any} // eslint-disable-line @typescript-eslint/no-explicit-any
      handleSubmit={handleSubmit}
      errors={errors}
      successMessage={successMessage}
    >
      <AdminPartnerEditFields countries={countries} />
      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Updating..." : "Update Partner"}
        </Button>
      </div>
    </PartnerEditForm>
  );
}
