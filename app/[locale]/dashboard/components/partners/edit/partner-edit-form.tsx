"use client";

import type { ReactNode } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Form } from "@/components/ui/form";
import { AlertCircleIcon, BadgeCheckIcon, LockIcon, AlertTriangleIcon } from "lucide-react";

interface PartnerEditFormProps {
  form: any; // eslint-disable-line @typescript-eslint/no-explicit-any
  handleSubmit: (e?: React.FormEvent<HTMLFormElement>) => void;
  errors: string[];
  successMessage: string | null;
  children: ReactNode;
}

export function PartnerEditForm({
  form,
  handleSubmit,
  errors,
  successMessage,
  children,
}: PartnerEditFormProps) {
  const isAuthError = errors.some(err => 
    err.toLowerCase().includes("unauthorized") || 
    err.toLowerCase().includes("not authorized")
  );

  const isNotFoundError = errors.some(err =>
    err.toLowerCase().includes("not found")
  );

  return (
    <Form {...form}>
      <form className="space-y-2" onSubmit={handleSubmit}>
        {errors.length > 0 && (
          <Alert variant="destructive">
            {isAuthError ? (
              <>
                <LockIcon className="h-4 w-4" />
                <AlertTitle>Access Denied</AlertTitle>
                <AlertDescription>
                  {errors[0]}
                  <br />Please contact the administrator if you believe this is an error.
                </AlertDescription>
              </>
            ) : isNotFoundError ? (
              <>
                <AlertTriangleIcon className="h-4 w-4" />
                <AlertTitle>Not Found</AlertTitle>
                <AlertDescription>
                  {errors[0]}
                </AlertDescription>
              </>
            ) : (
              <>
                <AlertCircleIcon className="h-4 w-4" />
                <AlertTitle>Submission Error</AlertTitle>
                <AlertDescription>
                  {errors.length === 1 ? (
                    <p>{errors[0]}</p>
                  ) : (
                    <>
                      <p>Please check the following fields:</p>
                      <ul className="list-disc list-inside mt-2">
                        {errors.map((err, idx) => (
                          <li key={idx}>{err}</li>
                        ))}
                      </ul>
                    </>
                  )}
                </AlertDescription>
              </>
            )}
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
