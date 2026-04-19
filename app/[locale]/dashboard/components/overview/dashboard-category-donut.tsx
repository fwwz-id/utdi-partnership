"use client"

import * as echarts from "echarts"
import { useEffect, useMemo, useRef } from "react"

type BreakdownItem = {
  label: string
  count: number
}

type DashboardCategoryDonutProps = {
  items: BreakdownItem[]
  total: number
  colors: string[]
}

export function DashboardCategoryDonut({
  items,
  total,
  colors,
}: DashboardCategoryDonutProps) {
  const chartContainerRef = useRef<HTMLDivElement | null>(null)
  const chartRef = useRef<echarts.ECharts | null>(null)

  const chartData = useMemo(
    () =>
      items.map((item) => ({
        value: item.count,
        name: item.label,
      })),
    [items],
  )

  useEffect(() => {
    if (!chartContainerRef.current) {
      return
    }

    const chart = echarts.init(chartContainerRef.current, undefined, {
      renderer: "svg",
    })

    chartRef.current = chart

    const handleResize = () => {
      chart.resize()
    }

    window.addEventListener("resize", handleResize)

    return () => {
      window.removeEventListener("resize", handleResize)
      chart.dispose()
      chartRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!chartRef.current) {
      return
    }

    chartRef.current.setOption({
      color: colors,
      tooltip: {
        trigger: "item",
        formatter: (params: { name?: string; value?: number }) => {
          const name = params.name ?? "Unknown"
          const value = Number(params.value ?? 0)
          return `${name}: ${value.toLocaleString()} records`
        },
      },
      series: [
        {
          type: "pie",
          radius: ["62%", "88%"],
          center: ["50%", "50%"],
          avoidLabelOverlap: true,
          itemStyle: {
            borderColor: "hsl(var(--card))",
            borderWidth: 2,
          },
          label: {
            show: false,
          },
          labelLine: {
            show: false,
          },
          data: chartData,
        },
      ],
    })
  }, [chartData, colors])

  return (
    <div className="flex items-center justify-center rounded-lg border bg-muted/20 p-4">
      <div className="relative h-48 w-48" aria-label="Activity categories distribution">
        <div ref={chartContainerRef} className="h-48 w-48" />
        <div className="pointer-events-none absolute inset-7 flex items-center justify-center rounded-full bg-card">
          <div className="text-center">
            <p className="text-xs text-muted-foreground">Total</p>
            <p className="text-2xl font-semibold">{total.toLocaleString()}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
