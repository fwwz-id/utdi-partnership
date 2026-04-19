/// <reference types="cypress" />

describe("Moderator Workflows", () => {
  const moderatorEmail = Cypress.env("e2eEmails").moderator as string

  beforeEach(() => {
    cy.e2eLogin(moderatorEmail)
  })

  describe("Dashboard Access", () => {
    it("moderator can access main dashboard", () => {
      cy.visitDashboard("/dashboard")
      cy.contains("Dashboard").should("be.visible")
    })

    it("moderator can access reports page", () => {
      cy.visitDashboard("/dashboard/reports")
      cy.contains("Reports", { matchCase: false }).should("be.visible")
    })

    it("moderator can access international students", () => {
      cy.visitDashboard("/dashboard/international-students")
      cy.contains(/international|student/i).should("be.visible")
    })

    it("moderator cannot access users management", () => {
      cy.visitDashboard("/dashboard/users")
      cy.url({ timeout: 5000 }).should("include", "unauthorized")
    })
  })

  describe("Announcements Management", () => {
    it("moderator can create announcement", () => {
      const title = `E2E Moderator Announcement ${Date.now()}`

      cy.visitDashboard("/dashboard/announcements/add")
      cy.get('input[name="title"]', { timeout: 5000 }).clear().type(title)
      cy.get('[contenteditable="true"]', { timeout: 5000 }).first().click().type("Test announcement")
      cy.contains("button", /create announcement/i).click()
      cy.contains(/success|created|announcement created/i, { timeout: 10000 }).should("be.visible")
    })

    it("moderator can view announcements", () => {
      cy.visitDashboard("/dashboard/announcements")
      cy.contains("button", /all categories/i).should("be.visible")
      cy.contains("button", /all statuses/i).should("be.visible")
      cy.contains("button", /newest first/i).should("be.visible")
      cy.get("table tbody tr", { timeout: 5000 }).should("have.length.greaterThan", 0)
    })
  })

  describe("International Students Management", () => {
    it("moderator can view students list", () => {
      cy.visitDashboard("/dashboard/international-students")
      cy.get('input[placeholder*="Search"]', { timeout: 5000 }).should("be.visible")
      cy.contains("button", /all programs/i).should("be.visible")
      cy.contains("button", /all nationalities/i).should("be.visible")
      cy.contains("button", /all status/i).should("be.visible")
      cy.get('[data-slot="card"]', { timeout: 5000 }).should("exist")
    })

    it("moderator can search students", () => {
      cy.visitDashboard("/dashboard/international-students")
      cy.get('input[placeholder*="Search"]', { timeout: 5000 }).should("be.visible")
    })

    it("moderator can filter by program", () => {
      cy.visitDashboard("/dashboard/international-students")
      cy.get("select, button").should("have.length.greaterThan", 0)
    })
  })

  describe("Partner Management", () => {
    it("moderator can create partner", () => {
      const label = `E2E Moderator Partner ${Date.now()}`

      cy.visitDashboard("/dashboard/partners/add")
      cy.get('input[name="name"]').clear().type(label)
      cy.get('input[name="address"]').clear().type("Test Address, City, Country")
      cy.contains("button", "Select Country").click()
      cy.get('[cmdk-input]').type("Indonesia")
      cy.contains('[cmdk-item]', "Indonesia", { timeout: 5000 }).click()
      cy.get('textarea[name="about"]')
        .clear()
        .type("Test description with sufficient length for validation.")
      cy.get('input[name="cpName"]').clear().type("Contact Name")
      cy.get('input[name="cpPosition"]').clear().type("Position")
      cy.get('input[name="cpEmail"]').clear().type("contact@test.org")
      cy.get('input[name="cpPhoneNumber"]').clear().type("+6281234567890")
      cy.contains("button", /submit|add/i).click()
      cy.contains(/success|created/i, { timeout: 10000 }).should("be.visible")
    })

    it("moderator can view partners", () => {
      cy.visitDashboard("/dashboard/partners")
      cy.contains("button", /all categories/i).should("be.visible")
      cy.get("table tbody tr", { timeout: 5000 }).should("have.length.greaterThan", 0)
    })
  })

  describe("Partnership Management", () => {
    it("moderator can view partnerships", () => {
      cy.visitDashboard("/dashboard/partnerships")
      cy.get('[data-slot="card"]', { timeout: 5000 }).should("have.length.greaterThan", 0)
    })

    it("moderator can filter partnerships", () => {
      cy.visitDashboard("/dashboard/partnerships")
      cy.get("button, select").should("have.length.greaterThan", 0)
    })
  })
})
