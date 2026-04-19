import { existsSync } from "node:fs"
import { resolve } from "node:path"

import { config } from "dotenv"

const ENV_TEST = resolve(process.cwd(), ".env.test")
const ENV_LOCAL = resolve(process.cwd(), ".env.local")
const ENV_DEFAULT = resolve(process.cwd(), ".env")

/**
 * Load `.env.test` when present (override existing vars).
 * Falls back to `.env.local` then `.env` if `.env.test` is missing.
 * Use for e2e seed, unit tests, and any script that should target the test DB / test bucket.
 */
export function loadTestEnv(): void {
  if (existsSync(ENV_TEST)) {
    config({ path: ENV_TEST, override: true })
    return
  }
  if (existsSync(ENV_LOCAL)) {
    config({ path: ENV_LOCAL, override: false })
  }
  if (existsSync(ENV_DEFAULT)) {
    config({ path: ENV_DEFAULT, override: false })
  }
  console.warn(
    "[loadTestEnv] No .env.test found; using .env.local / .env if present. Create .env.test for isolated test DB and S3.",
  )
}
