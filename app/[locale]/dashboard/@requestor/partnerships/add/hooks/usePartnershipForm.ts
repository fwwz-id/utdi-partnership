"use client";

import { useRouter } from "@/i18n/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { type SubmitErrorHandler, useForm, useFormContext } from "react-hook-form";
import z4 from "zod/v4";

import { mobilePhoneSchema } from "@/lib/isMobilePhone";
import { DocumentType, PartnerCategory } from "@/prisma/generated/enums";

import { submitNewPartnership } from "../action";
import { useSubmitting } from "./useSubmitting";

export const DOCUMENT_TYPE_DETAILED = {
  [DocumentType.MoU]: "MoU (Memorandum of Understanding)",
  [DocumentType.MoA]: "MoA (Memorandum of Agreement)",
  [DocumentType.IA]: "IA (Implementation of Agreement)",
  [DocumentType.PKS]: "PKS (Perjanjian Kerjasama)",
  [DocumentType.Supporting]: "Other Document",
} as const;

export type DocumentTypeDetailedKeys = keyof typeof DOCUMENT_TYPE_DETAILED;
export const DOCUMENT_TYPE_DETAILED_KEYS = Object.keys(
  DOCUMENT_TYPE_DETAILED
) as DocumentTypeDetailedKeys[];

export const FIVE_MB_IN_BYTES = 5 * 1024 * 1024;

export const FACULTIES = [
  "FTI (Faculty of Information Technology)",
  "FMB (Faculty of Management and Business)",
];

const schema = z4
  .object({
    type: z4.enum(DOCUMENT_TYPE_DETAILED_KEYS as [DocumentTypeDetailedKeys, ...DocumentTypeDetailedKeys[]]),
    title: z4
      .string()
      .min(3, { error: "Title must be at least 3 characters long" }),
    description: z4
      .string()
      .min(10, { error: "Description must be at least 10 characters long" }),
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
    faculty: z4.string().min(2, { error: "Faculty must be selected" }),
    proposedAt: z4.date(),
    endedAt: z4.date(),
    campusRepresentativeName: z4.string().min(3, {
      error: "Campus representative name must be at least 3 characters long",
    }),
    partnerRepresentativeName: z4.string().min(3, {
      error: "Partner representative name must be at least 3 characters long",
    }),
    partnerRepresentativePosition: z4.string().min(3, {
      error: "Partner representative job position name must be at least 3 characters long",
    }),
    documents: z4
      .array(
        z4.object({
          type: z4.enum(DOCUMENT_TYPE_DETAILED_KEYS as [DocumentTypeDetailedKeys, ...DocumentTypeDetailedKeys[]]),
          file: z4.instanceof(File)
            .refine((file) => file.type === "application/pdf", {
              message: "File must be a PDF",
            })
            .refine((file) => file.size <= FIVE_MB_IN_BYTES, {
              message: "File size must be less than 5MB",
            })
            .optional(),
          driveFileUrl: z4.string().optional().or(z4.literal("")),
        })
      )
      .min(1, { error: "At least one document is required" })
      .max(5, { error: "Maximum 5 documents allowed" })
      .refine(
        (docs) => {
          const types = docs.map(d => d.type);
          return types.length === new Set(types).size;
        },
        { 
          message: "Each document must have a unique type. You cannot add multiple documents of the same type.",
          path: ["root"],
        }
      )
      .refine(
        (docs) => {
          return docs.every(
            (doc) => doc.file instanceof File || Boolean(doc.driveFileUrl?.trim())
          );
        },
        { 
          message: "All documents must have a file uploaded or a Google Drive URL/ID",
          path: ["root"],
        }
      ),
    notes: z4.string().optional(),
  })
  .refine((data) => data.proposedAt < data.endedAt, {
    message: "End date must be after proposed date",
  });

export type PartnershipSubmissionFormSchema = z4.infer<typeof schema>;

export const useMouSubmissionForm = () =>
  useFormContext<PartnershipSubmissionFormSchema>();

export function usePartnershipForm() {
  const router = useRouter();
  const startTransition = useSubmitting();
  const [errors, setErrors] = useState<string[]>([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const form = useForm<PartnershipSubmissionFormSchema>({
    resolver: zodResolver(schema),
    defaultValues: {
      type: DocumentType.MoU,
      title: "",
      description: "",
      slug: "",
      institution: "",
      address: "",
      country: "",
      category: PartnerCategory.Company,
      partnerCPName: "",
      partnerCPContact: "",
      partnerCPPosition: "",
      // don't use undefined, you'll get error of change an uncontrolled to controlled input.
      partnerWebsite: "",
      activityName: "",
      activityLocation: "",
      activityFormat: "",
      activityOutput: "",
      faculty: "",
      proposedAt: new Date(),
      endedAt: new Date(),
      campusRepresentativeName: "",
      partnerRepresentativeName: "",
      partnerRepresentativePosition: "",
      documents: [],
    },
  });

  const onSubmit = (data: PartnershipSubmissionFormSchema) => {
    setErrors([]);
    startTransition(async () => {
      try {
        const result = await submitNewPartnership(data);

        if (result) {
          setSuccessMessage("Partnership request submitted successfully!");
          setTimeout(() => {
            router.push("/dashboard");
          }, 3000);
        }
      } catch (error) {
        const err = error instanceof Error ? error : new Error("An unexpected error occurred");
        setErrors([err.message]);
      }
    });
  };

  const onError: SubmitErrorHandler<PartnershipSubmissionFormSchema> = (
    error
  ) => {
    const errorMessages: string[] = [];
    
    Object.entries(error).forEach(([key, err]) => {
      if (key === "documents" && err.root) {
        errorMessages.push(err.root.message || "Document validation error");
      } else if (err.message) {
        errorMessages.push(`${key}: ${err.message}`);
      }
    });
    
    setErrors(errorMessages);
  };

  const handleSubmit = form.handleSubmit(onSubmit, onError);

  return { form, handleSubmit, errors, successMessage };
}
