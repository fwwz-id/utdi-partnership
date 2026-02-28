"use client";

import { useState, useCallback } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { DocumentList } from "./document-list";
import { PDFFullscreenDialog } from "./pdf-fullscreen-dialog";
import type { Document } from "@/prisma/generated/client";
import type { UserRole } from "@/prisma/generated/enums";

export type DocumentsTabProps = {
  documents: Document[];
  presignedUrls?: Record<string, string>; // Map of document ID to presigned URL
  userRole?: UserRole; // User role to check delete permissions
  onDocumentDelete?: (documentId: string) => void; // Delete handler
};

export function DocumentsTab({
  documents,
  presignedUrls = {},
  userRole,
  onDocumentDelete,
}: DocumentsTabProps) {
  const [selectedDocumentId, setSelectedDocumentId] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Check if user can delete documents (Admin or Moderator)
  const canDeleteDocuments = userRole ? (userRole === "Admin" || userRole === "Moderator") : false;

  // Get selected document
  const selectedDocument = selectedDocumentId
    ? documents.find((d) => d.id === selectedDocumentId) || null
    : null;

  const handleDocumentPreview = useCallback((documentId: string) => {
    setSelectedDocumentId(documentId);
    setIsDialogOpen(true);
  }, []);

  const handleDocumentDelete = useCallback((documentId: string) => {
    if (onDocumentDelete) {
      onDocumentDelete(documentId);
    }
  }, [onDocumentDelete]);

  if (!documents || documents.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <Alert>
            <AlertDescription>
              No document has been uploaded for this partnership yet.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4 md:space-y-6 w-full">
      {/* Document List Card */}
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-base md:text-lg">Documents</CardTitle>
          <CardDescription>
            Click the eye icon to preview a document in fullscreen
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DocumentList
            documents={documents}
            onDocumentPreview={handleDocumentPreview}
            onDocumentDelete={canDeleteDocuments ? handleDocumentDelete : undefined}
            canDelete={canDeleteDocuments}
            translations={{
              preview: "Preview",
              delete: "Delete",
              noDocuments: "No documents available",
            }}
          />
        </CardContent>
      </Card>

      {/* Fullscreen PDF Dialog */}
      <PDFFullscreenDialog
        document={selectedDocument}
        presignedUrl={selectedDocument ? presignedUrls[selectedDocument.id] : undefined}
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
      />
    </div>
  );
}
