"use client"

import * as echarts from "echarts"
import { LocateFixedIcon, MinusIcon, PlusIcon, RotateCcwIcon } from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"

import { Button } from "@/components/ui/button"

type CountryBreakdownItem = {
  label: string
  count: number
}

type DashboardWorldMapProps = {
  countryBreakdown: CountryBreakdownItem[]
}

type EchartsMapDataItem = {
  name: string
  value: number
}

type EchartsTooltipValue =
  | number
  | string
  | null
  | undefined
  | [number, ...unknown[]]
  | { value?: number | string | null }

const WORLD_GEO_JSON_URL = "/data/world.json"
const ECHARTS_WORLD_MAP_NAME = "utdi-world"
const DEFAULT_ZOOM = 1.8
const MIN_ZOOM = DEFAULT_ZOOM
const MAX_ZOOM = 30
const ZOOM_STEP = 0.6
const DEFAULT_CENTER: [number, number] = [0, 20]

let worldMapRegistrationPromise: Promise<void> | null = null
let worldGeoCountryNames: string[] = []

const COUNTRY_ALIASES: Record<string, string> = {
  "united states": "united states of america",
  usa: "united states of america",
  "u.s.a.": "united states of america",
  uk: "united kingdom",
  "south korea": "korea",
  "north korea": "dem. rep. korea",
  "russia": "russian federation",
  czechia: "czech republic",
  vietnam: "viet nam",
  laos: "lao pdr",
  moldova: "republic of moldova",
  bolivia: "bolivia (plurinational state of)",
  tanzania: "united republic of tanzania",
  venezuela: "venezuela (bolivarian republic of)",
  syria: "syrian arab republic",
  palestine: "palestine, state of",
}

function normalizeCountryName(value: string) {
  const normalized = value.toLowerCase().trim().replace(/\./g, "")
  return COUNTRY_ALIASES[normalized] ?? normalized
}

function getCountryCountMap(countryBreakdown: CountryBreakdownItem[]) {
  const map = new Map<string, number>()

  for (const item of countryBreakdown) {
    const key = normalizeCountryName(item.label)
    map.set(key, (map.get(key) ?? 0) + item.count)
  }

  return map
}

function buildMapData(countryCountMap: Map<string, number>) {
  return worldGeoCountryNames.map((geoCountryName) => ({
    name: geoCountryName,
    value: countryCountMap.get(normalizeCountryName(geoCountryName)) ?? 0,
  }))
}

function getSafeTooltipValue(value: EchartsTooltipValue) {
  if (Array.isArray(value)) {
    const firstValue = Number(value[0])
    return Number.isFinite(firstValue) ? firstValue : 0
  }

  if (typeof value === "object" && value !== null && "value" in value) {
    const nestedValue = Number(value.value)
    return Number.isFinite(nestedValue) ? nestedValue : 0
  }

  const parsedValue = Number(value)
  return Number.isFinite(parsedValue) ? parsedValue : 0
}

async function ensureWorldMapRegistered() {
  if (worldMapRegistrationPromise) {
    await worldMapRegistrationPromise
    return
  }

  worldMapRegistrationPromise = (async () => {
    const response = await fetch(WORLD_GEO_JSON_URL)
    if (!response.ok) {
      throw new Error(`Failed to fetch world map geojson (${response.status})`)
    }

    const geoJson = await response.json()
    const features = Array.isArray(geoJson?.features)
      ? geoJson.features
      : []

    worldGeoCountryNames = features
      .map((feature: { properties?: { name?: string } }) => feature?.properties?.name)
      .filter((name: string | undefined): name is string => Boolean(name))

    echarts.registerMap(ECHARTS_WORLD_MAP_NAME, geoJson)
  })()

  await worldMapRegistrationPromise
}

export function DashboardWorldMap({ countryBreakdown }: DashboardWorldMapProps) {
  const chartContainerRef = useRef<HTMLDivElement | null>(null)
  const chartRef = useRef<echarts.ECharts | null>(null)
  const centerRef = useRef<[number, number]>(DEFAULT_CENTER)
  const [zoom, setZoom] = useState(DEFAULT_ZOOM)
  const [isMapReady, setIsMapReady] = useState(false)
  const [mapError, setMapError] = useState<string | null>(null)

  const countryCountMap = useMemo(
    () => getCountryCountMap(countryBreakdown),
    [countryBreakdown],
  )

  const mapData = useMemo<EchartsMapDataItem[]>(
    () => buildMapData(countryCountMap),
    [countryCountMap],
  )

  const maxCount = useMemo(
    () =>
      countryBreakdown.reduce(
        (maximum, item) => (item.count > maximum ? item.count : maximum),
        0,
      ),
    [countryBreakdown],
  )

  const zoomIn = () => {
    setZoom((current) => Math.min(MAX_ZOOM, Number((current + ZOOM_STEP).toFixed(2))))
  }

  const zoomOut = () => {
    setZoom((current) => Math.max(MIN_ZOOM, Number((current - ZOOM_STEP).toFixed(2))))
  }

  const resetView = () => {
    centerRef.current = DEFAULT_CENTER
    setZoom(DEFAULT_ZOOM)

    if (chartRef.current) {
      chartRef.current.setOption(
        {
          series: [
            {
              type: "map",
              zoom: DEFAULT_ZOOM,
              center: DEFAULT_CENTER,
            },
          ],
        },
        {
          lazyUpdate: true,
        },
      )
    }
  }

  const resetCenter = () => {
    centerRef.current = DEFAULT_CENTER

    if (chartRef.current) {
      chartRef.current.setOption(
        {
          series: [
            {
              type: "map",
              center: DEFAULT_CENTER,
            },
          ],
        },
        {
          lazyUpdate: true,
        },
      )
    }
  }

  useEffect(() => {
    let isDisposed = false

    const mountChart = async () => {
      if (!chartContainerRef.current) {
        return
      }

      try {
        await ensureWorldMapRegistered()

        if (isDisposed || !chartContainerRef.current) {
          return
        }

        const chart = echarts.init(chartContainerRef.current)
        chartRef.current = chart
        setIsMapReady(true)
        setMapError(null)

        const handleGeoRoam = () => {
          const option = chart.getOption() as {
            series?: Array<{ center?: number[]; zoom?: number }>
          }

          const series = option.series?.[0]
          if (!series) {
            return
          }

          const currentCenter = Array.isArray(series.center)
            ? ([series.center[0] ?? DEFAULT_CENTER[0], series.center[1] ?? DEFAULT_CENTER[1]] as [number, number])
            : DEFAULT_CENTER
          centerRef.current = currentCenter
        }

        chart.on("georoam", handleGeoRoam)

        const handleResize = () => {
          chart.resize()
        }

        window.addEventListener("resize", handleResize)

        return () => {
          chart.off("georoam", handleGeoRoam)
          window.removeEventListener("resize", handleResize)
        }
      } catch (error) {
        if (isDisposed) {
          return
        }

        setMapError(
          error instanceof Error ? error.message : "Failed to load world map",
        )
      }
    }

    let cleanup: (() => void) | undefined

    mountChart().then((fn) => {
      cleanup = fn
    })

    return () => {
      isDisposed = true
      cleanup?.()
      chartRef.current?.dispose()
      chartRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!chartRef.current || !isMapReady) {
      return
    }

    chartRef.current.setOption({
      tooltip: {
        trigger: "item",
        formatter: (params: { name?: string; value?: EchartsTooltipValue }) => {
          const name = params.name?.trim() ? params.name : "Disputed territory"
          const value = getSafeTooltipValue(params.value)
          return `${name}: ${value.toLocaleString()} partnerships`
        },
      },
      visualMap: {
        min: 0,
        max: Math.max(maxCount, 1),
        show: false,
        inRange: {
          color: ["#e2e8f0", "#2563eb"],
        },
      },
      series: [
        {
          type: "map",
          map: ECHARTS_WORLD_MAP_NAME,
          roam: true,
          zoom,
          center: centerRef.current,
          scaleLimit: {
            min: MIN_ZOOM,
            max: MAX_ZOOM,
          },
          data: mapData,
          itemStyle: {
            areaColor: "#e2e8f0",
            borderColor: "#cbd5e1",
            borderWidth: 0.6,
          },
          emphasis: {
            label: {
              show: false,
            },
            itemStyle: {
              areaColor: "#1d4ed8",
            },
          },
        },
      ],
    })
  }, [countryCountMap, isMapReady, mapData, maxCount, zoom])

  return (
    <div className="rounded-lg border bg-muted/20 p-3">
      <div className="mb-2 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium">Partnership intensity by country</p>
          <p className="text-[11px] text-muted-foreground">Drag map to pan</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 text-[11px] text-muted-foreground md:flex">
            <span>Low</span>
            <div className="bg-linear-to-r from-muted to-blue-600 h-2 w-20 rounded-full" />
            <span>High</span>
          </div>
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-7"
              onClick={zoomOut}
              disabled={zoom <= MIN_ZOOM}
              aria-label="Zoom out"
            >
              <MinusIcon className="size-3.5" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-7"
              onClick={zoomIn}
              disabled={zoom >= MAX_ZOOM}
              aria-label="Zoom in"
            >
              <PlusIcon className="size-3.5" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-7"
              onClick={resetCenter}
              aria-label="Reset map center"
            >
              <LocateFixedIcon className="size-3.5" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-7"
              onClick={resetView}
              disabled={zoom === DEFAULT_ZOOM}
              aria-label="Reset map view"
            >
              <RotateCcwIcon className="size-3.5" />
            </Button>
          </div>
        </div>
      </div>

      <div className="w-full overflow-hidden rounded-md border bg-background p-2">
        {mapError ? (
          <p className="p-4 text-sm text-destructive">{mapError}</p>
        ) : (
          <div ref={chartContainerRef} className="h-105 w-full" />
        )}
      </div>
    </div>
  )
}