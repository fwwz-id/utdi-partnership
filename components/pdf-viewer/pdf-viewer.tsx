"use client";

/* eslint-disable react-hooks/refs */

import { useEffect, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ZoomInIcon,
  MaximizeIcon,
  MinusIcon,
  AlertCircleIcon,
  RotateCcwIcon,
  HandIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import { usePDFViewer } from "@/hooks/usePDFViewer";

// Import react-pdf styles for annotations and text layer
import "react-pdf/dist/Page/AnnotationLayer.css"
import "react-pdf/dist/Page/TextLayer.css"

// Set up PDF.js worker - use local worker file for better performance
if (typeof window !== "undefined") {
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url,
  ).toString();
}

// PDF.js options - defined outside component to prevent recreation
const pdfOptions = {
  cMapUrl: `https://unpkg.com/pdfjs-dist@${pdfjs.version}/cmaps/`,
  cMapPacked: true,
  standardFontDataUrl: `https://unpkg.com/pdfjs-dist@${pdfjs.version}/standard_fonts/`,
}

type PDFViewerProps = {
  documentUrl: string;
  isEditable?: boolean;
  onAnnotationModeChange?: (enabled: boolean) => void;
};

export function PDFViewer({
  documentUrl,
  isEditable = false,
  onAnnotationModeChange,
}: PDFViewerProps) {
  const [containerWidth, setContainerWidth] = useState(0);

  // Use custom hook for all PDF logic
  const viewer = usePDFViewer({ containerWidth });

  // Debug: Log the document URL
  useEffect(() => {
    console.log("PDFViewer received URL:", documentUrl);
  }, [documentUrl]);

  // Debug: Log zoom changes
  useEffect(() => {
    console.log(
      `Zoom: ${Math.round(viewer.scale * 100)}% (min: ${Math.round(viewer.minZoom * 100)}%, max: ${Math.round(viewer.maxZoom * 100)}%)`
    );
  }, [viewer.scale, viewer.minZoom, viewer.maxZoom]);

  // Update container width on mount and resize
  useEffect(() => {
    const updateWidth = () => {
      if (viewer.containerRef.current) {
        setContainerWidth(viewer.containerRef.current.clientWidth - 40); // Subtract padding
      }
    };

    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, [viewer.containerRef]);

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
                  onClick={viewer.goToPreviousPage}
                  disabled={viewer.currentPage === 1}
                  aria-label="Previous page"
                >
                  <ChevronLeftIcon className="h-4 w-4" />
                </Button>

                <div className="flex items-center gap-1">
                  <span className="text-sm">Page</span>
                  <Input
                    type="number"
                    min="1"
                    max={viewer.numPages || 1}
                    value={viewer.currentPage}
                    onChange={(e) => viewer.handlePageInputChange(e.target.value)}
                    className="w-12 h-8"
                    disabled={viewer.isLoading}
                  />
                  <span className="text-sm">of {viewer.numPages || "..."}</span>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={viewer.goToNextPage}
                  disabled={!viewer.numPages || viewer.currentPage === viewer.numPages}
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
                  onClick={viewer.zoomOut}
                  disabled={viewer.scale <= viewer.minZoom}
                  aria-label="Zoom out"
                >
                  <MinusIcon className="h-4 w-4" />
                </Button>

                <span className="text-sm w-12 text-center">
                  {Math.round(viewer.scale * 100)}%
                </span>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={viewer.zoomIn}
                  disabled={viewer.scale >= viewer.maxZoom}
                  aria-label="Zoom in"
                >
                  <ZoomInIcon className="h-4 w-4" />
                </Button>

                <div className="h-6 w-px bg-border" />

                <Button
                  variant="outline"
                  size="sm"
                  onClick={viewer.fitToPage}
                  title="Fit to page"
                  aria-label="Fit to page"
                >
                  <MaximizeIcon className="h-4 w-4" />
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={viewer.fitToWidth}
                  title="Fit to width"
                  aria-label="Fit to width"
                >
                  <RotateCcwIcon className="h-4 w-4" />
                </Button>

                {/* Pan Mode Toggle */}
                {viewer.canPan && (
                  <>
                    <div className="h-6 w-px bg-border" />
                    <Button
                      variant={viewer.isPanMode ? "default" : "outline"}
                      size="sm"
                      onClick={() => viewer.setIsPanMode(!viewer.isPanMode)}
                      title={viewer.isPanMode ? "Disable pan mode" : "Enable pan mode"}
                      aria-label="Toggle pan mode"
                    >
                      <HandIcon className="h-4 w-4" />
                    </Button>
                  </>
                )}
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

            {/* Error Display */}
            {viewer.error && (
              <>
                <Alert variant="destructive">
                  <AlertCircleIcon className="h-4 w-4" />
                  <AlertTitle>Error Loading Document</AlertTitle>
                  <AlertDescription className="mt-2">{viewer.error}</AlertDescription>
                </Alert>
                <Button onClick={viewer.clearError}>
                  <RotateCcwIcon className="mr-2 h-4 w-4" />
                  Retry
                </Button>
              </>
            )}

            {viewer.isLoading && (
              <div className="text-sm text-muted-foreground">
                Loading PDF...
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* PDF Container */}
      <Card
        ref={viewer.containerRef}
        className={cn(
          "overflow-auto bg-muted/50 flex flex-col items-center",
          viewer.isLoading ? "justify-center min-h-96" : "",
          viewer.isPanMode && viewer.canPan ? "cursor-grab active:cursor-grabbing" : "",
        )}
        onMouseDown={viewer.handlePanStart}
        onMouseMove={viewer.handlePanMove}
        onMouseUp={viewer.handlePanEnd}
        onMouseLeave={viewer.handlePanEnd}
        onTouchStart={viewer.handlePanStart}
        onTouchMove={viewer.handlePanMove}
        onTouchEnd={viewer.handlePanEnd}
      >
        <CardContent className="p-5 flex justify-center w-full">
          {viewer.error ? (
            <div className="text-center space-y-4 py-8">
              <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-status-error/10">
                <AlertCircleIcon className="h-6 w-6 text-status-error" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">
                  Failed to Load Document
                </h3>
                <p className="text-sm text-muted-foreground mt-1">{viewer.error}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={viewer.clearError}
              >
                <RotateCcwIcon className="mr-2 h-4 w-4" />
                Try Again
              </Button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4">
              {viewer.isLoading && (
                <div className="text-center text-muted-foreground py-8">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                  <p className="mt-2">Loading PDF document...</p>
                </div>
              )}

              <Document
                file={documentUrl}
                onLoadSuccess={viewer.onDocumentLoadSuccess}
                onLoadError={viewer.onDocumentLoadError}
                options={pdfOptions}
                loading={
                  <div className="text-muted-foreground">Initializing...</div>
                }
                error={
                  <div className="text-center space-y-4 py-8">
                    <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-status-error/10">
                      <AlertCircleIcon className="h-6 w-6 text-status-error" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">
                        Unable to Load PDF
                      </h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        The document could not be rendered
                      </p>
                    </div>
                  </div>
                }
              >
                {!viewer.isLoading && viewer.numPages && (
                  <Page
                    pageNumber={viewer.currentPage}
                    scale={viewer.scale}
                    width={containerWidth}
                    renderTextLayer={true}
                    renderAnnotationLayer={false}
                  />
                )}
              </Document>

              {/* Page indicator at bottom */}
              {!viewer.isLoading && viewer.numPages && (
                <div className="text-xs text-muted-foreground">
                  Page {viewer.currentPage} of {viewer.numPages}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
