import { test, expect } from "bun:test"
import { renderHook, act } from "@testing-library/react"
import { usePDFViewer } from "./usePDFViewer"

test("should initialize with scale 1", () => {
  const { result } = renderHook(() => usePDFViewer({ containerWidth: 612 }))
  expect(result.current.scale).toBe(1)
})

test("should start with zoom out button disabled (at minZoom)", () => {
  const { result } = renderHook(() => usePDFViewer({ containerWidth: 612 }))
  expect(result.current.scale).toBeLessThanOrEqual(result.current.minZoom)
})

test("clicking zoom in should enable zoom out button", () => {
  const { result } = renderHook(() => usePDFViewer({ containerWidth: 612 }))
  expect(result.current.scale <= result.current.minZoom).toBe(true)

  act(() => {
    result.current.zoomIn()
  })

  expect(result.current.scale > result.current.minZoom).toBe(true)
})

test("clicking zoom in then zoom out should go back to minZoom", () => {
  const { result } = renderHook(() => usePDFViewer({ containerWidth: 612 }))

  act(() => {
    result.current.zoomIn() // 100% -> 120%
  })
  expect(Math.round(result.current.scale * 100)).toBe(120)

  act(() => {
    result.current.zoomOut() // 120% -> 100%
  })
  expect(Math.round(result.current.scale * 100)).toBe(100)
  expect(result.current.scale <= result.current.minZoom).toBe(true)
})

test("sequence: zoom in, zoom in, zoom out, zoom out should work correctly", () => {
  const { result } = renderHook(() => usePDFViewer({ containerWidth: 612 }))

  // Start: 100%
  expect(Math.round(result.current.scale * 100)).toBe(100)

  // Zoom in: 100 * 1.2 = 120%
  act(() => result.current.zoomIn())
  expect(Math.round(result.current.scale * 100)).toBe(120)
  expect(result.current.scale > result.current.minZoom).toBe(true)

  // Zoom in: 120 * 1.2 = 144%
  act(() => result.current.zoomIn())
  expect(Math.round(result.current.scale * 100)).toBe(144)

  // Zoom out: 144 / 1.2 = 120%
  act(() => result.current.zoomOut())
  expect(Math.round(result.current.scale * 100)).toBe(120)
  expect(result.current.scale > result.current.minZoom).toBe(true)

  // Zoom out: 120 / 1.2 = 100%
  act(() => result.current.zoomOut())
  expect(Math.round(result.current.scale * 100)).toBe(100)
  expect(result.current.scale <= result.current.minZoom).toBe(true)
})

test("should NOT go to 235% when doing zoom in then zoom out", () => {
  const { result } = renderHook(() => usePDFViewer({ containerWidth: 612 }))

  act(() => {
    result.current.zoomIn() // 100% -> 120%
  })
  expect(Math.round(result.current.scale * 100)).toBe(120)

  act(() => {
    result.current.zoomOut() // 120% -> 100%, NOT 235%
  })
  expect(Math.round(result.current.scale * 100)).toBe(100)
  expect(result.current.scale).not.toBe(2.35)
})

test("zoom in button should disable at maxZoom", () => {
  const { result } = renderHook(() => usePDFViewer({ containerWidth: 612 }))

  // Zoom in many times
  act(() => {
    for (let i = 0; i < 20; i++) {
      result.current.zoomIn()
    }
  })

  expect(result.current.scale >= result.current.maxZoom).toBe(true)
})

test("zoom out button should disable at minZoom", () => {
  const { result } = renderHook(() => usePDFViewer({ containerWidth: 612 }))

  // Zoom in first
  act(() => {
    result.current.zoomIn()
    result.current.zoomIn()
  })

  // Zoom out many times
  act(() => {
    for (let i = 0; i < 20; i++) {
      result.current.zoomOut()
    }
  })

  expect(result.current.scale <= result.current.minZoom).toBe(true)
})

test("fitToWidth should reset to minZoom", () => {
  const { result } = renderHook(() => usePDFViewer({ containerWidth: 612 }))

  // Zoom in multiple times
  act(() => {
    result.current.zoomIn()
    result.current.zoomIn()
    result.current.zoomIn()
  })
  expect(result.current.scale).toBeGreaterThan(1.5)

  // Reset to fit to width
  act(() => {
    result.current.fitToWidth()
  })
  expect(result.current.scale).toBe(result.current.minZoom)
})

test("minZoom and maxZoom should be stable across renders", () => {
  const { result } = renderHook(
    ({ width }) => usePDFViewer({ containerWidth: width }),
    { initialProps: { width: 612 } }
  )

  const initialMinZoom = result.current.minZoom
  const initialMaxZoom = result.current.maxZoom

  // Do some zoom operations
  act(() => {
    result.current.zoomIn()
    result.current.zoomIn()
  })

  // minZoom and maxZoom should NOT have changed
  expect(result.current.minZoom).toBe(initialMinZoom)
  expect(result.current.maxZoom).toBe(initialMaxZoom)
})

