import { describe, expect, it } from "bun:test"
import React from "react"
import { render, screen } from "@testing-library/react"

import { AdminDashboardCharts } from "./admin-dashboard-charts"

describe("AdminDashboardCharts", () => {
  const baseMetrics = {
    partner: {
      count: 10,
      improvement: "+20%",
      trend: "up" as const,
    },
    mou: {
      count: 5,
      improvement: "-10%",
      trend: "down" as const,
    },
    expiringSoonCount: 3,
    internationalStudentCount: 7,
  }

  it("renders activity bars for partners and MoUs", () => {
    render(<AdminDashboardCharts {...baseMetrics} />)

    // Labels
    expect(screen.getByText("Active Partners")).toBeDefined()
    expect(screen.getByText("Approved MoUs")).toBeDefined()

    // Values and percentages
    expect(screen.getByText("10")).toBeDefined()
    expect(screen.getByText("5")).toBeDefined()

    // The percentage text includes % sign; we don't assert exact values here
    expect(screen.getAllByText(/%/).length).toBeGreaterThan(0)
  })

  it("shows expiring agreements and international student counts", () => {
    render(<AdminDashboardCharts {...baseMetrics} />)

    expect(
      screen.getByText("Expiring within 90 days"),
    ).toBeDefined()
    expect(
      screen.getByText("Active international students (12 months)"),
    ).toBeDefined()

    expect(screen.getByText("3")).toBeDefined()
    expect(screen.getByText("7")).toBeDefined()
  })

  it("renders an empty-state message when there is no activity", () => {
    const zeroMetrics = {
      partner: { count: 0, improvement: "+0%", trend: "up" as const },
      mou: { count: 0, improvement: "+0%", trend: "up" as const },
      expiringSoonCount: 0,
      internationalStudentCount: 0,
    }

    render(<AdminDashboardCharts {...zeroMetrics} />)

    expect(screen.getByText("No activity data yet")).toBeDefined()
  })
})

