"use client"

import React, { ReactNode } from "react"
import { PDFErrorHandler, PDFErrorType } from "./pdf-error-handler"

export type PDFErrorBoundaryProps = {
  children: ReactNode
  fileName?: string
  onError?: (error: Error) => void
  fallback?: (error: Error) => ReactNode
}

export class PDFErrorBoundary extends React.Component<
  PDFErrorBoundaryProps,
  { hasError: boolean; error: Error | null }
> {
  constructor(props: PDFErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("PDF Error Boundary caught:", error, errorInfo)
    this.props.onError?.(error)
  }

  determinePDFErrorType(error: Error): PDFErrorType {
    const message = error.message.toLowerCase()

    if (message.includes("404") || message.includes("not found")) {
      return "NOT_FOUND"
    }
    if (message.includes("invalid") || message.includes("malformed")) {
      return "INVALID_URL"
    }
    if (message.includes("network") || message.includes("fetch")) {
      return "LOAD_FAILED"
    }
    if (message.includes("render") || message.includes("canvas")) {
      return "RENDER_FAILED"
    }
    if (message.includes("corrupt")) {
      return "CORRUPTED"
    }
    if (message.includes("format") || message.includes("unsupported")) {
      return "UNSUPPORTED"
    }

    return "UNKNOWN"
  }

  render() {
    if (this.state.hasError && this.state.error) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback(this.state.error)
      }

      // Use default error handler
      return (
        <PDFErrorHandler
          error={this.determinePDFErrorType(this.state.error)}
          fileName={this.props.fileName}
          onRetry={() => {
            this.setState({ hasError: false, error: null })
          }}
        />
      )
    }

    return this.props.children
  }
}
