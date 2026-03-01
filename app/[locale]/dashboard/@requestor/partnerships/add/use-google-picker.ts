"use client"

import { useCallback, useState } from "react"

export type GoogleDriveFile = {
  id: string
  name: string
  mimeType: string
  size?: string
  modifiedTime?: string
}

export function useGooglePicker() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pages, setPages] = useState<GoogleDriveFile[][]>([]) // Array of pages
  const [currentPageIndex, setCurrentPageIndex] = useState(0) // Current page being viewed
  const [nextPageToken, setNextPageToken] = useState<string | null>(null) // Token for fetching next page
  const [hasMore, setHasMore] = useState(false) // Whether more pages can be fetched

  const listDriveFiles = useCallback(
    async (pageToken?: string) => {
      setIsLoading(true)
      setError(null)

      try {
        const params = new URLSearchParams({
          pageSize: "50",
        })

        if (pageToken) {
          params.append("pageToken", pageToken)
        }

        const response = await fetch(`/api/partnership/drive/list?${params}`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        })

        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.error || `Failed to list files: ${response.statusText}`)
        }

        const data = await response.json()
        const newFiles = data.files || []
        const newNextPageToken = data.nextPageToken || null

        // If no pageToken, this is the first page - reset pages array
        if (!pageToken) {
          setPages([newFiles])
          setCurrentPageIndex(0)
        } else {
          // Otherwise append new page to pages array
          setPages((prevPages) => [...prevPages, newFiles])
        }

        setNextPageToken(newNextPageToken)
        setHasMore(!!newNextPageToken)

        return {
          files: newFiles,
          nextPageToken: newNextPageToken,
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to list drive files"
        setError(message)
        console.error("Error listing drive files:", err)
        throw err
      } finally {
        setIsLoading(false)
      }
    },
    []
  )

  // Get all files from all loaded pages (for searching)
  const allFiles = pages.flat()

  // Get files for current page
  const currentPageFiles = pages[currentPageIndex] || []

  // Navigate to next page
  const nextPage = useCallback(() => {
    if (currentPageIndex < pages.length - 1) {
      setCurrentPageIndex((prev) => prev + 1)
    }
  }, [currentPageIndex, pages.length])

  // Navigate to previous page
  const prevPage = useCallback(() => {
    if (currentPageIndex > 0) {
      setCurrentPageIndex((prev) => prev - 1)
    }
  }, [currentPageIndex])

  // Load next page from API if not already loaded
  const loadNextPage = useCallback(async () => {
    if (hasMore) {
      await listDriveFiles(nextPageToken || undefined)
    }
  }, [hasMore, nextPageToken, listDriveFiles])

  const selectFile = useCallback(
    (file: GoogleDriveFile) => {
      return file
    },
    []
  )

  return {
    listDriveFiles,
    selectFile,
    allFiles, // All files from all pages (for searching)
    currentPageFiles, // Files for current page (for display)
    currentPageIndex, // Current page number
    totalPages: pages.length, // Total pages loaded
    hasMore, // Whether more pages exist on server
    canGoNext: currentPageIndex < pages.length - 1 || hasMore, // Can navigate to next
    canGoPrev: currentPageIndex > 0, // Can navigate to previous
    nextPage, // Navigate to next page
    prevPage, // Navigate to previous page
    loadNextPage, // Load next page from API
    isLoading,
    error,
  }
}

