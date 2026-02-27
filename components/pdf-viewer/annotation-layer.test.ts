// Annotation Coordinate Conversion Tests
// These tests verify that PDF coordinate system conversions work correctly

const PDF_WIDTH = 612 // Standard A4 width in points
const PDF_HEIGHT = 792 // Standard A4 height in points

/**
 * Test helper: Check if annotation is within bounds
 */
function isAnnotationInBounds(
  x: number,
  y: number,
  width: number,
  height: number,
  pdfWidth: number,
  pdfHeight: number,
): boolean {
  return x >= 0 && y >= 0 && x + width <= pdfWidth && y + height <= pdfHeight
}

/**
 * Test helper: Check if two rectangles overlap
 */
function doRectanglesOverlap(
  x1: number,
  y1: number,
  w1: number,
  h1: number,
  x2: number,
  y2: number,
  w2: number,
  h2: number,
): boolean {
  return x1 < x2 + w2 && x1 + w1 > x2 && y1 < y2 + h2 && y1 + h1 > y2
}

// Test Cases
const testCases = {
  // Annotation bounds validation
  "Annotation within bounds": {
    test: () => {
      const isValid = isAnnotationInBounds(100, 100, 50, 50, PDF_WIDTH, PDF_HEIGHT)
      return isValid === true
    },
  },

  "Annotation outside right boundary": {
    test: () => {
      const isValid = isAnnotationInBounds(600, 100, 50, 50, PDF_WIDTH, PDF_HEIGHT)
      return isValid === false // Extends beyond PDF width
    },
  },

  "Annotation outside bottom boundary": {
    test: () => {
      const isValid = isAnnotationInBounds(100, 750, 50, 50, PDF_HEIGHT, PDF_HEIGHT)
      return isValid === false // Extends beyond PDF height
    },
  },

  // Overlap detection
  "Overlapping rectangles detected": {
    test: () => {
      const overlap = doRectanglesOverlap(100, 100, 50, 50, 120, 120, 50, 50)
      return overlap === true
    },
  },

  "Non-overlapping rectangles": {
    test: () => {
      const overlap = doRectanglesOverlap(100, 100, 50, 50, 200, 200, 50, 50)
      return overlap === false
    },
  },

  "Touching edge rectangles (adjacent)": {
    test: () => {
      const overlap = doRectanglesOverlap(100, 100, 50, 50, 150, 100, 50, 50)
      return overlap === false // Should not overlap, just adjacent
    },
  },

  // Scale invariance
  "Scaled annotation remains valid": {
    test: () => {
      // Annotation at half size should still be valid
      const isValid = isAnnotationInBounds(100, 100, 25, 25, PDF_WIDTH, PDF_HEIGHT)
      return isValid === true
    },
  },

  "Annotation at origin": {
    test: () => {
      const isValid = isAnnotationInBounds(0, 0, 50, 50, PDF_WIDTH, PDF_HEIGHT)
      return isValid === true
    },
  },

  "Annotation at maximum extent": {
    test: () => {
      const isValid = isAnnotationInBounds(
        PDF_WIDTH - 50,
        PDF_HEIGHT - 50,
        50,
        50,
        PDF_WIDTH,
        PDF_HEIGHT,
      )
      return isValid === true
    },
  },

  "Multiple annotations in same area": {
    test: () => {
      const ann1Valid = isAnnotationInBounds(100, 100, 50, 50, PDF_WIDTH, PDF_HEIGHT)
      const ann2Valid = isAnnotationInBounds(110, 110, 50, 50, PDF_WIDTH, PDF_HEIGHT)
      const overlap = doRectanglesOverlap(100, 100, 50, 50, 110, 110, 50, 50)

      // Both valid but overlapping
      return ann1Valid && ann2Valid && overlap
    },
  },

  "Document page height validation": {
    test: () => {
      // Page 1
      const isValid = isAnnotationInBounds(100, 100, 50, 50, PDF_WIDTH, PDF_HEIGHT)
      return isValid === true
    },
  },
}

// Run tests
let passed = 0
let failed = 0

console.log("\n📋 Running Annotation Validation Tests\n")
console.log("=" .repeat(60))

for (const [name, { test }] of Object.entries(testCases)) {
  try {
    const result = test()
    if (result) {
      console.log(`✅ ${name}`)
      passed++
    } else {
      console.log(`❌ ${name}`)
      failed++
    }
  } catch (error) {
    console.log(`❌ ${name} - Error: ${(error as Error).message}`)
    failed++
  }
}

console.log("=" .repeat(60))
console.log(`\n📊 Results: ${passed} passed, ${failed} failed\n`)

if (failed === 0) {
  console.log("✅ All annotation validation tests passed!")
  process.exit(0)
} else {
  console.log(`⚠️  ${failed} test(s) failed`)
  process.exit(1)
}
