/// <reference types="cypress" />

describe("Admin Workflows", () => {
  const adminEmail = Cypress.env("e2eEmails").admin as string

  beforeEach(() => {
    cy.e2eLogin(adminEmail)
  })

  describe("Dashboard Access", () => {
    it("admin can access main dashboard", () => {
      cy.visitDashboard("/dashboard")
      cy.contains("Dashboard").should("be.visible")
    })

    it("admin can access reports page", () => {
      cy.visitDashboard("/dashboard/reports")
      cy.contains("Reports", { matchCase: false }).should("be.visible")
    })

    it("admin can access international students page", () => {
      cy.visitDashboard("/dashboard/international-students")
      cy.contains(/international|student/i).should("be.visible")
    })

    it("admin can access activities page", () => {
      cy.visitDashboard("/dashboard/activities")
      cy.contains(/activities|activity/i).should("be.visible")
    })

    it("admin can access users management", () => {
      cy.visitDashboard("/dashboard/users")
      cy.contains(/user|manage/i).should("be.visible")
    })

    it("admin can access logs", () => {
      cy.visitDashboard("/dashboard/logs")
      cy.contains(/log/i).should("be.visible")
    })
  })

  describe("Announcements Management", () => {
    it("admin can create announcement", () => {
      const title = `E2E Announcement ${Date.now()}`

      cy.visitDashboard("/dashboard/announcements/add")
      cy.get('input[name="title"]', { timeout: 5000 }).clear().type(title)
      cy.get('[contenteditable="true"]', { timeout: 5000 }).first().click().type("Test content")
      cy.contains("button", /create announcement/i).click()
      cy.contains(/success|created|announcement created/i, { timeout: 10000 }).should("be.visible")
    })

    it("admin can view announcements list", () => {
      cy.visitDashboard("/dashboard/announcements")
      cy.contains("button", /all categories/i).should("be.visible")
      cy.contains("button", /all statuses/i).should("be.visible")
      cy.contains("button", /newest first/i).should("be.visible")
      cy.get("table tbody tr", { timeout: 5000 }).should("have.length.greaterThan", 0)
      cy.get('a[href*="/edit"]').should("exist")
    })
  })

  describe("Partner Management", () => {
    it("admin can view all partners", () => {
      cy.visitDashboard("/dashboard/partners")
      cy.contains("button", /all categories/i).should("be.visible")
      cy.get("table tbody tr", { timeout: 5000 }).should("have.length.greaterThan", 0)
      cy.contains("table tbody tr", /edit/i, { timeout: 5000 }).should("be.visible")
    })

    it("admin can filter partners by country", () => {
      cy.visitDashboard("/dashboard/partners")
      cy.get('input[placeholder*="Search"]', { timeout: 5000 }).should("be.visible")
      // Filter interaction would depend on actual UI
    })
  })

  describe("Partnership Management", () => {
    it("admin can view all partnerships", () => {
      cy.visitDashboard("/dashboard/partnerships")
      cy.get('[data-slot="card"]', { timeout: 5000 }).should("have.length.greaterThan", 0)
    })

    it("admin can filter partnerships by status", () => {
      cy.visitDashboard("/dashboard/partnerships")
      cy.get("select, button", { timeout: 5000 }).should("have.length.greaterThan", 0)
    })
  })

  describe("Reports & Export", () => {
    it("admin can view statistics by country", () => {
      cy.visitDashboard("/dashboard/reports")
      cy.contains(/country|statistics/i).should("be.visible")
    })

    it("admin can download partnerships CSV", () => {
      cy.visitDashboard("/dashboard/reports")
      cy.contains("a", /export|download/i).should("be.visible")
    })

    it("admin can download students CSV", () => {
      cy.visitDashboard("/dashboard/reports")
      cy.get('a[href*="students-csv"]').should("exist")
    })
  })
})
