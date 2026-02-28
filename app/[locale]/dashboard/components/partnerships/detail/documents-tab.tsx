"use client"

import { useState, useCallback, useMemo, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { PDFViewer } from "@/components/pdf-viewer/pdf-viewer"
import { AnnotationLayer } from "@/components/pdf-viewer/annotation-layer"
import { ChevronDown, MessageSquare, Highlighter, Plus } from "lucide-react"
import { DocumentSelector, getDefaultDocument } from "./document-selector"
import { format } from "date-fns"
import type { Document } from "@/prisma/generated/client"

export type Annotation = {
  id: string
  pageNumber: number
  positionX: number
  positionY: number
  width: number
  height: number
  type: "highlight" | "comment"
  content: string
  createdAt: Date
  user: {
    id: string
    name: string
    email: string
  }
}

export type DocumentsTabProps = {
  documents: Document[]
  documentAnnotations?: Record<string, Annotation[]>
  isEditable?: boolean
  presignedUrls?: Record<string, string> // Map of document ID to presigned URL
}

export function DocumentsTab({
  documents,
  documentAnnotations = {},
  isEditable = false,
  presignedUrls = {},
}: DocumentsTabProps) {
  const [selectedDocumentId, setSelectedDocumentId] = useState<string>()
  const [expandedAnnotation, setExpandedAnnotation] = useState<string | null>(null)

  // Initialize selected document on mount
  useEffect(() => {
    if (documents.length > 0 && !selectedDocumentId) {
      const defaultDoc = getDefaultDocument(documents)
      if (defaultDoc) {
        setSelectedDocumentId(defaultDoc.id)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Only run once on mount

  // Get selected document or first document
  const selectedDocument = selectedDocumentId
    ? documents.find((d) => d.id === selectedDocumentId)
    : documents[0]

  // Get annotations for selected document
  const selectedAnnotations = useMemo(
    () => (selectedDocument ? documentAnnotations[selectedDocument.id] || [] : []),
    [selectedDocument, documentAnnotations],
  )

  // Group annotations by type for mobile display
  const annotationsByType = useMemo(
    () => ({
      comments: selectedAnnotations.filter((a) => a.type === "comment"),
      highlights: selectedAnnotations.filter((a) => a.type === "highlight"),
    }),
    [selectedAnnotations],
  )

  const handleAnnotationDelete = useCallback((id: string) => {
    // Will be implemented in Phase 4
    console.log("Delete annotation:", id)
  }, [])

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
    )
  }

  if (!selectedDocument) {
    return (
      <Card>
        <CardContent className="pt-6">
          <Alert>
            <AlertDescription>
              Unable to load document. Please try again later.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4 md:space-y-6 w-full">
      {/* Document Selector Card - Only show if multiple documents */}
      {documents.length > 1 && (
        <Card className="w-full">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Select Document</CardTitle>
          </CardHeader>
          <CardContent>
            <DocumentSelector
              documents={documents}
              selectedDocumentId={selectedDocumentId}
              onDocumentSelect={setSelectedDocumentId}
              translations={{ selectDocument: "Choose a document" }}
            />
          </CardContent>
        </Card>
      )}

      {/* Document Info + PDF Viewer - Combined Card */}
      <Card className="w-full overflow-hidden">
        <CardHeader className="bg-muted/50 border-b">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap mb-2">
                <Badge variant="outline" className="text-sm font-semibold">
                  {selectedDocument.type}
                </Badge>
                <Badge
                  variant={selectedDocument.status === "Approved" ? "default" : "secondary"}
                  className="text-sm"
                >
                  {selectedDocument.status}
                </Badge>
              </div>
              <CardTitle className="text-base line-clamp-2">
                {selectedDocument.filename}
              </CardTitle>
              {selectedDocument.description && (
                <CardDescription className="mt-2 text-sm">
                  {selectedDocument.description}
                </CardDescription>
              )}
              <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                <p>Uploaded: {format(new Date(selectedDocument.createdAt), "PPp")}</p>
              </div>
            </div>
            <div className="flex gap-2 shrink-0">
              {isEditable && (
                <Button size="sm" variant="outline" disabled className="gap-2">
                  <Plus className="h-4 w-4" />
                  Add Annotation
                </Button>
              )}
            </div>
          </div>
        </CardHeader>

        {/* PDF Viewer */}
        <CardContent className="p-0">
          <div className="relative">
            <div className="w-full overflow-x-auto">
              {selectedDocument && presignedUrls[selectedDocument.id] ? (
                <PDFViewer
                  documentUrl={presignedUrls[selectedDocument.id]}
                  isEditable={isEditable}
                  onAnnotationModeChange={(enabled) => {
                    console.log("Annotation mode:", enabled)
                  }}
                />
              ) : (
                <div className="w-full h-96 flex items-center justify-center bg-muted">
                  <Alert>
                    <AlertDescription>Loading document...</AlertDescription>
                  </Alert>
                </div>
              )}
            </div>

            {/* Annotation Layer Overlay */}
            {selectedDocument && presignedUrls[selectedDocument.id] && (
              <div className="relative pointer-events-none hidden md:block">
                <AnnotationLayer
                  annotations={selectedAnnotations}
                  pageWidth={600}
                  pageHeight={800}
                  onAnnotationDelete={handleAnnotationDelete}
                  isEditable={isEditable}
                />
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Annotations List - Mobile Optimized */}
      {selectedAnnotations.length > 0 && (
        <Card className="w-full">
          <CardHeader className="pb-3">
            <CardTitle className="text-base md:text-lg">
              Annotations <Badge variant="secondary">{selectedAnnotations.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {/* Comments Section */}
            {annotationsByType.comments.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 mb-2">
                  <MessageSquare className="w-4 h-4 text-blue-500" />
                  <h4 className="text-sm font-medium">
                    Comments ({annotationsByType.comments.length})
                  </h4>
                </div>
                <div className="space-y-2">
                  {annotationsByType.comments.map((annotation) => (
                    <AnnotationCard
                      key={annotation.id}
                      annotation={annotation}
                      isExpanded={expandedAnnotation === annotation.id}
                      onToggle={() =>
                        setExpandedAnnotation(
                          expandedAnnotation === annotation.id
                            ? null
                            : annotation.id,
                        )
                      }
                      isEditable={isEditable}
                      onDelete={handleAnnotationDelete}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Highlights Section */}
            {annotationsByType.highlights.length > 0 && (
              <div className="space-y-2 mt-4 pt-4 border-t">
                <div className="flex items-center gap-2 mb-2">
                  <Highlighter className="w-4 h-4 text-yellow-500" />
                  <h4 className="text-sm font-medium">
                    Highlights ({annotationsByType.highlights.length})
                  </h4>
                </div>
                <div className="space-y-2">
                  {annotationsByType.highlights.map((annotation) => (
                    <AnnotationCard
                      key={annotation.id}
                      annotation={annotation}
                      isExpanded={expandedAnnotation === annotation.id}
                      onToggle={() =>
                        setExpandedAnnotation(
                          expandedAnnotation === annotation.id
                            ? null
                            : annotation.id,
                        )
                      }
                      isEditable={isEditable}
                      onDelete={handleAnnotationDelete}
                    />
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

/**
 * Mobile-optimized annotation card component
 * Expandable on mobile for better space usage
 */
function AnnotationCard({
  annotation,
  isExpanded,
  onToggle,
  isEditable,
  onDelete,
}: {
  annotation: Annotation
  isExpanded: boolean
  onToggle: () => void
  isEditable: boolean
  onDelete: (id: string) => void
}) {
  return (
    <div className="border rounded-lg overflow-hidden hover:bg-muted/50 transition-colors">
      <button
        onClick={onToggle}
        className="w-full p-3 md:p-4 text-left hover:bg-muted/30 transition-colors flex items-start justify-between gap-2"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">
              Page {annotation.pageNumber}
            </span>
            <span className="text-xs text-muted-foreground">
              {new Date(annotation.createdAt).toLocaleDateString()}
            </span>
          </div>
          <p className={`text-sm leading-relaxed ${isExpanded ? "" : "line-clamp-2"}`}>
            {annotation.content}
          </p>
          <div className="text-xs text-muted-foreground mt-2">
            <strong>{annotation.user.name}</strong>
            {annotation.user.email && (
              <span className="ml-1">({annotation.user.email})</span>
            )}
          </div>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-muted-foreground shrink-0 transition-transform ${
            isExpanded ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Expanded Content - Mobile Friendly */}
      {isExpanded && isEditable && (
        <div className="border-t px-3 py-2 md:px-4 md:py-3 bg-muted/20">
          <Button
            variant="destructive"
            size="sm"
            className="w-full text-xs md:text-sm"
            onClick={() => onDelete(annotation.id)}
          >
            Delete Annotation
          </Button>
        </div>
      )}
    </div>
  )
}
