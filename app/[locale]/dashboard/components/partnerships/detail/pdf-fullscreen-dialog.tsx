"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { PDFViewer } from "@/components/pdf-viewer/pdf-viewer"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"
import type { Document } from "@/prisma/generated/client"

export type PDFFullscreenDialogProps = {
  document: Document | null
  presignedUrl?: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function PDFFullscreenDialog({
  document,
  presignedUrl,
  open,
  onOpenChange,
}: PDFFullscreenDialogProps) {
  if (!document) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="min-w-full max-w-10/12 max-h-screen flex flex-col p-0">
        <DialogHeader className="px-6 pt-6 pb-4 border-b">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="outline" className="text-sm font-semibold">
                  {document.type}
                </Badge>
                <Badge
                  variant={
                    document.status === "Approved"
                      ? "default"
                      : "secondary"
                  }
                  className="text-sm"
                >
                  {document.status}
                </Badge>
              </div>
              <DialogTitle className="text-lg line-clamp-2">
                {document.filename}
              </DialogTitle>
              {document.description && (
                <p className="text-sm text-muted-foreground">
                  {document.description}
                </p>
              )}
              <div className="text-xs text-muted-foreground">
                <p>
                  Uploaded: {format(new Date(document.createdAt), "PPp")}
                </p>
              </div>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-auto px-6 pb-6">
          {presignedUrl ? (
            <PDFViewer
              documentUrl={presignedUrl}
              isEditable={false}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-muted">
              <p className="text-sm text-muted-foreground">Loading document...</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
