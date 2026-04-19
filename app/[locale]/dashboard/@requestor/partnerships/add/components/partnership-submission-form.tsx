"use client";

import type { ReactNode } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Form } from "@/components/ui/form";
import { AlertCircleIcon, BadgeCheckIcon } from "lucide-react";

import { usePartnershipForm } from "../hooks/usePartnershipForm";
import type { PartnershipSubmissionFormSchema } from "../hooks/usePartnershipForm";

export type DefaultFormFieldsProps = {
  children?: ReactNode;
  step: number;
};

export function PartnershipSubmissionForm({
  children,
  options,
}: {
  children: ReactNode;
  options?: {
    initialValues?: Partial<PartnershipSubmissionFormSchema>
    onSubmitAction?: (data: PartnershipSubmissionFormSchema) => Promise<unknown>
    successMessage?: string
    redirectTo?: string
  }
}) {
  const { form, handleSubmit, errors, successMessage } = usePartnershipForm(options);

  return (
    <Form {...form}>
      <form className="space-y-2" onSubmit={handleSubmit}>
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
