import { TestingLibraryMatchers } from "@testing-library/jest-dom/matchers"
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import type { Matchers, AsymmetricMatchers } from "bun:test"

declare module "bun:test" {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface Matchers<T> extends TestingLibraryMatchers<typeof expect.stringContaining, T> {}
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface AsymmetricMatchers extends TestingLibraryMatchers {}
}
