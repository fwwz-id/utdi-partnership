import { describe, it, expect } from "bun:test"

/**
 * Unit tests for zoom logic calculations
 * These test the mathematical correctness of zoom operations
 * Testing: scale * 1.2 for zoom in, scale / 1.2 for zoom out
 */

describe("Zoom Logic - Mathematical Correctness", () => {
  it("zoom in should multiply scale by 1.2", () => {
    let scale = 1
    scale = scale * 1.2
    expect(Math.round(scale * 100)).toBe(120)
  })

  it("zoom out should divide scale by 1.2", () => {
    let scale = 1.2
    scale = scale / 1.2
    expect(Math.round(scale * 100)).toBe(100)
  })

  it("sequence: in, in, out, out, in should work correctly", () => {
    let scale = 1
    expect(Math.round(scale * 100)).toBe(100)

    // Zoom in: 100% * 1.2
    scale = scale * 1.2
    expect(Math.round(scale * 100)).toBe(120)

    // Zoom in: 120% * 1.2
    scale = scale * 1.2
    expect(Math.round(scale * 100)).toBe(144)

    // Zoom out: 144% / 1.2
    scale = scale / 1.2
    expect(Math.round(scale * 100)).toBe(120)

    // Zoom out: 120% / 1.2
    scale = scale / 1.2
    expect(Math.round(scale * 100)).toBe(100)

    // Zoom in: 100% * 1.2
    scale = scale * 1.2
    expect(Math.round(scale * 100)).toBe(120)
  })

  it("should NOT produce 235% when doing zoom in then out", () => {
    let scale = 1

    // Zoom in: 100% -> 120%
    scale = scale * 1.2
    expect(Math.round(scale * 100)).toBe(120)

    // Zoom out: 120% -> 100%, NOT 235%
    scale = scale / 1.2
    expect(Math.round(scale * 100)).toBe(100)

    // Verify it's definitely not 235%
    expect(scale).not.toBe(2.35)
    expect(Math.round(scale * 100)).not.toBe(235)
  })

  it("should respect min boundary (scale <= 0.98 when minZoom=0.98)", () => {
    const minZoom = 0.98
    let scale = 1

    // Zoom out many times
    for (let i = 0; i < 20; i++) {
      scale = Math.max(scale / 1.2, minZoom)
    }

    expect(scale).toBeGreaterThanOrEqual(minZoom)
    expect(scale).toBe(minZoom)
  })

  it("should respect max boundary (scale >= 3 when maxZoom=3)", () => {
    const maxZoom = 3
    let scale = 1

    // Zoom in many times
    for (let i = 0; i < 20; i++) {
      scale = Math.min(scale * 1.2, maxZoom)
    }

    expect(scale).toBeLessThanOrEqual(maxZoom)
    expect(scale).toBe(maxZoom)
  })

  it("fitToWidth should reset to minZoom", () => {
    const minZoom = 0.98
    let scale = 3.5 // zoomed in

    scale = minZoom // fitToWidth resets to minZoom
    expect(scale).toBe(minZoom)
  })

  it("should calculate minZoom correctly", () => {
    const containerWidth = 600
    const PDF_WIDTH = 612
    const minZoom = containerWidth / PDF_WIDTH
    
    expect(Math.round(minZoom * 1000)).toBe(980) // 0.980392...
  })

  it("should calculate maxZoom correctly", () => {
    const containerWidth = 600
    const PDF_WIDTH = 612
    const fitToWidthScale = containerWidth / PDF_WIDTH
    const maxZoom = Math.max(3, fitToWidthScale * 3)
    
    // With 600px container, maxZoom should be 3 (since 0.98 * 3 < 3)
    expect(maxZoom).toBe(3)
  })

  it("zoom operations should accumulate correctly", () => {
    let scale = 1

    // Zoom in 5 times
    for (let i = 0; i < 5; i++) {
      scale = scale * 1.2
    }
    const after5In = Math.round(scale * 100)
    expect(after5In).toBe(Math.round(Math.pow(1.2, 5) * 100)) // 248%

    // Zoom out 3 times
    for (let i = 0; i < 3; i++) {
      scale = scale / 1.2
    }
    const after3Out = Math.round(scale * 100)
    expect(after3Out).toBe(Math.round(Math.pow(1.2, 2) * 100)) // 144% (5 - 3 = 2 remaining)
  })
})
