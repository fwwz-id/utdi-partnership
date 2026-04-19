/// <reference types="cypress" />

function uniqueLabel(prefix: string) {
  return `${prefix} ${Date.now()}`
}

function fillPartnerForm(label: string) {
  cy.get('input[name="name"]').clear().type(label)
  cy.get('input[name="address"]').clear().type("Jl. E2E Test No. 1, Yogyakarta, Indonesia")
  cy.contains("button", "Select Country").click()
  cy.get('[cmdk-input]').type("Indonesia")
  cy.contains('[cmdk-item]', "Indonesia", { timeout: 10000 }).click()
  cy.get('textarea[name="about"]')
    .clear()
    .type("E2E test partner institution description for validation minimum length.")
  cy.get('input[name="cpName"]').clear().type("E2E Contact")
  cy.get('input[name="cpPosition"]').clear().type("Coordinator")
  cy.get('input[name="cpEmail"]').clear().type("contact@example.org")
  cy.get('input[name="cpPhoneNumber"]').clear().type("+6281234567890")
}

function submitPartner() {
  cy.contains("button", /submit|add|save/i).click()
  cy.contains(/success|added|created/i, { timeout: 20000 }).should("be.visible")
  cy.url({ timeout: 20000 }).should("include", "/dashboard/partners")
}

function completePartnershipWizard(partnerName: string, activityName: string) {
  cy.contains("button", "Select partner").click()
  cy.get('input[placeholder="Search partner"]', { timeout: 10000 })
    .should("be.visible")
    .clear()
    .type(partnerName)
  cy.wait(800)
  cy.contains('[data-slot="command-item"]', partnerName, { timeout: 15000 }).click()
  cy.contains("button", "Next").click()

  cy.get('input[name="title"]').clear().type(`E2E Partnership ${activityName}`)
  cy.get('textarea[name="description"]')
    .clear()
    .type("E2E partnership description with enough characters for schema validation rules here.")
  cy.contains("button", "Next").click()

  cy.get('input[name="activityName"]').clear().type(activityName)
  cy.get('input[name="activityLocation"]').clear().type("Yogyakarta")
  cy.get('input[name="activityFormat"]').clear().type("Workshop")
  cy.get('input[name="campusRepresentativeName"]').clear().type("E2E Campus Representative")
  cy.contains("label", "Faculty")
    .parent()
    .find('[data-slot="select-trigger"]')
    .click()
  cy.contains('[role="option"]', "FTI").click()
  cy.get('input[name="partnerRepresentativeName"]').clear().type("E2E Partner Rep")
  cy.get('input[name="partnerRepresentativePosition"]').clear().type("Director")
  cy.contains("button", "Next").click()

  cy.contains("button", "Add Document").click()
  cy.contains("label", /^PDF File/i)
    .closest("div")
    .find('input[type="file"]')
    .selectFile("cypress/fixtures/sample.pdf", { force: true })
  cy.contains("sample.pdf", { timeout: 10000 }).should("be.visible")

  cy.contains("button", "Submit").click()
  cy.get('[data-slot="alert"]', { timeout: 65000 }).should(($alerts) => {
    const texts = [...$alerts].map((el) => el.textContent ?? "")
    const success = texts.some((t) =>
      /partnership request submitted successfully/i.test(t),
    )
    const err = texts.find((t) => /submission error/i.test(t))
    expect(
      success,
      err
        ? `Server rejected submission: ${err.slice(0, 500)}`
        : `Expected success alert; got: ${texts.join(" | ").slice(0, 800)}`,
    ).to.eq(true)
  })
}

describe("Partner & partnership creation by role", () => {
  it("internal viewer cannot open partner or partnership add pages", () => {
    const email = Cypress.env("e2eEmails").internalViewer as string
    cy.e2eLogin(email)
    cy.visitDashboard("/dashboard/partners/add")
    cy.url({ timeout: 10000 }).should("match", /unauthorized/)

    cy.visitDashboard("/dashboard/partnerships/add")
    cy.url({ timeout: 10000 }).should("match", /unauthorized/)
  })

  ;(["admin", "moderator", "requestor"] as const).forEach((role) => {
    it(`${role}: can create a partner and a partnership`, () => {
      const emails = Cypress.env("e2eEmails") as Record<string, string>
      cy.e2eLogin(emails[role])

      const partnerName = uniqueLabel(`E2E Partner ${role}`)
      const activityName = uniqueLabel(`E2E Activity ${role}`)

      cy.visitDashboard("/dashboard/partners/add")
      fillPartnerForm(partnerName)
      submitPartner()

      cy.visitDashboard("/dashboard/partnerships/add")
      completePartnershipWizard(partnerName, activityName)
    })
  })

  it("requestor requests edit and admin reviews it", () => {
    const emails = Cypress.env("e2eEmails") as Record<string, string>
    const partnerName = uniqueLabel("E2E Requestor Edit Partner")
    const activityName = uniqueLabel("E2E Requestor Edit Partnership")
    const updatedActivityName = `${activityName} Updated`

    cy.e2eLogin(emails.requestor)

    cy.visitDashboard("/dashboard/partners/add")
    fillPartnerForm(partnerName)
    submitPartner()

    cy.visitDashboard("/dashboard/partnerships/add")
    completePartnershipWizard(partnerName, activityName)

    // After form submission, navigate to partnerships list to find it
    cy.visitDashboard("/dashboard/partnerships")
    cy.contains("h3", activityName, { timeout: 15000 })
      .parents('[data-slot="card"]')
      .within(() => {
        cy.contains("button", /view details|details/i).click()
      })

    cy.get('a[href*="/edit"]', { timeout: 15000 }).should("be.visible").click()
    cy.url({ timeout: 10000 }).should("include", "/edit")

    cy.url({ timeout: 10000 }).then((editUrl) => {
      const detailPath = new URL(editUrl).pathname.replace(/\/edit\/?$/, "")

      cy.contains("button", "Next").click()
      cy.contains("button", "Next").click()
      cy.get('input[name="activityName"]').clear().type(updatedActivityName)
      cy.contains("button", "Next").click()
      // Skip to submit without adding new document (should use existing)
      cy.contains("button", /submit/i, { timeout: 10000 }).click()

      cy.contains(/edit request submitted successfully|submitted successfully/i, {
        timeout: 20000,
      }).should("be.visible")

      // Wait for form redirect AND database write to complete
      cy.wait(5000)

      cy.e2eLogin(emails.admin)
      // Visit the partnership detail page directly
      cy.visit(detailPath)
      cy.contains(/edit request pending|permintaan edit menunggu/i, {
        timeout: 15000,
      }).should("be.visible")
      cy.get("#partnership-status", { timeout: 15000 }).should("be.visible")
      cy.contains("button", /approve request|setujui permintaan/i, {
        timeout: 15000,
      }).click()

      cy.contains(updatedActivityName, { timeout: 15000 }).should("be.visible")
    })
  })
})
