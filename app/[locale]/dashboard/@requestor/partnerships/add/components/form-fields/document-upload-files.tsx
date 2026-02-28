"use client";

import type { DefaultFormFieldsProps } from "../partnership-submission-form";

import { memo, useState, useEffect } from "react";
import { useAtom } from "jotai";
import { Plus, Trash2, FolderOpen } from "lucide-react";
import { useFieldArray } from "react-hook-form";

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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
import { useGooglePicker } from "../../use-google-picker";
import { getPickerConfig } from "../../get-picker-config";
import { getGoogleAccessToken } from "../../action";

import { submitting } from "../../atoms";

const DocumentUploadFields = ({ step }: DefaultFormFieldsProps) => {
  const form = useMouSubmissionForm();
  const [isLoading] = useAtom(submitting);
  const [pickerLoading, setPickerLoading] = useState(false);
  const [pickerConfig, setPickerConfig] = useState<{ apiKey: string; clientId: string } | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  useEffect(() => {
    // Load picker config and access token on mount
    const loadConfig = async () => {
      try {
        const config = await getPickerConfig();
        setPickerConfig(config);
        
        // Get Google access token for current user
        const token = await getGoogleAccessToken();
        setAccessToken(token);
      } catch (error) {
        console.error("Failed to load picker config:", error);
      }
    };
    loadConfig();
  }, []);

  const { openPicker } = useGooglePicker({
    apiKey: pickerConfig?.apiKey || "",
    clientId: pickerConfig?.clientId || "",
    accessToken: accessToken || "",
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "documents",
  });

  const handleAddDocument = () => {
    append({
      type: "MoU" as DocumentTypeDetailedKeys,
      file: undefined,
      driveFileUrl: "",
    });
  };

  const handlePickFromDrive = async (index: number) => {
    setPickerLoading(true);
    try {
      await openPicker((file) => {
        // Set the Drive file ID to the form field
        form.setValue(`documents.${index}.driveFileUrl`, file.id);
        setPickerLoading(false);
      });
    } catch (error) {
      console.error("Error picking from Drive:", error);
      setPickerLoading(false);
    }
  };

  return (
    <Card>
      <CardContent>
        <FieldGroup>
          <FieldSet>
            <FieldLegend>Upload Documents</FieldLegend>
            <FieldDescription>
              Upload the partnership documents and any additional notes. You can add up to 5 documents of different types.
            </FieldDescription>
          </FieldSet>
          <FieldGroup>
            {/* Documents Array */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <FormLabel className="text-base font-semibold">
                  Partnership Documents
                </FormLabel>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddDocument}
                  disabled={fields.length >= 5}
                  className="gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Add Document
                </Button>
              </div>

              {fields.length === 0 ? (
                <Alert className="border-blue-200 bg-blue-50">
                  <AlertDescription className="text-sm text-blue-800">
                    Please add at least one document to proceed with your partnership request.
                  </AlertDescription>
                </Alert>
              ) : (
                fields.map((field, index) => (
                  <div
                    key={field.id}
                    className="flex gap-3 rounded-lg border border-gray-200 bg-gray-50 p-4"
                  >
                    <div className="flex-1 space-y-3">
                      {/* Document Type Select */}
                      <FormField
                        control={form.control}
                        name={`documents.${index}.type`}
                        render={({ field: selectField, fieldState }) => (
                          <FormItem>
                            <FormLabel className="text-sm">
                              Document Type
                            </FormLabel>
                            <Select
                              value={selectField.value}
                              onValueChange={selectField.onChange}
                            >
                              <FormControl>
                                <SelectTrigger className="h-9">
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {DOCUMENT_TYPE_DETAILED_KEYS.map((type) => (
                                  <SelectItem key={type} value={type}>
                                    {DOCUMENT_TYPE_DETAILED[type]}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            {fieldState.error && (
                              <FormMessage>{fieldState.error.message}</FormMessage>
                            )}
                          </FormItem>
                        )}
                      />

                      {/* File Upload */}
                      <FormField
                        control={form.control}
                        name={`documents.${index}.file`}
                        render={({ field: fileField, fieldState }) => (
                          <FormItem>
                            <FormLabel className="text-sm">PDF File</FormLabel>
                            <FormControl>
                              <Dropzone
                                key={fileField.value instanceof File ? fileField.value.name : "empty"}
                                className="hover:bg-primary/5 text-foreground hover:text-foreground"
                                onDrop={(files) => {
                                  if (files && files.length > 0) {
                                    fileField.onChange(files[0]);
                                  }
                                }}
                                accept={{ "application/pdf": [".pdf"] }}
                                maxSize={FIVE_MB_IN_BYTES}
                                multiple={false}
                                src={fileField.value instanceof File ? [fileField.value] : undefined}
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
                        name={`documents.${index}.driveFileUrl`}
                        render={({ field: driveField, fieldState }) => (
                          <FormItem>
                            <FormLabel className="text-sm">
                              Google Drive File
                            </FormLabel>
                            <div className="flex gap-2">
                              <FormControl className="flex-1">
                                <Input
                                  {...driveField}
                                  value={driveField.value ?? ""}
                                  placeholder="File ID or URL will appear here"
                                  readOnly
                                />
                              </FormControl>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => handlePickFromDrive(index)}
                                disabled={pickerLoading || isLoading}
                                className="gap-2 whitespace-nowrap"
                              >
                                <FolderOpen className="h-4 w-4" />
                                Pick from Drive
                              </Button>
                            </div>
                            <FieldDescription>
                              Click the button to select a PDF from your Google Drive.
                            </FieldDescription>
                            {fieldState.error && (
                              <FormMessage>{fieldState.error.message}</FormMessage>
                            )}
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Remove Button */}
                    <div className="flex items-start pt-8">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => remove(index)}
                        className="h-9 w-9 text-red-600 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Delete document</span>
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {form.formState.errors.documents && (
              <FormMessage className="text-red-600">
                {form.formState.errors.documents.message}
              </FormMessage>
            )}

            {/* Notes Field */}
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
