import { describe, expect, test } from "bun:test"
import {
  getInternationalStudents,
  getInternationalStudentById,
  createInternationalStudent,
  updateInternationalStudentStatus,
} from "./action"

describe("Admin International Students Actions", () => {
  describe("getInternationalStudents", () => {
    test("should return paginated list of students with required fields", async () => {
      const result = await getInternationalStudents({
        page: 1,
        limit: 10,
      })

      expect(result.students).toBeDefined()
      expect(result.pagination).toBeDefined()
      expect(result.pagination.page).toBe(1)
      expect(result.pagination.limit).toBe(10)

      if (result.students.length > 0) {
        const student = result.students[0]
        expect(student.id).toBeDefined()
        expect(student.name).toBeDefined()
        expect(student.studentId).toBeDefined()
        expect(student.nationality).toBeDefined()
        expect(student.program).toBeDefined()
        expect(student.status).toBeDefined()
        expect(student.visaStatus).toBeDefined()
      }
    })

    test("should support search by name, studentId, or nationality", async () => {
      const searchTerm = "University"
      const result = await getInternationalStudents({
        search: searchTerm,
        page: 1,
        limit: 10,
      })

      expect(result.students).toBeDefined()

      if (result.students.length > 0) {
        const student = result.students[0]
        const matchesSearch =
          student.name.includes(searchTerm) ||
          student.studentId.includes(searchTerm) ||
          student.nationality.includes(searchTerm)

        expect(matchesSearch).toBe(true)
      }
    })

    test("should filter by program when provided", async () => {
      const program = "Computer Science"
      const result = await getInternationalStudents({
        program,
        page: 1,
        limit: 10,
      })

      expect(result.students).toBeDefined()

      if (result.students.length > 0) {
        result.students.forEach((student) => {
          expect(student.program).toBe(program)
        })
      }
    })

    test("should filter by status when provided", async () => {
      const status = "Active"
      const result = await getInternationalStudents({
        status,
        page: 1,
        limit: 10,
      })

      expect(result.students).toBeDefined()

      if (result.students.length > 0) {
        result.students.forEach((student) => {
          expect(student.status).toBe(status)
        })
      }
    })

    test("should handle pagination correctly", async () => {
      const page1 = await getInternationalStudents({ page: 1, limit: 5 })
      const page2 = await getInternationalStudents({ page: 2, limit: 5 })

      expect(page1.pagination.page).toBe(1)
      expect(page2.pagination.page).toBe(2)

      if (page1.pagination.total > 5) {
        expect(page1.students.length).toBeLessThanOrEqual(5)
        expect(page1.students[0]?.id).not.toBe(page2.students[0]?.id)
      }
    })
  })

  describe("getInternationalStudentById", () => {
    test("should return null for non-existent student", async () => {
      const result = await getInternationalStudentById("non-existent-id")
      expect(result).toBeNull()
    })

    test("should return student with partnership when linked", async () => {
      const list = await getInternationalStudents({ page: 1, limit: 1 })

      if (list.students.length > 0) {
        const studentId = list.students[0].id
        const result = await getInternationalStudentById(studentId)

        expect(result).toBeDefined()
        expect(result?.id).toBe(studentId)
        // partnership may be null, but field should exist
        expect(result).toHaveProperty("partnership")
      }
    })
  })

  describe("createInternationalStudent", () => {
    test("should create a new student record", async () => {
      const input = {
        name: "Test Student",
        studentId: `STD-TEST-${Date.now()}`,
        nationality: "Testland",
        program: "Computer Science",
        status: "Active",
        visaStatus: "UnderReview",
      } satisfies Parameters<typeof createInternationalStudent>[0]

      const student = await createInternationalStudent(input)

      expect(student).toBeDefined()
      expect(student.id).toBeDefined()
      expect(student.name).toBe(input.name)
      expect(student.studentId).toBe(input.studentId)
      expect(student.nationality).toBe(input.nationality)
      expect(student.program).toBe(input.program)
      expect(String(student.status)).toBe(String(input.status))
      expect(String(student.visaStatus)).toBe(String(input.visaStatus))
    })
  })

  describe("updateInternationalStudentStatus", () => {
    test("should update status and visa status of an existing student", async () => {
      const created = await createInternationalStudent({
        name: "Status Test Student",
        studentId: `STD-STATUS-${Date.now()}`,
        nationality: "UpdateLand",
        program: "Information Technology",
        status: "Active",
        visaStatus: "UnderReview",
      })

      const updated = await updateInternationalStudentStatus(created.id, {
        status: "Inactive",
        visaStatus: "Approved",
      } satisfies Parameters<typeof updateInternationalStudentStatus>[1])

      expect(updated).not.toBeNull()
      if (!updated) {
        throw new Error("Expected student to be updated")
      }

      expect(updated.id).toBe(created.id)
      expect(updated.status).toBe("Inactive")
      expect(updated.visaStatus).toBe("Approved")
    })

    test("should return null when updating non-existent student", async () => {
      const result = await updateInternationalStudentStatus("non-existent-id", {
        status: "Inactive",
        visaStatus: "Approved",
      })

      expect(result).toBeNull()
    })
  })
})

