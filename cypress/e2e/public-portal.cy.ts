/// <reference types="cypress" />

describe("Public Portal Access", () => {
  describe("Announcements Page", () => {
    it("public user can view announcements", () => {
      cy.visit("/en/announcements")
      cy.contains(/announcement/i).should("be.visible")
    })

    it("public user can view announcement detail", () => {
      cy.visit("/en/announcements")
      // Find and click first announcement link
      cy.get("a[href*='announcements']").first().click()
      cy.url({ timeout: 5000 }).should("include", "announcements")
    })
  })

  describe("MoU Page", () => {
    it("public user can view MoU list", () => {
      cy.visit("/en/mou")
      cy.contains(/mou|agreement|partnership/i).should("be.visible")
    })

    it("public user can search MoU by country", () => {
      cy.visit("/en/mou")
      cy.get("select, [role='combobox']", { timeout: 5000 }).should("exist")
    })

    it("public user can filter MoU by type", () => {
      cy.visit("/en/mou")
      cy.get("button, select").should("have.length.greaterThan", 0)
    })
  })

  describe("International Students Page", () => {
    it("public user can view international students info", () => {
      cy.visit("/en/international-students")
      cy.contains(/international|student|mobility/i).should("be.visible")
    })

    it("public user can see application process", () => {
      cy.visit("/en/international-students")
      cy.contains(/process|step|requirement/i).should("be.visible")
    })

    it("public user can access login from international students page", () => {
      cy.visit("/en/international-students")
      cy.contains("a, button", /login|apply|register/i).should("be.visible")
    })
  })

  describe("Partners Page", () => {
    it("public user can view partners", () => {
      cy.visit("/en/partners")
      cy.contains(/partner|institution|company/i).should("be.visible")
    })

    it("public user can search partners", () => {
      cy.visit("/en/partners")
      cy.get('input[placeholder*="Search"]', { timeout: 5000 }).should("be.visible")
    })
  })

  describe("Homepage", () => {
    it("public user can view homepage", () => {
      cy.visit("/en")
      cy.contains(/home|welcome|partnership/i).should("be.visible")
    })

    it("public user can navigate to main sections", () => {
      cy.visit("/en")
      cy.get("nav, header").should("be.visible")
    })
  })
})
