import { defineConfig } from "cypress"

import { loadTestEnv } from "./lib/load-test-env"

loadTestEnv()

const baseUrl =
  process.env.CYPRESS_BASE_URL?.trim() ||
  process.env.BETTER_AUTH_URL?.trim() ||
  "http://localhost:3000"

export default defineConfig({
  projectId: "3bbjxr",
  e2e: {
    baseUrl,
    specPattern: "cypress/e2e/**/*.cy.ts",
    supportFile: "cypress/support/e2e.ts",
    video: false,
    env: {
      /** Must match prisma/e2e-seed.ts E2E_PASSWORD */
      e2ePassword: "E2E_Test_Password_123!",
      e2eEmails: {
        admin: "e2e-admin@utdi.ac.id",
        moderator: "e2e-moderator@utdi.ac.id",
        requestor: "e2e-requestor@students.utdi.ac.id",
        internalViewer: "e2e-internal-viewer@utdi.ac.id",
      },
    },
  },
})
