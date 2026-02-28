"use client"

import { Eye, Trash2, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import type { Document } from "@/prisma/generated/client"

export type DocumentListProps = {
  documents: Document[]
  onDocumentPreview: (documentId: string) => void
  onDocumentDelete?: (documentId: string) => void
  canDelete?: boolean
  translations?: {
    preview?: string
    delete?: string
    noDocuments?: string
  }
}

export function DocumentList({
  documents,
  onDocumentPreview,
  onDocumentDelete,
  canDelete = false,
  translations = {},
}: DocumentListProps) {
  const t = {
    preview: translations.preview || "Preview",
    delete: translations.delete || "Delete",
    noDocuments: translations.noDocuments || "No documents available",
  }

  if (documents.length === 0) {
    return (
      <div className="text-sm text-muted-foreground text-center py-8">
        {t.noDocuments}
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {documents.map((doc) => (
        <Card
          key={doc.id}
          className="p-4 hover:bg-muted/50 transition-colors"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 flex-1 min-w-0">
              <div className="mt-1 shrink-0">
                <FileText className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-sm">{doc.type}</span>
                  <Badge
                    variant={
                      doc.status === "Approved" ? "default" : "secondary"
                    }
                    className="text-xs"
                  >
                    {doc.status}
                  </Badge>
                </div>
                {doc.filename && (
                  <p className="text-sm text-muted-foreground truncate">
                    {doc.filename}
                  </p>
                )}
                {doc.description && (
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {doc.description}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDocumentPreview(doc.id)}
                title={t.preview}
                className="h-8 w-8 p-0"
              >
                <Eye className="h-4 w-4" />
                <span className="sr-only">{t.preview}</span>
              </Button>

              {canDelete && onDocumentDelete && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDocumentDelete(doc.id)}
                  title={t.delete}
                  className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="h-4 w-4" />
                  <span className="sr-only">{t.delete}</span>
                </Button>
              )}
            </div>
          </div>
        </Card>
      ))}
    </div>
  )
}
