import { useState, useCallback, useRef } from "react"

type UsePDFViewerProps = {
  containerWidth: number
}

export function usePDFViewer({ containerWidth }: UsePDFViewerProps) {
  const [numPages, setNumPages] = useState<number | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [scale, setScale] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isPanMode, setIsPanMode] = useState(false)
  const [isPanning, setIsPanning] = useState(false)
  const [panStart, setPanStart] = useState({ x: 0, y: 0 })
  const containerRef = useRef<HTMLDivElement>(null)

  // Standard PDF width (A4)
  const PDF_WIDTH = 612

  // Calculate fit-to-width scale
  const fitToWidthScale = containerWidth > 0 ? containerWidth / PDF_WIDTH : 1

  // Min and max zoom based on container
  const minZoom = fitToWidthScale
  const maxZoom = Math.max(3, fitToWidthScale * 3)

  // Check if panning is available
  const canPan = scale > fitToWidthScale * 1.05

  // Document handlers
  const onDocumentLoadSuccess = useCallback(
    ({ numPages: nextNumPages }: { numPages: number }) => {
      console.log("PDF loaded successfully, pages:", nextNumPages)
      setNumPages(nextNumPages)
      setCurrentPage(1)
      setIsLoading(false)
      setError(null)
    },
    [],
  )

  const onDocumentLoadError = useCallback((error: Error) => {
    console.error("PDF load error:", error)
    const errorMessage = error?.message || "Failed to load PDF document. Please try again."

    if (errorMessage.includes("404") || errorMessage.includes("not found")) {
      setError("Document not found. The file may have been deleted or is unavailable.")
    } else if (errorMessage.includes("network")) {
      setError("Network error while loading document. Please check your connection.")
    } else if (errorMessage.includes("corrupt") || errorMessage.includes("malformed")) {
      setError("The PDF file appears to be corrupted. Please upload a new version.")
    } else if (errorMessage.includes("format") || errorMessage.includes("type")) {
      setError("Invalid file format. Please ensure you are uploading a valid PDF file.")
    } else {
      setError(errorMessage)
    }
    setIsLoading(false)
  }, [])

  // Navigation handlers
  const goToPreviousPage = useCallback(() => {
    setCurrentPage((prev) => Math.max(prev - 1, 1))
  }, [])

  const goToNextPage = useCallback(() => {
    setCurrentPage((prev) => (numPages ? Math.min(prev + 1, numPages) : prev))
  }, [numPages])

  // Zoom handlers - multiply/divide for proper scaling
  // Dependencies removed to prevent stale closures with changing minZoom/maxZoom
  const zoomIn = useCallback(() => {
    setScale((prev) => {
      const newScale = prev * 1.2
      // Clamp to maxZoom at the time of zoom (not at definition time)
      return Math.min(newScale, Math.max(3, fitToWidthScale * 3))
    })
  }, [fitToWidthScale])

  const zoomOut = useCallback(() => {
    setScale((prev) => {
      const newScale = prev / 1.2
      // Clamp to minZoom at the time of zoom (not at definition time)
      return Math.max(newScale, fitToWidthScale)
    })
  }, [fitToWidthScale])

  const fitToPage = useCallback(() => {
    setScale(minZoom)
  }, [minZoom])

  const fitToWidth = useCallback(() => {
    setScale(minZoom)
  }, [minZoom])

  // Pan mode handlers
  const handlePanStart = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      if (!isPanMode || !canPan) return

      const clientX = "touches" in e ? e.touches[0].clientX : e.clientX
      const clientY = "touches" in e ? e.touches[0].clientY : e.clientY

      setIsPanning(true)
      setPanStart({ x: clientX, y: clientY })
      e.preventDefault()
    },
    [isPanMode, canPan],
  )

  const handlePanMove = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      if (!isPanning || !containerRef.current) return

      const clientX = "touches" in e ? e.touches[0].clientX : e.clientX
      const clientY = "touches" in e ? e.touches[0].clientY : e.clientY

      const deltaX = clientX - panStart.x
      const deltaY = clientY - panStart.y

      containerRef.current.scrollLeft -= deltaX
      containerRef.current.scrollTop -= deltaY

      setPanStart({ x: clientX, y: clientY })
      e.preventDefault()
    },
    [isPanning, panStart],
  )

  const handlePanEnd = useCallback(() => {
    setIsPanning(false)
  }, [])

  // Page input handler
  const handlePageInputChange = (value: string) => {
    const pageNum = parseInt(value, 10)
    if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= (numPages || 1)) {
      setCurrentPage(pageNum)
    }
  }

  // Clear error handler
  const clearError = useCallback(() => {
    setError(null)
    setIsLoading(true)
  }, [])

  return {
    // State
    numPages,
    currentPage,
    scale,
    isLoading,
    error,
    isPanMode,
    isPanning,
    canPan,
    containerRef,
    minZoom,
    maxZoom,

    // Document handlers
    onDocumentLoadSuccess,
    onDocumentLoadError,

    // Navigation
    goToPreviousPage,
    goToNextPage,

    // Zoom
    zoomIn,
    zoomOut,
    fitToPage,
    fitToWidth,

    // Pan
    setIsPanMode,
    handlePanStart,
    handlePanMove,
    handlePanEnd,

    // Utils
    handlePageInputChange,
    clearError,
  }
}
