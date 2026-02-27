"use client"

import { useState, useMemo } from "react"
import { pdfRectToPixelRect } from "@/lib/annotation-utils"
import { AnnotationCard } from "./annotation-card"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

export type Annotation = {
  id: string
  pageNumber: number
  positionX: number
  positionY: number
  width: number
  height: number
  type: "highlight" | "comment"
  content: string
  createdAt: Date
  user: {
    id: string
    name: string
    email: string
  }
}

export type AnnotationLayerProps = {
  annotations: Annotation[]
  currentPage?: number
  pageWidth: number
  pageHeight: number
  onAnnotationDelete?: (id: string) => void
  isEditable?: boolean
}

export function AnnotationLayer({
  annotations,
  currentPage = 1,
  pageWidth,
  pageHeight,
  onAnnotationDelete,
  isEditable = false,
}: AnnotationLayerProps) {
  const [selectedAnnotationId, setSelectedAnnotationId] = useState<string | null>(
    null
  )

  // Filter annotations for current page
  const currentPageAnnotations = useMemo(
    () => annotations.filter((a) => a.pageNumber === currentPage),
    [annotations, currentPage]
  )

  if (currentPageAnnotations.length === 0) {
    return null
  }

  return (
    <div className="relative">
      {currentPageAnnotations.map((annotation) => {
        // Convert PDF coordinates to pixel coordinates
        const pixelRect = pdfRectToPixelRect(
          {
            x: annotation.positionX,
            y: annotation.positionY,
            width: annotation.width,
            height: annotation.height,
          },
          pageWidth,
          pageHeight
        )

        const baseColor =
          annotation.type === "highlight"
            ? "rgba(255, 235, 59, 0.4)" // Yellow
            : "rgba(76, 175, 80, 0.4)" // Green

        return (
          <Popover key={annotation.id}>
            <PopoverTrigger asChild>
              <button
                className="absolute cursor-pointer hover:opacity-75 transition-opacity group"
                style={{
                  left: `${pixelRect.x}px`,
                  top: `${pixelRect.y}px`,
                  width: `${pixelRect.width}px`,
                  height: `${pixelRect.height}px`,
                  backgroundColor: baseColor,
                  border: `2px solid ${annotation.type === "highlight" ? "#FFC107" : "#4CAF50"}`,
                  zIndex: selectedAnnotationId === annotation.id ? 50 : 10,
                }}
                onClick={() => setSelectedAnnotationId(annotation.id)}
                aria-label={`Annotation: ${annotation.type}`}
              >
                {/* Icon badge */}
                <div className="absolute top-1 left-1 bg-white rounded-full shadow-sm p-1 group-hover:scale-110 transition-transform">
                  {annotation.type === "highlight" ? (
                    <svg
                      className="w-3 h-3 text-yellow-600"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M3 6a1 1 0 011-1h12a1 1 0 011 1v8a1 1 0 01-1 1H4a1 1 0 01-1-1V6z" />
                    </svg>
                  ) : (
                    <svg
                      className="w-3 h-3 text-green-600"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M2 5a2 2 0 012-2h12a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V5z" />
                    </svg>
                  )}
                </div>
              </button>
            </PopoverTrigger>

            <PopoverContent className="w-80 p-0" side="right" align="start">
              <AnnotationCard
                id={annotation.id}
                type={annotation.type}
                content={annotation.content}
                pageNumber={annotation.pageNumber}
                createdAt={annotation.createdAt}
                createdBy={annotation.user}
                onDelete={onAnnotationDelete}
                isEditable={isEditable}
              />
            </PopoverContent>
          </Popover>
        )
      })}
    </div>
  )
}

export default AnnotationLayer
