"use client";

import { useRouter } from "@/i18n/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { addYears } from "date-fns";
import { useState } from "react";
import { type SubmitErrorHandler, useForm, useFormContext } from "react-hook-form";
import z4 from "zod/v4";

import { isAllowedDocumentMimeType } from "@/lib/document-security";
import { mobilePhoneSchema } from "@/lib/isMobilePhone";
import {
  DocumentType,
  PartnerCategory,
  PartnershipActivityCategory,
} from "@/prisma/generated/enums";

export const PARTNERSHIP_ACTIVITY_CATEGORY_LABELS: Record<
  PartnershipActivityCategory,
  string
> = {
  [PartnershipActivityCategory.StudentExchange]: "Student exchange",
  [PartnershipActivityCategory.JointResearch]: "Joint research",
  [PartnershipActivityCategory.GuestLecture]: "Guest lecture",
  [PartnershipActivityCategory.Internship]: "Internship",
  [PartnershipActivityCategory.Workshop]: "Workshop",
  [PartnershipActivityCategory.Conference]: "Conference",
  [PartnershipActivityCategory.Other]: "Other",
};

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
    partnerWebsite: z4.string().url({ error: "Invalid URL" }).optional().or(z4.literal("")),
    activityName: z4
      .string()
      .min(3, { error: "Activity name must be at least 3 characters long" }),
    activityLocation: z4.string().min(3, {
      error: "Activity location must be at least 3 characters long",
    }),
    activityFormat: z4
      .string()
      .min(3, { error: "Activity format must be at least 3 characters long" }),
    activityCategory: z4
      .union([
        z4.nativeEnum(PartnershipActivityCategory),
        z4.literal(""),
      ])
      .optional(),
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
          officialNumber: z4
            .string()
            .max(191, { error: "Official number is too long" })
            .optional()
            .or(z4.literal("")),
          existingDocumentId: z4.string().optional(),
          existingFilename: z4.string().optional(),
          file: z4.instanceof(File)
            .refine((file) => isAllowedDocumentMimeType(file.type), {
              message: "File must be a PDF or an image",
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
            (doc) =>
              doc.file instanceof File ||
              Boolean(doc.driveFileUrl?.trim()) ||
              Boolean(doc.existingDocumentId?.trim())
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

type UsePartnershipFormOptions = {
  initialValues?: Partial<PartnershipSubmissionFormSchema>
  onSubmitAction?: (data: PartnershipSubmissionFormSchema) => Promise<unknown>
  successMessage?: string
  redirectTo?: string
}

export function usePartnershipForm(options?: UsePartnershipFormOptions) {
  const router = useRouter();
  const startTransition = useSubmitting();
  const [errors, setErrors] = useState<string[]>([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const onSubmitAction = options?.onSubmitAction ?? submitNewPartnership
  const successText =
    options?.successMessage ?? "Partnership request submitted successfully!"
  const redirectTo = options?.redirectTo ?? "/dashboard"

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
      activityCategory: "",
      activityOutput: "",
      faculty: "",
      proposedAt: new Date(),
      endedAt: addYears(new Date(), 1),
      campusRepresentativeName: "",
      partnerRepresentativeName: "",
      partnerRepresentativePosition: "",
      documents: [],
      ...options?.initialValues,
    },
  });

  const onSubmit = (data: PartnershipSubmissionFormSchema) => {
    setErrors([]);
    startTransition(async () => {
      try {
        const result = await onSubmitAction(data);

        if (result) {
          setSuccessMessage(successText);
          setTimeout(() => {
            router.push(redirectTo);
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
