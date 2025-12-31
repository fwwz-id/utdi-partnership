"use client";

import type { ReactNode } from "react";

import z4 from "zod/v4";
import { useState } from "react";
import {
  type SubmitErrorHandler,
  useForm,
  useFormContext,
} from "react-hook-form";
import { useRouter } from "@/i18n/navigation";
import { zodResolver } from "@hookform/resolvers/zod";

import { DocumentType, PartnerCategory } from "@/prisma/generated/enums";
import { Form } from "@/components/ui/form";

import { mobilePhoneSchema } from "@/lib/isMobilePhone";
import { submitNewPartnership } from "../action";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircleIcon, BadgeCheckIcon } from "lucide-react";
import { useJotaiSubmitting } from "../hooks";

// Exported constants for use in modular field components
export const DOCUMENT_TYPE_DETAILED = {
  [DocumentType.MoU]: "MoU (Memorandum of Understanding)",
  [DocumentType.MoA]: "MoA (Memorandum of Agreement)",
  [DocumentType.IA]: "IA (Implementation of Agreement)",
  [DocumentType.PKS]: "PKS (Perjanjian Kerjasama)",
  [DocumentType.Supporting]: "Other Document",
} as const;

export const DOCUMENT_TYPE_DETAILED_KEYS = Object.keys(DOCUMENT_TYPE_DETAILED);
export type DocumentTypeDetailedKeys = keyof typeof DOCUMENT_TYPE_DETAILED;

export const FIVE_MB_IN_BYTES = 5 * 1024 * 1024;

export const FACULTIES = [
  "FTI (Faculty of Information Technology)",
  "FMB (Faculty of Management and Business)",
];

const schema = z4
  .object({
    // Basic Info
    type: z4.enum(DOCUMENT_TYPE_DETAILED_KEYS),
    title: z4
      .string()
      .min(3, { error: "Title must be at least 3 characters long" }),
    description: z4
      .string()
      .min(10, { error: "Description must be at least 10 characters long" }),

    // Partner Info
    slug: z4.string(),
    institution: z4
      .string()
      .min(3, { error: "Institution name must be at least 3 characters long" }),
    address: z4.string().min(3, {
      error: "Partner address should be at least 3 characters long",
    }),
    country: z4.string().min(2, { error: "Country must be selected" }),
    category: z4.enum(PartnerCategory, {
      error: "Partner category must be selected",
    }),
    partnerCPName: z4.string().min(3, {
      error: "Contact person name must be at least 3 characters long",
    }),
    partnerCPContact: mobilePhoneSchema,
    partnerCPPosition: z4.string(),
    partnerWebsite: z4.url().optional(),

    // Detailed Info
    activityName: z4
      .string()
      .min(3, { error: "Activity name must be at least 3 characters long" }),
    activityLocation: z4.string().min(3, {
      error: "Activity location must be at least 3 characters long",
    }),
    activityFormat: z4
      .string()
      .min(3, { error: "Activity format must be at least 3 characters long" }),
    activityOutput: z4.string().optional(),
    // scope: z4
    //   .string()
    //   .min(3, { error: "Scope must be at least 3 characters long" }),
    faculty: z4.string().min(2, { error: "Faculty must be selected" }),
    proposedAt: z4.date(),
    endedAt: z4.date(),

    // On Behalf of
    campusRepresentativeName: z4.string().min(3, {
      error: "Campus representative name must be at least 3 characters long",
    }),
    partnerRepresentativeName: z4.string().min(3, {
      error: "Partner representative name must be at least 3 characters long",
    }),
    partnerRepresentativePosition: z4.string().min(3, {
      error:
        "Partner representative job position name must be at least 3 characters long",
    }),

    // Documents
    document: z4.file().mime(["application/pdf"]).max(FIVE_MB_IN_BYTES).array(),
    notes: z4.string().optional(),
  })
  .refine((data) => data.proposedAt < data.endedAt, {
    message: "End date must be after proposed date",
  });

export type PartnershipSubmissionFormSchema = z4.infer<typeof schema>;

// Exported hook for child field components
export const useMouSubmissionForm = () =>
  useFormContext<PartnershipSubmissionFormSchema>();

export type DefaultFormFieldsProps = {
  children?: ReactNode;
  step: number;
};

export function PartnershipSubmissionForm({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      type: DocumentType.MoU,
      title: "",
      description: "",

      slug: "", // get from server-side
      institution: "",
      address: "",
      country: "",
      category: PartnerCategory.Company,
      partnerCPName: "",
      partnerCPContact: "",
      partnerCPPosition: "",
      partnerWebsite: "",

      activityName: "",
      activityLocation: "",
      activityFormat: "",
      activityOutput: "",
      // scope: "",
      faculty: "",
      proposedAt: new Date(),
      endedAt: new Date(),

      campusRepresentativeName: "",
      partnerRepresentativeName: "",
      partnerRepresentativePosition: "",
    },
  });

  const startTransition = useJotaiSubmitting();
  const [errors, setErrors] = useState<string[]>([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const onSubmit = (data: PartnershipSubmissionFormSchema) => {
    setErrors([]);
    startTransition(async () => {
      console.log("Submitting Partnership Request:", data);
      const result = await submitNewPartnership(data);

      if (result) {
        setSuccessMessage("Partnership request submitted successfully!");

        setTimeout(() => {
          router.push("/dashboard");
        }, 3000);
      }
    });
  };

  const onError: SubmitErrorHandler<PartnershipSubmissionFormSchema> = (
    error
  ) => {
    const keys = Object.keys(error);
    setErrors(
      Object.values(error).map(
        (err) => `${keys[Object.values(error).indexOf(err)]} : ${err.message}`
      )
    );
  };

  return (
    <Form {...form}>
      <form
        className="space-y-2"
        onSubmit={form.handleSubmit(onSubmit, onError)}
      >
        {errors.length > 0 && (
          <Alert variant="destructive">
            <AlertCircleIcon />
            <AlertTitle>Submission Error</AlertTitle>
            <AlertDescription>
              <p>Please check the following fields:</p>
              <ul className="list-disc list-inside">
                {errors.map((err, idx) => (
                  <li key={idx}>{err}</li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        )}
        {successMessage && (
          <Alert variant="success">
            <BadgeCheckIcon />
            <AlertTitle>Success</AlertTitle>
            <AlertDescription>{successMessage}</AlertDescription>
          </Alert>
        )}
        {children}
      </form>
    </Form>
  );
}

export {
  MemoizedDetailedInfoFields,
  MemoizedDocumentUploadFields,
  MemoizedPartnerInfoFields,
  MemoizedPartnershipInfoFields,
} from "./form-fields";
