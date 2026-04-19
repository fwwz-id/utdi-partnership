"use client";

import type { DefaultFormFieldsProps } from "../partnership-submission-form";

import { memo, useState } from "react";
import { useAtom } from "jotai";
import { Plus, Trash2, FolderOpen } from "lucide-react";
import { useFieldArray } from "react-hook-form";

import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StepperAction } from "@/components/ui/stepper";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Spinner } from "@/components/ui/spinner";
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
import { formatBytes, formatDate } from "@/lib/formatter";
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

import { submitting } from "../../atoms";

const DocumentUploadFields = ({ step }: DefaultFormFieldsProps) => {
  const form = useMouSubmissionForm();
  const [isLoading] = useAtom(submitting);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFileNames, setSelectedFileNames] = useState<Record<number, string>>({});

  const {
    listDriveFiles,
    allFiles,
    currentPageFiles,
    currentPageIndex,
    totalPages,
    canGoNext,
    canGoPrev,
    nextPage,
    prevPage,
    loadNextPage,
    isLoading: pickerLoading,
  } = useGooglePicker();

  // Filter across all loaded files for search
  const filteredAllFiles = allFiles.filter((file) =>
    file.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Get filtered files for current page
  const filteredCurrentPageFiles = currentPageFiles.filter((file) =>
    file.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "documents",
  });

  const handleAddDocument = () => {
    append({
      type: "MoU" as DocumentTypeDetailedKeys,
      officialNumber: "",
      file: undefined,
      driveFileUrl: "",
    });
  };

  const handlePickFromDrive = async (index: number) => {
    try {
      setCurrentIndex(index);
      setSearchQuery(""); // Reset search when opening dialog
      await listDriveFiles();
      setIsPickerOpen(true);
    } catch (error) {
      console.error("Error listing drive files:", error);
    }
  };

  const handleSelectFile = (file: { id: string; name: string }) => {
    // Store file ID in driveFileUrl for backend processing
    form.setValue(`documents.${currentIndex}.driveFileUrl`, file.id);
    form.setValue(`documents.${currentIndex}.file`, undefined);
    form.setValue(`documents.${currentIndex}.existingDocumentId`, undefined);
    form.setValue(`documents.${currentIndex}.existingFilename`, undefined);
    // Store file name separately for display purposes
    setSelectedFileNames((prev) => ({ ...prev, [currentIndex]: file.name }));
    setIsPickerOpen(false);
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

                      <FormField
                        control={form.control}
                        name={`documents.${index}.officialNumber`}
                        render={({ field: onField, fieldState }) => (
                          <FormItem>
                            <FormLabel className="text-sm">
                              Official document number (optional)
                            </FormLabel>
                            <FormControl>
                              <Input
                                {...onField}
                                placeholder="e.g. MOU/UTDI/2026/001"
                                className="h-9"
                              />
                            </FormControl>
                            <FieldDescription>
                              Registry or filing number for this document, if
                              assigned.
                            </FieldDescription>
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
                                    form.setValue(`documents.${index}.driveFileUrl`, "");
                                    form.setValue(`documents.${index}.existingDocumentId`, undefined);
                                    form.setValue(`documents.${index}.existingFilename`, undefined);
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
                            {!fileField.value &&
                              form.watch(`documents.${index}.existingFilename`) && (
                                <p className="text-xs text-muted-foreground">
                                  Current file: {form.watch(`documents.${index}.existingFilename`)}
                                </p>
                              )}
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
                                  value={selectedFileNames[index] || driveField.value || ""}
                                  placeholder="Selected file name will appear here"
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
                              Click the button to select a PDF or Google Doc from your Google Drive.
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
                        onClick={() => {
                          remove(index);
                          setSelectedFileNames((prev) => {
                            const updated = { ...prev };
                            delete updated[index];
                            return updated;
                          });
                        }}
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

      {/* Google Drive File Picker Dialog */}
      <Dialog
        open={isPickerOpen}
        onOpenChange={(open) => {
          setIsPickerOpen(open);
          if (!open) {
            setSearchQuery(""); // Reset search when closing dialog
          }
        }}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Select Document from Google Drive</DialogTitle>
            <DialogDescription>
              Choose a PDF or Google Doc from your Google Drive to attach to this document.
            </DialogDescription>
          </DialogHeader>

          {/* Search Input */}
          <div className="mb-4">
            <Input
              placeholder="Search files by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9"
            />
          </div>

          <ScrollArea className="max-h-[60vh]">
            {pickerLoading ? (
              <div className="flex items-center justify-center py-12">
                <Spinner className="h-8 w-8" />
              </div>
            ) : filteredCurrentPageFiles.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground">
                {currentPageFiles.length === 0 ? (
                  <p>No documents found in your Google Drive.</p>
                ) : (
                  <p>No files match your search.</p>
                )}
              </div>
            ) : (
              <div className="space-y-2 pr-4">
                {filteredCurrentPageFiles.map((file) => (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => handleSelectFile(file)}
                    className="flex w-full items-start gap-3 rounded-lg border border-gray-200 p-3 text-left transition-colors hover:border-blue-400 hover:bg-blue-50"
                  >
                    <div className="flex-1 space-y-1">
                      <div className="font-medium text-gray-900">{file.name}</div>
                      <div className="flex gap-3 text-xs text-gray-500">
                        <span>{formatBytes(file.size)}</span>
                        {file.modifiedTime && (
                          <>
                            <span>•</span>
                            <span>Modified {formatDate(file.modifiedTime)}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </ScrollArea>

          {/* Pagination Controls */}
          {totalPages > 0 && (
            <div className="flex items-center justify-between border-t pt-4">
              <span className="text-sm text-muted-foreground">
                Page {currentPageIndex + 1} of {totalPages}
                {filteredAllFiles.length > 0 && ` (${filteredAllFiles.length} results)`}
              </span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={prevPage}
                  disabled={!canGoPrev || pickerLoading}
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (currentPageIndex === totalPages - 1 && canGoNext) {
                      loadNextPage().then(nextPage);
                    } else {
                      nextPage();
                    }
                  }}
                  disabled={!canGoNext || pickerLoading}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export const MemoizedDocumentUploadFields = /*#__PURE__*/ memo(
  DocumentUploadFields
);
MemoizedDocumentUploadFields.displayName = "DocumentUploadFields";
