"use client"

import { useState, useCallback, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { PDFViewer } from "@/components/pdf-viewer/pdf-viewer"
import { AnnotationLayer } from "@/components/pdf-viewer/annotation-layer"
import { ChevronDown, MessageSquare, Highlighter } from "lucide-react"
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
  const [expandedAnnotation, setExpandedAnnotation] = useState<string | null>(null)

  // Group annotations by type for mobile display
  const annotationsByType = useMemo(
    () => ({
      comments: annotations.filter((a) => a.type === "comment"),
      highlights: annotations.filter((a) => a.type === "highlight"),
    }),
    [annotations],
  )

  const handleAnnotationDelete = useCallback((id: string) => {
    // Will be implemented in Phase 4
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
    <div className="space-y-4 md:space-y-6 w-full">
      {/* Document Info Card - Mobile Optimized */}
      <Card className="w-full">
        <CardHeader className="pb-3">
          <CardTitle className="text-base md:text-lg line-clamp-2 break-words">
            {document.filename}
          </CardTitle>
          <CardDescription className="space-y-2 text-xs md:text-sm">
            <div className="flex flex-wrap gap-2 items-center">
              <Badge variant="outline" className="text-xs">
                {document.type}
              </Badge>
              <Badge
                variant={document.status === "APPROVED" ? "default" : "secondary"}
                className="text-xs"
              >
                {document.status}
              </Badge>
            </div>
            {document.description && (
              <p className="mt-2">{document.description}</p>
            )}
          </CardDescription>
        </CardHeader>
      </Card>

      {/* PDF Viewer with Annotations - Mobile Responsive */}
      <Card className="overflow-hidden w-full">
        <CardContent className="p-0 relative">
          <div className="relative">
            {/* PDF Viewer */}
            <div className="w-full overflow-x-auto">
              <PDFViewer
                documentUrl={document.path}
                isEditable={isEditable}
                onAnnotationModeChange={(enabled) => {
                  // Will be implemented in Phase 4
                  console.log("Annotation mode:", enabled)
                }}
              />
            </div>

            {/* Annotation Layer Overlay */}
            <div className="relative pointer-events-none hidden md:block">
              <AnnotationLayer
                annotations={annotations}
                pageWidth={600}
                pageHeight={800}
                onAnnotationDelete={handleAnnotationDelete}
                isEditable={isEditable}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Annotations List - Mobile Optimized */}
      {annotations.length > 0 && (
        <Card className="w-full">
          <CardHeader className="pb-3">
            <CardTitle className="text-base md:text-lg">
              Annotations <Badge variant="secondary">{annotations.length}</Badge>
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
          className={`w-4 h-4 text-muted-foreground flex-shrink-0 transition-transform ${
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
