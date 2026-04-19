import "./commands"

/**
 * Next.js (parallel routes / default.tsx) uses Performance marks during RSC hydration.
 * In Cypress’s Electron/Chromium, `performance.measure` can throw “negative time stamp”
 * for internal marks like `ParallelRouteDefault` — unrelated to app logic.
 */
Cypress.on("uncaught:exception", (err) => {
  if (
    err.name === "TypeError" &&
    err.message.includes("Performance") &&
    err.message.includes("negative time stamp")
  ) {
    return false
  }
  return true
})
