import { test, expect } from "bun:test"
import { renderHook, act } from "@testing-library/react"
import { usePDFViewer } from "./usePDFViewer"

test("should initialize with scale 1", () => {
  const { result } = renderHook(() => usePDFViewer({ containerWidth: 612 }))
  expect(result.current.scale).toBe(1)
})

test("should start with zoom out button ENABLED (scale 100% > minZoom 50%)", () => {
  const { result } = renderHook(() => usePDFViewer({ containerWidth: 612 }))
  // Default scale is 100%, minZoom is 50%, so zoom out should be ENABLED
  expect(result.current.scale).toBe(1)
  expect(result.current.minZoom).toBe(0.5)
  expect(result.current.scale > result.current.minZoom).toBe(true)
  expect(result.current.scale <= result.current.minZoom).toBe(false)
})

test("clicking zoom in should keep zoom out button enabled", () => {
  const { result } = renderHook(() => usePDFViewer({ containerWidth: 612 }))
  expect(result.current.scale > result.current.minZoom).toBe(true)

  act(() => {
    result.current.zoomIn()
  })

  expect(result.current.scale > result.current.minZoom).toBe(true)
})

test("clicking zoom in then zoom out should go back to original scale", () => {
  const { result } = renderHook(() => usePDFViewer({ containerWidth: 612 }))

  act(() => {
    result.current.zoomIn() // 100% -> 120%
  })
  expect(Math.round(result.current.scale * 100)).toBe(120)

  act(() => {
    result.current.zoomOut() // 120% -> 100%
  })
  expect(Math.round(result.current.scale * 100)).toBe(100)
  expect(result.current.scale > result.current.minZoom).toBe(true) // 100% > 50%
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
  expect(result.current.scale > result.current.minZoom).toBe(true) // 100% > 50%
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

test("fitToWidth should reset to fitToWidthScale", () => {
  const { result } = renderHook(() => usePDFViewer({ containerWidth: 612 }))

  // Zoom in multiple times
  act(() => {
    result.current.zoomIn()
    result.current.zoomIn()
    result.current.zoomIn()
  })
  expect(result.current.scale).toBeGreaterThan(1.5)

  // Reset to fit to width (should be fitToWidthScale = 612/612 = 1)
  act(() => {
    result.current.fitToWidth()
  })
  expect(result.current.scale).toBe(1)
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

test("zoom out should NEVER scale up - it should always decrease or stay the same", () => {
  const { result } = renderHook(() => usePDFViewer({ containerWidth: 612 }))

  // Start at 100%
  const startScale = result.current.scale
  expect(startScale).toBe(1)

  // Zoom in to 120%
  act(() => {
    result.current.zoomIn()
  })
  const afterZoomIn = result.current.scale
  expect(afterZoomIn).toBe(1.2)

  // Zoom out - should go DOWN to 100%, NOT UP
  act(() => {
    result.current.zoomOut()
  })
  expect(result.current.scale).toBeLessThan(afterZoomIn)
  expect(result.current.scale).toBe(startScale)
})

test("zoom out should only be disabled at minZoom (50%)", () => {
  const { result } = renderHook(() => usePDFViewer({ containerWidth: 612 }))

  // At 100%: zoom out should be ENABLED (100% > 50%)
  expect(result.current.scale).toBe(1)
  expect(result.current.scale > result.current.minZoom).toBe(true)

  // Zoom out multiple times to approach 50%
  act(() => {
    result.current.zoomOut()
    result.current.zoomOut()
    result.current.zoomOut()
    result.current.zoomOut()
  })
  
  // Should be at or very close to minZoom (0.5)
  expect(result.current.scale).toBeLessThanOrEqual(0.6)
  expect(result.current.scale >= result.current.minZoom).toBe(true)
})

test("zoom out should consistently decrease scale, never increase", () => {
  const { result } = renderHook(() => usePDFViewer({ containerWidth: 612 }))

  // Zoom in to high scale
  act(() => {
    for (let i = 0; i < 3; i++) {
      result.current.zoomIn()
    }
  })
  const highScale = result.current.scale
  expect(highScale).toBeGreaterThan(1.5)

  // Zoom out 2 times - each should decrease
  const scales: number[] = [highScale]
  act(() => {
    result.current.zoomOut()
    scales.push(result.current.scale)

    result.current.zoomOut()
    scales.push(result.current.scale)
  })

  // Verify each zoom out decreased the scale
  expect(scales[1]).toBeLessThanOrEqual(scales[0]) // allows floating point equality
  expect(scales[2]).toBeLessThanOrEqual(scales[1])

  // CRITICAL: Verify zoom out NEVER increased scale
  for (let i = 1; i < scales.length; i++) {
    expect(scales[i]).toBeLessThanOrEqual(scales[i - 1])
    // Make sure it's not accidentally zooming in
    expect(scales[i]).not.toBeGreaterThan(scales[i - 1])
  }
})

test("zoom out at 50% should be disabled, but at 51% should work", () => {
  const { result } = renderHook(() => usePDFViewer({ containerWidth: 612 }))

  // minZoom is fixed at 0.5 (50%)
  const minZoom = result.current.minZoom
  expect(minZoom).toBe(0.5)

  // Start at 100%, which is > minZoom
  expect(result.current.scale).toBe(1)
  expect(result.current.scale > minZoom).toBe(true)

  // Zoom out to 100/1.2 = 83.3%
  act(() => {
    result.current.zoomOut()
  })
  expect(Math.round(result.current.scale * 100)).toBe(83)
  expect(result.current.scale > minZoom).toBe(true)

  // Keep zooming out until we hit 50%
  act(() => {
    result.current.zoomOut() // 83% -> 69%
    result.current.zoomOut() // 69% -> 57%
    result.current.zoomOut() // 57% -> 48% (should be clamped to 50%)
  })
  expect(result.current.scale).toBe(0.5)
  expect(result.current.scale <= minZoom).toBe(true)
})

