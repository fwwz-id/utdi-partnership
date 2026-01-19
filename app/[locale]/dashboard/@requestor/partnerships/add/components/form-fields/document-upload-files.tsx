"use client";

import type { DefaultFormFieldsProps } from "../partnership-submission-form";

import { memo } from "react";
import { useAtom } from "jotai";

import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StepperAction } from "@/components/ui/stepper";
import {
  FieldDescription,
  FieldGroup,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dropzone,
  DropzoneContent,
  DropzoneEmptyState,
} from "@/components/ui/shadcn-io/dropzone";

import {
  DOCUMENT_TYPE_DETAILED,
  DOCUMENT_TYPE_DETAILED_KEYS,
  FIVE_MB_IN_BYTES,
  useMouSubmissionForm,
  type DocumentTypeDetailedKeys,
} from "../../hooks/usePartnershipForm";

import { submitting } from "../../atoms";

const DocumentUploadFields = ({ step }: DefaultFormFieldsProps) => {
  const form = useMouSubmissionForm();

  const [isLoading] = useAtom(submitting);

  return (
    <Card>
      <CardContent>
        <FieldGroup>
          <FieldSet>
            <FieldLegend>Upload Documents</FieldLegend>
            <FieldDescription>
              Upload the partnership document and any additional notes
            </FieldDescription>
          </FieldSet>
          <FieldGroup>
            <FormField
              control={form.control}
              name="type"
              render={({ field, fieldState }) => (
                <FormItem>
                  <FormLabel>Type of Document</FormLabel>
                  <FormControl>
                    <Select required {...field} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        {DOCUMENT_TYPE_DETAILED_KEYS.map((key) => (
                          <SelectItem key={key} value={key}>
                            {DOCUMENT_TYPE_DETAILED[key as DocumentTypeDetailedKeys]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  {fieldState.error && (
                    <FormMessage>{fieldState.error.message}</FormMessage>
                  )}
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="document"
              render={({ field, fieldState }) => (
                <FormItem>
                  <FormControl>
                    <Dropzone
                      className="hover:bg-primary/5 text-foreground hover:text-foreground"
                      onDrop={(files) => field.onChange(files)}
                      accept={{ "application/pdf": [".pdf"] }}
                      maxSize={FIVE_MB_IN_BYTES}
                      multiple={false}
                      src={field.value}
                    >
                      <DropzoneContent />
                      <DropzoneEmptyState />
                    </Dropzone>
                  </FormControl>
                  {fieldState.error && (
                    <FormMessage>{fieldState.error.message}</FormMessage>
                  )}
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Additional Notes (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Enter any additional notes regarding the partnership request"
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </FieldGroup>
        </FieldGroup>
      </CardContent>
      <CardFooter className="justify-end gap-x-2">
        <Button className="px-12 md:px-18" variant="outline" disabled={isLoading} asChild>
          <StepperAction action="dec" step={step}>
            Prev
          </StepperAction>
        </Button>
        <Button className="px-12 md:px-18" type="submit" disabled={isLoading}>
          Submit
        </Button>
      </CardFooter>
    </Card>
  );
};

export const MemoizedDocumentUploadFields = /*#__PURE__*/ memo(
  DocumentUploadFields
);
MemoizedDocumentUploadFields.displayName = "DocumentUploadFields";

