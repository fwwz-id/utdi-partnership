"use client"

import { format } from "date-fns"
import { MessageCircleIcon, HighlighterIcon, XIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"

export type AnnotationCardProps = {
  id: string
  type: "highlight" | "comment"
  content: string
  pageNumber: number
  createdAt: Date
  createdBy: {
    id: string
    name: string
    email: string
  }
  onDelete?: (id: string) => void
  isEditable?: boolean
}

export function AnnotationCard({
  id,
  type,
  content,
  pageNumber,
  createdAt,
  createdBy,
  onDelete,
  isEditable = false,
}: AnnotationCardProps) {
  const IconComponent = type === "highlight" ? HighlighterIcon : MessageCircleIcon
  const typeBadgeVariant = type === "highlight" ? "secondary" : "outline"

  return (
    <Card className="relative overflow-hidden">
      <CardContent className="p-3">
        {/* Delete Button */}
        {isEditable && onDelete && (
          <button
            onClick={() => onDelete(id)}
            className="absolute top-2 right-2 p-1 hover:bg-destructive/10 rounded-md transition-colors"
            aria-label={`Delete annotation ${id}`}
          >
            <XIcon className="h-4 w-4 text-destructive" />
          </button>
        )}

        <div className="space-y-2">
          {/* Header */}
          <div className="flex items-start gap-2">
            <IconComponent className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant={typeBadgeVariant} className="capitalize text-xs">
                  {type}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  Page {pageNumber}
                </span>
              </div>
            </div>
          </div>

          {/* Content */}
          <p className="text-sm text-foreground line-clamp-3">{content}</p>

          {/* Footer - Author and Date */}
          <div className="flex items-center justify-between gap-2 pt-1 border-t border-border">
            <div className="text-xs text-muted-foreground space-y-0.5 min-w-0">
              <p className="font-medium truncate">{createdBy.name}</p>
              <p className="truncate">{format(new Date(createdAt), "MMM d, yyyy HH:mm")}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default AnnotationCard
