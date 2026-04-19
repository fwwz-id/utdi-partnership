import { describe, expect, it } from "bun:test"
import React from "react"
import { render, screen } from "@testing-library/react"

import { AdminDashboardCharts } from "./admin-dashboard-charts"

describe("AdminDashboardCharts", () => {
  const dashboardData = {
    countryBreakdown: [
      { label: "Indonesia", count: 12 },
      { label: "Japan", count: 7 },
      { label: "Malaysia", count: 4 },
    ],
    activityCategoryBreakdown: [
      { label: "Student Exchange", count: 8 },
      { label: "Research Collaboration", count: 6 },
    ],
    workflowItems: [
      { label: "Draft", count: 2, tone: "warning" as const, href: "/dashboard/partnerships?partnershipStatus=Draft" },
      { label: "Pending edit requests", count: 1, tone: "warning" as const, href: "/dashboard/partnerships?editRequestStatus=Pending" },
      { label: "Active", count: 11, tone: "success" as const, href: "/dashboard/partnerships?partnershipStatus=Active" },
    ],
    expiringPartnerships: [
      {
        id: "1",
        slug: "test-partnership",
        activityName: "Joint Research Program",
        endedAt: new Date("2026-03-01T00:00:00.000Z").toISOString(),
        status: "Active",
        partnerName: "Example University",
        country: "Japan",
        faculty: "Engineering",
      },
    ],
  }

  it("renders the dashboard breakdown cards", () => {
    render(<AdminDashboardCharts {...dashboardData} />)

    expect(screen.getByText("Country breakdown")).toBeDefined()
    expect(screen.getByText("Activity categories")).toBeDefined()
    expect(screen.getByText("Workflow and attention")).toBeDefined()

    expect(screen.getByText("Indonesia")).toBeDefined()
    expect(screen.getByText("Student Exchange")).toBeDefined()
    expect(screen.getByText("Pending edit requests")).toBeDefined()
    expect(screen.getByText("Joint Research Program")).toBeDefined()

    expect(screen.getByText("View all expiring items")).toBeDefined()
  })

  it("shows helper messages when there is no data", () => {
    render(
      <AdminDashboardCharts
        countryBreakdown={[]}
        activityCategoryBreakdown={[]}
        workflowItems={[]}
        expiringPartnerships={[]}
      />,
    )

    expect(screen.getByText("No country data available yet.")).toBeDefined()
    expect(screen.getByText("No activity categories recorded yet.")).toBeDefined()
    expect(screen.getByText("No expiring partnerships in the selected window.")).toBeDefined()
  })
})

