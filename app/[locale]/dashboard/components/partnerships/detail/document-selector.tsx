"use client"

import { ChevronDown, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { Document } from "@/prisma/generated/client"

// Document type priority for auto-selection
const DOCUMENT_TYPE_PRIORITY: Record<string, number> = {
  "MoU": 1,
  "MoA": 2,
  "IA": 3,
  "PKS": 4,
  "Supporting": 5,
}

export type DocumentSelectorProps = {
  documents: Document[]
  selectedDocumentId?: string
  onDocumentSelect: (documentId: string) => void
  translations?: {
    selectDocument?: string
  }
}

export function DocumentSelector({
  documents,
  selectedDocumentId,
  onDocumentSelect,
  translations = {},
}: DocumentSelectorProps) {
  const defaultSelectText = translations.selectDocument || "Select Document"

  // Get document with priority (MoU > MoA > IA > PKS > Supporting)
  const getDefaultDocument = () => {
    if (documents.length === 0) return null
    
    return documents.reduce((best, current) => {
      const bestPriority = DOCUMENT_TYPE_PRIORITY[best.type as string] ?? 999
      const currentPriority = DOCUMENT_TYPE_PRIORITY[current.type as string] ?? 999
      
      return currentPriority < bestPriority ? current : best
    })
  }

  const selectedDocument = selectedDocumentId
    ? documents.find((d) => d.id === selectedDocumentId)
    : getDefaultDocument()

  // Trigger initial selection if not already selected
  if (selectedDocument && !selectedDocumentId) {
    onDocumentSelect(selectedDocument.id)
  }

  if (documents.length === 0) {
    return (
      <div className="text-sm text-muted-foreground">
        No documents available
      </div>
    )
  }

  if (documents.length === 1) {
    return (
      <div className="flex items-center gap-2">
        <FileText className="h-4 w-4" />
        <span className="text-sm font-medium">{documents[0].type}</span>
        <Badge variant="outline" className="text-xs">
          {documents[0].status}
        </Badge>
      </div>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="w-full justify-between">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            <span className="text-sm font-medium">
              {selectedDocument?.type || defaultSelectText}
            </span>
            {selectedDocument && (
              <Badge variant="outline" className="text-xs">
                {selectedDocument.status}
              </Badge>
            )}
          </div>
          <ChevronDown className="h-4 w-4 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        {documents.map((doc) => (
          <DropdownMenuItem
            key={doc.id}
            onClick={() => onDocumentSelect(doc.id)}
            className="flex items-center gap-2 cursor-pointer"
          >
            <div className="flex-1">
              <div className="flex items-center gap-2">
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
                <p className="text-xs text-muted-foreground truncate">
                  {doc.filename}
                </p>
              )}
            </div>
            {selectedDocument?.id === doc.id && (
              <div className="w-2 h-2 rounded-full bg-primary" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
