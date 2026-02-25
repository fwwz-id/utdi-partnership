"use client";

import type { ReactNode } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Form } from "@/components/ui/form";
import { AlertCircleIcon, BadgeCheckIcon } from "lucide-react";

import { usePartnershipForm } from "@/app/[locale]/dashboard/@requestor/partnerships/add/hooks/usePartnershipForm";

export type DefaultFormFieldsProps = {
  children?: ReactNode;
  step: number;
};

export function PartnershipSubmissionForm({
  children,
}: {
  children: ReactNode;
}) {
  const { form, handleSubmit, errors, successMessage } = usePartnershipForm();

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
                {errors.map((err: string, idx: number) => (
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
} from "@/app/[locale]/dashboard/@requestor/partnerships/add/components/form-fields";
