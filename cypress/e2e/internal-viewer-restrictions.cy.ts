/// <reference types="cypress" />

describe("Internal Viewer Role Restrictions", () => {
  const internalViewerEmail = Cypress.env("e2eEmails").internalViewer as string

  beforeEach(() => {
    cy.e2eLogin(internalViewerEmail)
  })

  describe("Read-Only Access", () => {
    it("internal viewer can access reports", () => {
      cy.visitDashboard("/dashboard/reports")
      cy.contains("Reports", { matchCase: false }).should("be.visible")
    })

    it("internal viewer can access international students", () => {
      cy.visitDashboard("/dashboard/international-students")
      cy.contains(/international|student/i).should("be.visible")
    })

    it("internal viewer can view partnerships", () => {
      cy.visitDashboard("/dashboard/partnerships")
      cy.contains(/partnership|activity/i).should("be.visible")
    })

    it("internal viewer can access activities", () => {
      cy.visitDashboard("/dashboard/activities")
      cy.contains(/activities|activity/i).should("be.visible")
    })
  })

  describe("Write Access Restrictions", () => {
    it("internal viewer cannot create partner", () => {
      cy.visitDashboard("/dashboard/partners/add")
      cy.url({ timeout: 5000 }).should("include", "unauthorized")
    })

    it("internal viewer cannot create partnership", () => {
      cy.visitDashboard("/dashboard/partnerships/add")
      cy.url({ timeout: 5000 }).should("include", "unauthorized")
    })

    it("internal viewer cannot access announcements admin", () => {
      cy.visitDashboard("/dashboard/announcements/add")
      cy.url({ timeout: 5000 }).should("include", "unauthorized")
    })

    it("internal viewer cannot access users management", () => {
      cy.visitDashboard("/dashboard/users")
      cy.url({ timeout: 5000 }).should("include", "unauthorized")
    })
  })

  describe("Dashboard Navigation", () => {
    it("internal viewer can access main dashboard", () => {
      cy.visitDashboard("/dashboard")
      cy.contains("Dashboard").should("be.visible")
    })

    it("internal viewer can access logs", () => {
      cy.visitDashboard("/dashboard/logs")
      cy.contains(/log/i).should("be.visible")
    })
  })
})
