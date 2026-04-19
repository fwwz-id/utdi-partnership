/// <reference types="cypress" />

describe("Requestor Workflows", () => {
  const requestorEmail = Cypress.env("e2eEmails").requestor as string

  beforeEach(() => {
    cy.e2eLogin(requestorEmail)
  })

  describe("Dashboard Access", () => {
    it("requestor can access main dashboard", () => {
      cy.visitDashboard("/dashboard")
      cy.contains("Dashboard").should("be.visible")
    })

    it("requestor can access their partnerships", () => {
      cy.visitDashboard("/dashboard/partnerships")
      cy.get('input[type="text"], input[placeholder*="Search"]', { timeout: 5000 }).should("be.visible")
      cy.get("button", { timeout: 5000 }).should("have.length.greaterThan", 2)
      cy.get('[data-slot="card"]', { timeout: 5000 }).should("have.length.greaterThan", 0)
    })

    it("requestor cannot access reports", () => {
      cy.visitDashboard("/dashboard/reports")
      cy.url({ timeout: 5000 }).should("include", "unauthorized")
    })

    it("requestor cannot access activities", () => {
      cy.visitDashboard("/dashboard/activities")
      cy.url({ timeout: 5000 }).should("include", "unauthorized")
    })

    it("requestor cannot access users management", () => {
      cy.visitDashboard("/dashboard/users")
      cy.url({ timeout: 5000 }).should("include", "unauthorized")
    })

    it("requestor cannot access announcements admin", () => {
      cy.visitDashboard("/dashboard/announcements")
      cy.url({ timeout: 5000 }).should("include", "unauthorized")
    })
  })

  describe("Partner Creation", () => {
    it("requestor can create a partner", () => {
      const partnerName = `E2E Requestor Partner ${Date.now()}`

      cy.visitDashboard("/dashboard/partners/add")
      cy.get('input[name="name"]').clear().type(partnerName)
      cy.get('input[name="address"]').clear().type("123 Test Street, City, Country")
      cy.contains("button", "Select Country").click()
      cy.get('[cmdk-input]').type("Indonesia")
      cy.contains('[cmdk-item]', "Indonesia", { timeout: 5000 }).click()
      cy.get('textarea[name="about"]')
        .clear()
        .type("Detailed partner description with sufficient content for validation.")
      cy.get('input[name="cpName"]').clear().type("Partner Contact")
      cy.get('input[name="cpPosition"]').clear().type("Manager")
      cy.get('input[name="cpEmail"]').clear().type("partner@example.org")
      cy.get('input[name="cpPhoneNumber"]').clear().type("+6281234567890")
      cy.contains("button", /submit|add/i).click()
      cy.contains(/success|added/i, { timeout: 10000 }).should("be.visible")
    })

    it("requestor can view their partners", () => {
      cy.visitDashboard("/dashboard/partners")
      cy.get('input[type="text"], input[placeholder*="Search"]', { timeout: 5000 }).should("be.visible")
      cy.get("button", { timeout: 5000 }).should("have.length.greaterThan", 1)
      cy.get("table tbody tr", { timeout: 5000 }).should("have.length.greaterThan", 0)
    })
  })

  describe("Partnership Submission", () => {
    it("requestor can initiate partnership submission", () => {
      cy.visitDashboard("/dashboard/partnerships/add")
      cy.contains("button", /select partner/i, { timeout: 5000 }).should("be.visible")
      cy.contains("button", /next/i).should("be.visible")
    })

    it("requestor can view partnership details", () => {
      cy.visitDashboard("/dashboard/partnerships")
      cy.get('[data-slot="card"]', { timeout: 5000 }).should("have.length.greaterThan", 0)
      cy.get('[data-slot="card"] button, [data-slot="card"] a', { timeout: 5000 }).should("exist")
    })

    it("requestor can search partnerships", () => {
      cy.visitDashboard("/dashboard/partnerships")
      cy.get('input[placeholder*="Search"]', { timeout: 5000 }).should("be.visible")
    })
  })

  describe("Logs Access", () => {
    it("requestor can view logs", () => {
      cy.visitDashboard("/dashboard/logs")
      cy.contains(/log/i).should("be.visible")
    })
  })
})
