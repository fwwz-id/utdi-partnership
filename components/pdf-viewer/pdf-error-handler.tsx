"use client"

import { AlertCircleIcon, DownloadCloudIcon } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export type PDFErrorType =
  | "NOT_FOUND"
  | "INVALID_URL"
  | "LOAD_FAILED"
  | "RENDER_FAILED"
  | "CORRUPTED"
  | "UNSUPPORTED"
  | "UNKNOWN"

export type PDFErrorHandlerProps = {
  error: PDFErrorType | string
  fileName?: string
  onRetry?: () => void
  onDownload?: () => void
}

const errorMessages: Record<PDFErrorType, { title: string; description: string }> = {
  NOT_FOUND: {
    title: "Document Not Found",
    description:
      "The PDF file could not be found. It may have been deleted or moved.",
  },
  INVALID_URL: {
    title: "Invalid Document URL",
    description:
      "The document URL is invalid or malformed. Please contact support.",
  },
  LOAD_FAILED: {
    title: "Failed to Load Document",
    description:
      "The document failed to load. This could be due to network issues or file access problems.",
  },
  RENDER_FAILED: {
    title: "Failed to Render Document",
    description:
      "The document could not be rendered. The file may be corrupted or in an unsupported format.",
  },
  CORRUPTED: {
    title: "Corrupted Document",
    description:
      "The PDF file appears to be corrupted and cannot be opened. Try uploading a new version.",
  },
  UNSUPPORTED: {
    title: "Unsupported Format",
    description:
      "This file format is not supported. Please ensure you are uploading a valid PDF file.",
  },
  UNKNOWN: {
    title: "Error Loading Document",
    description:
      "An unexpected error occurred while loading the document. Please try again or contact support.",
  },
}

export function PDFErrorHandler({
  error,
  fileName,
  onRetry,
  onDownload,
}: PDFErrorHandlerProps) {
  const errorType = (Object.keys(errorMessages).includes(error)
    ? error
    : "UNKNOWN") as PDFErrorType

  const { title, description } = errorMessages[errorType]

  return (
    <Card className="border-status-error/50 bg-status-error/5">
      <CardContent className="p-6">
        <Alert variant="destructive" className="border-status-error">
          <AlertCircleIcon className="h-4 w-4" />
          <AlertTitle>{title}</AlertTitle>
          <AlertDescription className="mt-2">{description}</AlertDescription>
        </Alert>

        {/* File Info */}
        {fileName && (
          <div className="mt-4 p-3 bg-muted rounded-md">
            <p className="text-sm text-muted-foreground">
              <strong>File:</strong> {fileName}
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-4 flex gap-2 flex-wrap">
          {onRetry && (
            <Button variant="outline" size="sm" onClick={onRetry}>
              Try Again
            </Button>
          )}
          {onDownload && (
            <Button variant="outline" size="sm" onClick={onDownload}>
              <DownloadCloudIcon className="mr-2 h-4 w-4" />
              Download File
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              window.location.href = "mailto:support@utdi.ac.id?subject=PDF%20Loading%20Error"
            }}
          >
            Contact Support
          </Button>
        </div>

        {/* Troubleshooting */}
        <div className="mt-4 text-xs text-muted-foreground space-y-1">
          <p className="font-medium">Troubleshooting tips:</p>
          <ul className="list-disc list-inside space-y-0.5">
            <li>Ensure you have a stable internet connection</li>
            <li>Try refreshing the page</li>
            <li>Use a different browser if the issue persists</li>
            <li>Check if the file size is not too large (&gt;50MB)</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}

export default PDFErrorHandler
