import { describe, expect, test } from "bun:test"

import { useGooglePicker } from "./use-google-picker"

describe("useGooglePicker", () => {
  test("hook exports expected functions", () => {
    // This is a validation that the hook can be imported
    expect(useGooglePicker).toBeDefined()
    expect(typeof useGooglePicker).toBe("function")
  })
})



