/// <reference types="cypress" />

const locale = "en"

Cypress.Commands.add("e2eLogin", (email: string) => {
  const baseUrl = Cypress.config("baseUrl") as string
  cy.session(
    email,
    () => {
      cy.request({
        method: "POST",
        url: "/api/auth/sign-in/email",
        headers: {
          "Content-Type": "application/json",
          Origin: baseUrl,
        },
        body: {
          email,
          password: Cypress.env("e2ePassword"),
        },
      }).then((res) => {
        expect(res.status, JSON.stringify(res.body)).to.eq(200)
      })
    },
    { cacheAcrossSpecs: true },
  )
})

Cypress.Commands.add("visitDashboard", (path: string) => {
  cy.visit(`/${locale}${path.startsWith("/") ? path : `/${path}`}`)
})

export {}
