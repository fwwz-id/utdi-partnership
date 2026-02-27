"use client"

import { useState, useCallback, useRef, useEffect } from "react"
import { Document, Page, pdfjs } from "react-pdf"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ZoomInIcon,
  ZoomOutIcon,
  MaximizeIcon,
  MinusIcon,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

// Set up PDF.js worker
if (typeof window !== "undefined") {
  pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`
}

type PDFViewerProps = {
  documentUrl: string
  isEditable?: boolean
  onAnnotationModeChange?: (enabled: boolean) => void
}

export function PDFViewer({
  documentUrl,
  isEditable = false,
  onAnnotationModeChange,
}: PDFViewerProps) {
  const [numPages, setNumPages] = useState<number | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [scale, setScale] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [containerWidth, setContainerWidth] = useState(0)

  // Update container width on mount and resize
  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.clientWidth - 40) // Subtract padding
      }
    }

    updateWidth()
    window.addEventListener("resize", updateWidth)
    return () => window.removeEventListener("resize", updateWidth)
  }, [])

  // Handle document load success
  const onDocumentLoadSuccess = useCallback(
    ({ numPages: nextNumPages }: { numPages: number }) => {
      setNumPages(nextNumPages)
      setCurrentPage(1)
      setIsLoading(false)
      setError(null)
    },
    []
  )

  // Handle document load error
  const onDocumentLoadError = useCallback((error: Error) => {
    setError(`Failed to load PDF: ${error.message}`)
    setIsLoading(false)
  }, [])

  // Navigation handlers
  const goToPreviousPage = useCallback(() => {
    setCurrentPage((prev) => Math.max(prev - 1, 1))
  }, [])

  const goToNextPage = useCallback(() => {
    setCurrentPage((prev) => (numPages ? Math.min(prev + 1, numPages) : prev))
  }, [numPages])

  // Zoom handlers
  const zoomIn = useCallback(() => {
    setScale((prev) => Math.min(prev + 0.25, 2))
  }, [])

  const zoomOut = useCallback(() => {
    setScale((prev) => Math.max(prev - 0.25, 0.5))
  }, [])

  const fitToPage = useCallback(() => {
    if (containerWidth > 0) {
      setScale(containerWidth / 612) // Standard PDF width
    }
  }, [containerWidth])

  const fitToWidth = useCallback(() => {
    if (containerWidth > 0) {
      setScale(containerWidth / 612)
    }
  }, [containerWidth])

  // Handle page number input
  const handlePageInputChange = (value: string) => {
    const pageNum = parseInt(value, 10)
    if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= (numPages || 1)) {
      setCurrentPage(pageNum)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Controls Toolbar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-4">
            {/* Top controls */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              {/* Page Navigation */}
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={goToPreviousPage}
                  disabled={currentPage === 1}
                  aria-label="Previous page"
                >
                  <ChevronLeftIcon className="h-4 w-4" />
                </Button>

                <div className="flex items-center gap-1">
                  <span className="text-sm">Page</span>
                  <Input
                    type="number"
                    min="1"
                    max={numPages || 1}
                    value={currentPage}
                    onChange={(e) => handlePageInputChange(e.target.value)}
                    className="w-12 h-8"
                    disabled={isLoading}
                  />
                  <span className="text-sm">of {numPages || "..."}</span>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={goToNextPage}
                  disabled={!numPages || currentPage === numPages}
                  aria-label="Next page"
                >
                  <ChevronRightIcon className="h-4 w-4" />
                </Button>
              </div>

              {/* Zoom Controls */}
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={zoomOut}
                  disabled={scale <= 0.5}
                  aria-label="Zoom out"
                >
                  <MinusIcon className="h-4 w-4" />
                </Button>

                <span className="text-sm w-12 text-center">
                  {Math.round(scale * 100)}%
                </span>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={zoomIn}
                  disabled={scale >= 2}
                  aria-label="Zoom in"
                >
                  <ZoomInIcon className="h-4 w-4" />
                </Button>

                <div className="h-6 w-px bg-border" />

                <Button
                  variant="outline"
                  size="sm"
                  onClick={fitToPage}
                  title="Fit to page"
                  aria-label="Fit to page"
                >
                  <MaximizeIcon className="h-4 w-4" />
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={fitToWidth}
                  title="Fit to width"
                  aria-label="Fit to width"
                >
                  <ZoomOutIcon className="h-4 w-4" />
                </Button>
              </div>

              {/* Annotation Toggle (if editable) */}
              {isEditable && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onAnnotationModeChange?.(true)}
                >
                  Add Annotation
                </Button>
              )}
            </div>

            {/* Document Info */}
            {error && (
              <div className="text-sm text-status-error bg-status-error/10 px-3 py-2 rounded">
                {error}
              </div>
            )}

            {isLoading && (
              <div className="text-sm text-muted-foreground">Loading PDF...</div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* PDF Container */}
      <Card
        ref={containerRef}
        className={cn(
          "overflow-auto bg-muted/50",
          isLoading ? "flex items-center justify-center min-h-96" : ""
        )}
      >
        <CardContent className="p-5">
          {isLoading ? (
            <div className="text-center text-muted-foreground">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
              <p className="mt-2">Loading PDF document...</p>
            </div>
          ) : error ? (
            <div className="text-center text-status-error p-8">
              <p>{error}</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4">
              <Document
                file={documentUrl}
                onLoadSuccess={onDocumentLoadSuccess}
                onLoadError={onDocumentLoadError}
                loading={
                  <div className="text-muted-foreground">Loading PDF...</div>
                }
                error={<div className="text-status-error">Error loading PDF</div>}
              >
                <Page
                  pageNumber={currentPage}
                  scale={scale}
                  width={containerWidth}
                  renderTextLayer={true}
                  renderAnnotationLayer={false}
                />
              </Document>

              {/* Page indicator at bottom */}
              {numPages && (
                <div className="text-xs text-muted-foreground">
                  Page {currentPage} of {numPages}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default PDFViewer
