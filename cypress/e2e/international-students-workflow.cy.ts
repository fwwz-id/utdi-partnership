/// <reference types="cypress" />

describe("International Students Workflow", () => {
  const adminEmail = Cypress.env("e2eEmails").admin as string
  const moderatorEmail = Cypress.env("e2eEmails").moderator as string
  const internalViewerEmail = Cypress.env("e2eEmails").internalViewer as string
  const requestorEmail = Cypress.env("e2eEmails").requestor as string

  function fillCreateForm(studentName: string, studentId: string) {
    cy.get('input[name="name"]').clear().type(studentName)
    cy.get('input[name="studentId"]').clear().type(studentId)
    cy.get('input[name="nationality"]').clear().type("Japan")
  }

  function uploadRequiredDocumentsOnCreate() {
    const requiredTypes = [
      "Passport",
      "NationalId",
      "HealthCertificate",
      "LetterOfAcceptance",
      "HighSchoolDiploma",
      "ComplianceStatement",
      "FundingStatement",
      "RecentPhoto",
      "BankStatement",
    ]

    requiredTypes.forEach((type) => {
      cy.get(`#create-document-${type}`).selectFile(
        {
          contents: Cypress.Buffer.from("%PDF-1.4\n% Confidential E2E Document\n"),
          fileName: `${type}-${Date.now()}.pdf`,
          mimeType: "application/pdf",
        },
        { force: true },
      )
    })
  }

  function createStudentWithAdmin() {
    const studentName = `E2E Intl Student ${Date.now()}`
    const studentId = `E2E-STD-${Date.now()}`

    cy.e2eLogin(adminEmail)
    cy.visitDashboard("/dashboard/international-students/add")
    cy.contains("Add international student").should("be.visible")
    fillCreateForm(studentName, studentId)
    uploadRequiredDocumentsOnCreate()
    cy.contains("button", /create student/i).click()
    cy.url({ timeout: 10000 }).should("include", "/dashboard/international-students/")
    cy.contains(studentName, { timeout: 10000 }).should("be.visible")

    return cy.url().then((url) => {
      const studentUrlId = url.split("/").pop() || ""
      return { studentName, studentId, studentUrlId }
    })
  }

  it("admin can create and update an international student", () => {
    createStudentWithAdmin().then(({ studentName, studentId }) => {
      cy.contains(studentName).should("be.visible")
      cy.contains(studentId).should("be.visible")

      cy.get('[data-testid="student-status-select"]').click()
      cy.contains('[role="option"]', "Inactive").click()
      cy.get('[data-testid="student-visa-status-select"]').click()
      cy.contains('[role="option"]', "Approved").click()
      cy.contains("button", /save changes/i).click()
      cy.contains(/updated|saved/i, { timeout: 10000 }).should("be.visible")
      cy.get('[data-testid^="student-document-download-"]').should("exist")
    })
  })

  it("moderator can view and update an international student", () => {
    createStudentWithAdmin().then(({ studentName }) => {

      cy.e2eLogin(moderatorEmail)
      cy.visitDashboard("/dashboard/international-students")
      cy.contains("table tr", studentName, { timeout: 10000 }).should("be.visible")
      cy.contains("table tr", studentName)
        .contains("a", /view/i)
        .click()
      cy.url({ timeout: 10000 }).should("include", "/dashboard/international-students/")
      cy.url().should("not.include", "/add")
      cy.contains(studentName).should("be.visible")
      cy.contains("button", /save changes/i).should("be.visible")
      cy.get('[data-testid^="student-document-download-"]').should("exist")

      cy.get('[data-testid="student-status-select"]').click()
      cy.contains('[role="option"]', "Inactive").click()
      cy.get('[data-testid="student-visa-status-select"]').click()
      cy.contains('[role="option"]', "Approved").click()
      cy.contains("button", /save changes/i).click()
      cy.contains(/updated|saved/i, { timeout: 10000 }).should("be.visible")
    })
  })

  it("internal viewer can view but not edit an international student", () => {
    createStudentWithAdmin().then(({ studentName }) => {

      cy.e2eLogin(internalViewerEmail)
      cy.visitDashboard("/dashboard/international-students")
      cy.contains("table tr", studentName, { timeout: 10000 }).should("be.visible")
      cy.contains("table tr", studentName)
        .contains("a", /view/i)
        .click()
      cy.url({ timeout: 10000 }).should("include", "/dashboard/international-students/")
      cy.url().should("not.include", "/add")
      cy.contains(studentName).should("be.visible")
      cy.contains(/read-only|do not have permission/i).should("be.visible")
      cy.contains("button", /save changes/i).should("not.exist")
      cy.get('[data-testid^="student-document-download-"]').should("exist")
    })
  })

  it("requestor is forbidden from confidential document endpoints", () => {
    createStudentWithAdmin().then(({ studentUrlId }) => {
      cy.e2eLogin(requestorEmail)
      cy.request({
        method: "GET",
        url: `/api/admin/international-students/${studentUrlId}/documents`,
        failOnStatusCode: false,
      }).its("status").should("eq", 403)
    })
  })

  it("requestor cannot access international students dashboard", () => {
    cy.e2eLogin(requestorEmail)
    cy.visitDashboard("/dashboard/international-students")
    cy.url({ timeout: 5000 }).should("include", "unauthorized")

    cy.visitDashboard("/dashboard/international-students/add")
    cy.url({ timeout: 5000 }).should("include", "unauthorized")
  })
})
