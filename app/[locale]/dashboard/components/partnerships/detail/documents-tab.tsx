"use client"

import { useState, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { PDFViewer } from "@/components/pdf-viewer/pdf-viewer"
import { AnnotationLayer } from "@/components/pdf-viewer/annotation-layer"
import type { Annotation } from "@/components/pdf-viewer/annotation-layer"

export type DocumentsTabProps = {
  document?: {
    id: string
    filename: string
    path: string
    type: string
    status: string
    description?: string | null
  }
  annotations?: Annotation[]
  isEditable?: boolean
}

export function DocumentsTab({
  document,
  annotations = [],
  isEditable = false,
}: DocumentsTabProps) {
  const [currentPage, setCurrentPage] = useState(1)

  const handleAnnotationDelete = useCallback((id: string) => {
    // Will be implemented in Phase 3
    console.log("Delete annotation:", id)
  }, [])

  if (!document) {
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

  return (
    <div className="space-y-6">
      {/* Document Info Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{document.filename}</CardTitle>
          <CardDescription className="space-y-2">
            <p>
              <strong>Document Type:</strong> {document.type}
            </p>
            <p>
              <strong>Status:</strong> {document.status}
            </p>
            {document.description && (
              <p>
                <strong>Description:</strong> {document.description}
              </p>
            )}
          </CardDescription>
        </CardHeader>
      </Card>

      {/* PDF Viewer with Annotations */}
      <Card className="overflow-hidden">
        <CardContent className="p-0 relative">
          <div className="relative">
            {/* PDF Viewer */}
            <div className="mb-4">
              <PDFViewer
                documentUrl={document.path}
                isEditable={isEditable}
                onAnnotationModeChange={(enabled) => {
                  // Will be implemented in Phase 3
                  console.log("Annotation mode:", enabled)
                }}
              />
            </div>

            {/* Annotation Layer Overlay */}
            <div className="relative -mt-96 pointer-events-none">
              <AnnotationLayer
                annotations={annotations}
                currentPage={currentPage}
                pageWidth={600}
                pageHeight={800}
                onAnnotationDelete={handleAnnotationDelete}
                isEditable={isEditable}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Annotations List */}
      {annotations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              Annotations ({annotations.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {annotations.map((annotation) => (
                <div
                  key={annotation.id}
                  className="p-3 border rounded-lg space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-muted-foreground capitalize">
                      {annotation.type} • Page {annotation.pageNumber}
                    </span>
                  </div>
                  <p className="text-sm line-clamp-2">{annotation.content}</p>
                  <div className="text-xs text-muted-foreground">
                    By {annotation.user.name}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
