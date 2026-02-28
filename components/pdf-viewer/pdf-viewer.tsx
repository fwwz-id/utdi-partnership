"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ZoomInIcon,
  ZoomOutIcon,
  MaximizeIcon,
  MinusIcon,
  AlertCircleIcon,
  RotateCcwIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from "@/lib/utils";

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
  const [numPages, setNumPages] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [scale, setScale] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  
  // Pan mode state
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });

  // Debug: Log the document URL
  useEffect(() => {
    console.log("PDFViewer received URL:", documentUrl);
  }, [documentUrl]);

  // Update container width on mount and resize
  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.clientWidth - 40); // Subtract padding
      }
    };

    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  // Handle document load success
  const onDocumentLoadSuccess = useCallback(
    ({ numPages: nextNumPages }: { numPages: number }) => {
      console.log("PDF loaded successfully, pages:", nextNumPages);
      setNumPages(nextNumPages);
      setCurrentPage(1);
      setIsLoading(false);
      setError(null);
    },
    [],
  );

  // Handle document load error
  const onDocumentLoadError = useCallback((error: Error) => {
    console.error("PDF load error:", error);
    console.error("Error message:", error?.message);
    console.error("Error stack:", error?.stack);

    const errorMessage =
      error?.message || "Failed to load PDF document. Please try again.";

    // Categorize error
    if (errorMessage.includes("404") || errorMessage.includes("not found")) {
      setError(
        "Document not found. The file may have been deleted or is unavailable.",
      );
    } else if (errorMessage.includes("network")) {
      setError(
        "Network error while loading document. Please check your connection.",
      );
    } else if (
      errorMessage.includes("corrupt") ||
      errorMessage.includes("malformed")
    ) {
      setError(
        "The PDF file appears to be corrupted. Please upload a new version.",
      );
    } else if (
      errorMessage.includes("format") ||
      errorMessage.includes("type")
    ) {
      setError(
        "Invalid file format. Please ensure you are uploading a valid PDF file.",
      );
    } else {
      setError(errorMessage);
    }
    setIsLoading(false);
  }, []);

  // Navigation handlers
  const goToPreviousPage = useCallback(() => {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  }, []);

  const goToNextPage = useCallback(() => {
    setCurrentPage((prev) => (numPages ? Math.min(prev + 1, numPages) : prev));
  }, [numPages]);

  // Calculate fit-to-width scale based on container
  const fitToWidthScale = containerWidth > 0 ? containerWidth / 612 : 1;
  const maxZoom = Math.max(2, fitToWidthScale * 2); // At least 2x or 2x fit-to-width

  // Zoom handlers
  const zoomIn = useCallback(() => {
    setScale((prev) => Math.min(prev + 0.25, maxZoom));
  }, [maxZoom]);

  const zoomOut = useCallback(() => {
    setScale((prev) => Math.max(prev - 0.25, fitToWidthScale));
  }, [fitToWidthScale]);

  const fitToPage = useCallback(() => {
    setScale(fitToWidthScale);
  }, [fitToWidthScale]);

  const fitToWidth = useCallback(() => {
    setScale(fitToWidthScale);
  }, [fitToWidthScale]);

  // Check if panning is needed (when zoomed beyond fit-to-width)
  const canPan = scale > fitToWidthScale * 1.05; // Small buffer

  // Pan mode handlers - work on the scrollable Card container
  const handlePanStart = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!canPan) return;

    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

    setIsPanning(true);
    setPanStart({ x: clientX, y: clientY });
    e.preventDefault();
  }, [canPan]);

  const handlePanMove = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!isPanning || !containerRef.current) return;

    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

    const deltaX = clientX - panStart.x;
    const deltaY = clientY - panStart.y;

    // Scroll the Card container (the actual scrollable element)
    containerRef.current.scrollLeft -= deltaX;
    containerRef.current.scrollTop -= deltaY;

    // Update pan start for smooth continuous panning
    setPanStart({ x: clientX, y: clientY });
    e.preventDefault();
  }, [isPanning, panStart]);

  const handlePanEnd = useCallback(() => {
    setIsPanning(false);
  }, []);

  // Handle page number input
  const handlePageInputChange = (value: string) => {
    const pageNum = parseInt(value, 10);
    if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= (numPages || 1)) {
      setCurrentPage(pageNum);
    }
  };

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
                  disabled={scale >= maxZoom}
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
              <>
                <Alert variant="destructive">
                  <AlertCircleIcon className="h-4 w-4" />
                  <AlertTitle>Error Loading Document</AlertTitle>
                  <AlertDescription className="mt-2">{error}</AlertDescription>
                </Alert>
                <Button
                  onClick={() => {
                    setError(null);
                    setIsLoading(true);
                  }}
                >
                  <RotateCcwIcon className="mr-2 h-4 w-4" />
                  Retry
                </Button>
              </>
            )}

            {isLoading && (
              <div className="text-sm text-muted-foreground">
                Loading PDF...
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* PDF Container */}
      <Card
        ref={containerRef}
        className={cn(
          "overflow-auto bg-muted/50",
          isLoading ? "flex items-center justify-center min-h-96" : "",
          canPan ? "cursor-grab active:cursor-grabbing" : "",
        )}
        onMouseDown={handlePanStart}
        onMouseMove={handlePanMove}
        onMouseUp={handlePanEnd}
        onMouseLeave={handlePanEnd}
        onTouchStart={handlePanStart}
        onTouchMove={handlePanMove}
        onTouchEnd={handlePanEnd}
      >
        <CardContent className="p-5">
          {error ? (
            <div className="text-center space-y-4 py-8">
              <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-status-error/10">
                <AlertCircleIcon className="h-6 w-6 text-status-error" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">
                  Failed to Load Document
                </h3>
                <p className="text-sm text-muted-foreground mt-1">{error}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setError(null);
                  setIsLoading(true);
                }}
              >
                <RotateCcwIcon className="mr-2 h-4 w-4" />
                Try Again
              </Button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4">
              {isLoading && (
                <div className="text-center text-muted-foreground py-8">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                  <p className="mt-2">Loading PDF document...</p>
                </div>
              )}

              <Document
                file={documentUrl}
                onLoadSuccess={onDocumentLoadSuccess}
                onLoadError={onDocumentLoadError}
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
                {!isLoading && numPages && (
                  <Page
                    pageNumber={currentPage}
                    scale={scale}
                    width={containerWidth}
                    renderTextLayer={true}
                    renderAnnotationLayer={false}
                  />
                )}
              </Document>

              {/* Page indicator at bottom */}
              {!isLoading && numPages && (
                <div className="text-xs text-muted-foreground">
                  Page {currentPage} of {numPages}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
