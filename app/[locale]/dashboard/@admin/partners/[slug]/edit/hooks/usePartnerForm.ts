"use client";

import { useRouter } from "@/i18n/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm, useFormContext, type SubmitErrorHandler } from "react-hook-form";
import z4 from "zod/v4";

import { PartnerCategory, PartnerRequestStatus } from "@/prisma/generated/enums";
import { mobilePhoneSchema } from "@/lib/isMobilePhone";
import { updatePartner } from "../action";

export const PARTNER_CATEGORIES = [
  { value: PartnerCategory.Company, label: "Company" },
  { value: PartnerCategory.University, label: "University" },
  { value: PartnerCategory.Goverment, label: "Government" },
  { value: PartnerCategory.NGO, label: "NGO" },
];

export const PARTNER_REQUEST_STATUSES = [
  { value: PartnerRequestStatus.Pending, label: "Pending" },
  { value: PartnerRequestStatus.Approved, label: "Approved" },
  { value: PartnerRequestStatus.Rejected, label: "Rejected" },
];

export type PartnerCategoryType = (typeof PARTNER_CATEGORIES)[number]["value"];

const adminPartnerEditSchema = z4.object({
  name: z4
    .string()
    .min(3, { error: "Institution name must be at least 3 characters long" }),
  address: z4
    .string()
    .min(3, { error: "Address must be at least 3 characters long" }),
  country: z4.string().min(2, { error: "Country must be selected" }),
  category: z4.enum(PartnerCategory, {
    error: "Partner category must be selected",
  }),
  about: z4
    .string()
    .min(10, { error: "Description must be at least 10 characters long" }),
  cpName: z4
    .string()
    .min(3, { error: "Contact person name must be at least 3 characters long" }),
  cpPosition: z4
    .string()
    .min(2, { error: "Position must be at least 2 characters long" }),
  cpEmail: z4
    .email({ error: "Invalid email address" }),
  cpPhoneNumber: mobilePhoneSchema,
  website: z4.string().url({ error: "Invalid URL" }).optional().or(z4.literal("")),
  requestStatus: z4.nativeEnum(PartnerRequestStatus).optional(),
});

export type AdminPartnerEditFormSchema = z4.infer<typeof adminPartnerEditSchema>;

export const usePartnerFormContext = () =>
  useFormContext<AdminPartnerEditFormSchema>();

export function usePartnerEditForm(
  partnerSlug: string,
  initialValues: AdminPartnerEditFormSchema
) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [errors, setErrors] = useState<string[]>([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [pendingData, setPendingData] = useState<AdminPartnerEditFormSchema | null>(null);

  const form = useForm<AdminPartnerEditFormSchema>({
    resolver: zodResolver(adminPartnerEditSchema),
    defaultValues: initialValues,
  });

  const onSubmit = (data: AdminPartnerEditFormSchema) => {
    setErrors([]);
    setPendingData(data);
    setShowConfirmation(true);
  };

  const handleConfirmUpdate = () => {
    if (!pendingData) return;

    setShowConfirmation(false);
    startTransition(async () => {
      try {
        const result = await updatePartner(partnerSlug, pendingData);

        if (result) {
          setSuccessMessage("Partner updated successfully!");
          setTimeout(() => {
            router.push("/dashboard/partners");
          }, 2000);
        }
      } catch (err) {
        console.error("Error updating partner:", err);
        const errorMessage = err instanceof Error ? err.message : "Failed to update partner. Please try again.";
        setErrors([errorMessage]);
      }
    });
  };

  const handleCancelConfirmation = () => {
    setShowConfirmation(false);
    setPendingData(null);
  };

  const onError: SubmitErrorHandler<AdminPartnerEditFormSchema> = (error) => {
    const keys = Object.keys(error);
    setErrors(
      Object.values(error).map(
        (err) => `${keys[Object.values(error).indexOf(err)]} : ${err.message}`
      )
    );
  };

  const handleSubmit = form.handleSubmit(onSubmit, onError);

  return {
    form,
    handleSubmit,
    errors,
    successMessage,
    isPending,
    showConfirmation,
    handleConfirmUpdate,
    handleCancelConfirmation,
  };
}
