/// <reference types="cypress" />

declare global {
  namespace Cypress {
    interface Chainable {
      e2eLogin(email: string): Chainable<void>
      visitDashboard(path: string): Chainable<void>
    }
  }
}

export {}
