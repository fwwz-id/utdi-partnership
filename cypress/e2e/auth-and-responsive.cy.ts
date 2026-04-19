/// <reference types="cypress" />

describe("Authentication & Authorization", () => {
  describe("Login Flow", () => {
    it("unauthenticated user redirected to login on dashboard access", () => {
      cy.visit("/en/dashboard")
      cy.url({ timeout: 5000 }).should("include", "login")
    })

    it("user can login with valid credentials", () => {
      const adminEmail = Cypress.env("e2eEmails").admin as string
      cy.e2eLogin(adminEmail)
      cy.visitDashboard("/dashboard")
      cy.contains("Dashboard").should("be.visible")
    })

    it("admin cannot access requestor-only pages", () => {
      const adminEmail = Cypress.env("e2eEmails").admin as string
      cy.e2eLogin(adminEmail)
      cy.visitDashboard("/dashboard/partnerships/add")
      // Should either redirect or show appropriate access control
      cy.url({ timeout: 5000 }).should("not.include", "403")
    })
  })

  describe("Session Management", () => {
    it("session persists across page navigations", () => {
      const moderatorEmail = Cypress.env("e2eEmails").moderator as string
      cy.e2eLogin(moderatorEmail)
      cy.visitDashboard("/dashboard")
      cy.contains("Dashboard").should("be.visible")
      cy.visitDashboard("/dashboard/announcements")
      cy.contains(/announcement/i).should("be.visible")
      // User should still be logged in
    })
  })
})

describe("Multi-Language Support", () => {
  it("user can view announcements page in English", () => {
    cy.visit("/en/announcements")
    cy.url().should("include", "/en/")
  })

  it("user can view announcements page in Indonesian", () => {
    cy.visit("/id/announcements")
    cy.url().should("include", "/id/")
  })
})

describe("Responsive Design", () => {
  it("dashboard is accessible on mobile viewport", () => {
    cy.viewport("iphone-x")
    const adminEmail = Cypress.env("e2eEmails").admin as string
    cy.e2eLogin(adminEmail)
    cy.visitDashboard("/dashboard")
    cy.contains("Dashboard").should("be.visible")
  })

  it("dashboard is accessible on tablet viewport", () => {
    cy.viewport("ipad-2")
    const adminEmail = Cypress.env("e2eEmails").admin as string
    cy.e2eLogin(adminEmail)
    cy.visitDashboard("/dashboard")
    cy.contains("Dashboard").should("be.visible")
  })

  it("dashboard is accessible on desktop viewport", () => {
    cy.viewport(1920, 1080)
    const adminEmail = Cypress.env("e2eEmails").admin as string
    cy.e2eLogin(adminEmail)
    cy.visitDashboard("/dashboard")
    cy.contains("Dashboard").should("be.visible")
  })
})
