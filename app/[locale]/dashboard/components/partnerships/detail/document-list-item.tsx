"use client"

import { FileText, MessageSquare } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import type { Document } from "@/prisma/generated/client"

export type DocumentListItemProps = {
  document: Document
  annotationCount?: number
  onView?: (documentId: string) => void
  isSelected?: boolean
}

export function DocumentListItem({
  document,
  annotationCount = 0,
  onView,
  isSelected = false,
}: DocumentListItemProps) {
  const statusColor =
    document.status === "Approved"
      ? "bg-status-success text-status-success-foreground"
      : document.status === "Rejected"
        ? "bg-status-error text-status-error-foreground"
        : "bg-muted text-muted-foreground"

  return (
    <Card
      className={`transition-all ${
        isSelected ? "ring-2 ring-primary" : ""
      }`}
    >
      <CardContent className="pt-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0 space-y-3">
            {/* Header with type and status */}
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                <Badge variant="outline" className="text-sm font-semibold">
                  {document.type}
                </Badge>
              </div>
              <Badge className={`text-sm ${statusColor}`}>
                {document.status}
              </Badge>
            </div>

            {/* Filename */}
            {document.filename && (
              <div>
                <p className="text-sm font-medium truncate">
                  {document.filename}
                </p>
              </div>
            )}

            {/* Description */}
            {document.description && (
              <p className="text-sm text-muted-foreground line-clamp-2">
                {document.description}
              </p>
            )}

            {/* Annotation count */}
            {annotationCount > 0 && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <MessageSquare className="h-3 w-3" />
                <span>{annotationCount} annotation{annotationCount !== 1 ? "s" : ""}</span>
              </div>
            )}
          </div>

          {/* View button */}
          {onView && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onView(document.id)}
              className="shrink-0"
            >
              View
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
