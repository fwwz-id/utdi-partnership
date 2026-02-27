/**
 * Annotation utilities for coordinate conversion and helpers
 * Handles conversion between pixel coordinates (screen) and PDF coordinates
 */

/**
 * Standard PDF page dimensions (in points, not pixels)
 * A4 paper size: 8.5" x 11" = 612 x 792 points
 */
const STANDARD_PDF_WIDTH = 612
const STANDARD_PDF_HEIGHT = 792

/**
 * Convert pixel coordinates to PDF coordinates
 * @param pixelX - X position in pixels (screen)
 * @param pixelY - Y position in pixels (screen)
 * @param pageWidth - Current rendered page width in pixels
 * @param pageHeight - Current rendered page height in pixels
 * @returns {x, y} in PDF coordinate space (0-612, 0-792)
 */
export function pixelToPdfCoordinate(
  pixelX: number,
  pixelY: number,
  pageWidth: number,
  pageHeight: number
): { x: number; y: number } {
  const scaleX = STANDARD_PDF_WIDTH / pageWidth
  const scaleY = STANDARD_PDF_HEIGHT / pageHeight

  return {
    x: Math.round(pixelX * scaleX),
    y: Math.round(pixelY * scaleY),
  }
}

/**
 * Convert PDF coordinates to pixel coordinates (for rendering)
 * @param pdfX - X position in PDF space (0-612)
 * @param pdfY - Y position in PDF space (0-792)
 * @param pageWidth - Current rendered page width in pixels
 * @param pageHeight - Current rendered page height in pixels
 * @returns {x, y} in pixel coordinate space
 */
export function pdfCoordinateToPixel(
  pdfX: number,
  pdfY: number,
  pageWidth: number,
  pageHeight: number
): { x: number; y: number } {
  const scaleX = pageWidth / STANDARD_PDF_WIDTH
  const scaleY = pageHeight / STANDARD_PDF_HEIGHT

  return {
    x: Math.round(pdfX * scaleX),
    y: Math.round(pdfY * scaleY),
  }
}

/**
 * Convert rectangle dimensions from pixels to PDF space
 * @param pixelRect - Rectangle in pixel space {x, y, width, height}
 * @param pageWidth - Current rendered page width in pixels
 * @param pageHeight - Current rendered page height in pixels
 * @returns Rectangle in PDF space
 */
export function pixelRectToPdfRect(
  pixelRect: { x: number; y: number; width: number; height: number },
  pageWidth: number,
  pageHeight: number
): { x: number; y: number; width: number; height: number } {
  const scaleX = STANDARD_PDF_WIDTH / pageWidth
  const scaleY = STANDARD_PDF_HEIGHT / pageHeight

  return {
    x: Math.round(pixelRect.x * scaleX),
    y: Math.round(pixelRect.y * scaleY),
    width: Math.round(pixelRect.width * scaleX),
    height: Math.round(pixelRect.height * scaleY),
  }
}

/**
 * Convert rectangle dimensions from PDF space to pixels
 * @param pdfRect - Rectangle in PDF space {x, y, width, height}
 * @param pageWidth - Current rendered page width in pixels
 * @param pageHeight - Current rendered page height in pixels
 * @returns Rectangle in pixel space
 */
export function pdfRectToPixelRect(
  pdfRect: { x: number; y: number; width: number; height: number },
  pageWidth: number,
  pageHeight: number
): { x: number; y: number; width: number; height: number } {
  const scaleX = pageWidth / STANDARD_PDF_WIDTH
  const scaleY = pageHeight / STANDARD_PDF_HEIGHT

  return {
    x: Math.round(pdfRect.x * scaleX),
    y: Math.round(pdfRect.y * scaleY),
    width: Math.round(pdfRect.width * scaleX),
    height: Math.round(pdfRect.height * scaleY),
  }
}

/**
 * Clamp coordinates to stay within page bounds
 * @param x - X coordinate
 * @param y - Y coordinate
 * @param maxX - Maximum X value (PDF width)
 * @param maxY - Maximum Y value (PDF height)
 * @returns Clamped {x, y}
 */
export function clampCoordinates(
  x: number,
  y: number,
  maxX: number = STANDARD_PDF_WIDTH,
  maxY: number = STANDARD_PDF_HEIGHT
): { x: number; y: number } {
  return {
    x: Math.max(0, Math.min(x, maxX)),
    y: Math.max(0, Math.min(y, maxY)),
  }
}

/**
 * Validate annotation coordinates are within page bounds
 * @param annotation - Annotation with x, y, width, height
 * @param maxX - Maximum X (PDF width)
 * @param maxY - Maximum Y (PDF height)
 * @returns true if valid, false otherwise
 */
export function isValidAnnotation(
  annotation: { x: number; y: number; width: number; height: number },
  maxX: number = STANDARD_PDF_WIDTH,
  maxY: number = STANDARD_PDF_HEIGHT
): boolean {
  return (
    annotation.x >= 0 &&
    annotation.y >= 0 &&
    annotation.x + annotation.width <= maxX &&
    annotation.y + annotation.height <= maxY &&
    annotation.width > 0 &&
    annotation.height > 0
  )
}

/**
 * Calculate intersection between two rectangles
 * Useful for checking if annotations overlap
 * @param rect1 - First rectangle
 * @param rect2 - Second rectangle
 * @returns Intersection rectangle or null if no overlap
 */
export function getRectIntersection(
  rect1: { x: number; y: number; width: number; height: number },
  rect2: { x: number; y: number; width: number; height: number }
): {
  x: number
  y: number
  width: number
  height: number
} | null {
  const x1 = Math.max(rect1.x, rect2.x)
  const y1 = Math.max(rect1.y, rect2.y)
  const x2 = Math.min(rect1.x + rect1.width, rect2.x + rect2.width)
  const y2 = Math.min(rect1.y + rect1.height, rect2.y + rect2.height)

  if (x2 > x1 && y2 > y1) {
    return {
      x: x1,
      y: y1,
      width: x2 - x1,
      height: y2 - y1,
    }
  }

  return null
}

/**
 * Check if a point is within a rectangle
 * @param x - Point X coordinate
 * @param y - Point Y coordinate
 * @param rect - Rectangle to check
 * @returns true if point is inside rectangle
 */
export function isPointInRect(
  x: number,
  y: number,
  rect: { x: number; y: number; width: number; height: number }
): boolean {
  return (
    x >= rect.x &&
    x <= rect.x + rect.width &&
    y >= rect.y &&
    y <= rect.y + rect.height
  )
}

/**
 * Get normalized rectangle (always positive width/height)
 * Useful when drawing rectangles in any direction
 * @param startX - Starting X
 * @param startY - Starting Y
 * @param endX - Ending X
 * @param endY - Ending Y
 * @returns Normalized rectangle
 */
export function getNormalizedRect(
  startX: number,
  startY: number,
  endX: number,
  endY: number
): { x: number; y: number; width: number; height: number } {
  const x = Math.min(startX, endX)
  const y = Math.min(startY, endY)
  const width = Math.abs(endX - startX)
  const height = Math.abs(endY - startY)

  return { x, y, width, height }
}

/**
 * Annotation type guard
 */
export type AnnotationType = "highlight" | "comment"

export function isValidAnnotationType(type: unknown): type is AnnotationType {
  return type === "highlight" || type === "comment"
}

/**
 * Create annotation metadata
 * @param pageNumber - Page number (1-based)
 * @param type - Annotation type
 * @param content - Annotation content
 * @param x - X coordinate (PDF space)
 * @param y - Y coordinate (PDF space)
 * @param width - Annotation width
 * @param height - Annotation height
 * @returns Annotation object
 */
export function createAnnotationMetadata(
  pageNumber: number,
  type: AnnotationType,
  content: string,
  x: number,
  y: number,
  width: number,
  height: number
) {
  return {
    pageNumber,
    type,
    content,
    x: Math.round(x),
    y: Math.round(y),
    width: Math.round(width),
    height: Math.round(height),
    createdAt: new Date(),
  }
}
