"use client"

import { useCallback, useEffect, useState, useTransition } from "react"
import { useTranslations } from "next-intl"
import { useDebounce } from "@uidotdev/usehooks"
import MouFilters from "./components/mou-filters"
import { MouCard } from "./components/mou-card"
import type { Mou } from "@/definitions/mou"
import { FileTextIcon, Globe2Icon, Building2Icon } from "lucide-react"
import { fetchPublicMou } from "./public-api"

export default function MouPage() {
  const t = useTranslations("mou_page")

  const [searchTerm, setSearchTerm] = useState("")
  const debouncedSearch = useDebounce(searchTerm, 400)
  const [selectedType, setSelectedType] = useState("all")
  const [selectedCountry, setSelectedCountry] = useState("all")
  const [showAll, setShowAll] = useState(false)
  const [mous, setMous] = useState<Mou[]>([])
  const [countries, setCountries] = useState<string[]>([])
  const [stats, setStats] = useState({
    activeMous: 0,
    partnerCountries: 0,
    partnerInstitutions: 0,
  })
  const [isPending, startTransition] = useTransition()

  const load = useCallback(async () => {
    try {
      const data = await fetchPublicMou({
        search: debouncedSearch || undefined,
        type: selectedType,
        country: selectedCountry,
      })
      setMous(
        data.mous.map((r) => ({
          id: r.id,
          slug: r.slug,
          mouNumber: r.mouNumber,
          type: r.type,
          title: r.title,
          partnerInstitution: r.partnerInstitution,
          country: r.country,
          validUntil: r.validUntil,
          status: r.status,
        })),
      )
      setStats(data.stats)
      setCountries(data.countries)
    } catch {
      setMous([])
    }
  }, [debouncedSearch, selectedType, selectedCountry])

  useEffect(() => {
    startTransition(() => {
      void load()
    })
  }, [load])

  const INITIAL_DISPLAY = 6

  const displayedMous = showAll ? mous : mous.slice(0, INITIAL_DISPLAY)

  const hasMore = mous.length > INITIAL_DISPLAY

  const statItems = [
    {
      label: t("stats.active_mous"),
      value: stats.activeMous,
      icon: FileTextIcon,
      bgColor: "bg-primary",
      textColor: "text-primary-foreground",
    },
    {
      label: t("stats.partner_countries"),
      value: stats.partnerCountries,
      icon: Globe2Icon,
      bgColor: "bg-secondary",
      textColor: "text-secondary-foreground",
    },
    {
      label: t("stats.partner_institutions"),
      value: stats.partnerInstitutions,
      icon: Building2Icon,
      bgColor: "bg-accent",
      textColor: "text-accent-foreground",
    },
  ]

  return (
    <>
      <section className="relative overflow-hidden bg-linear-135 from-gradient-hero-start to-gradient-hero-stop py-16 md:py-16">
        <div className="relative max-w-7xl mx-auto px-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
              {t("hero.title")}
            </h1>

            <p className="text-lg md:text-xl text-primary-foreground/80 mb-4">
              {t("hero.subtitle")}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 max-w-lg mt-8">
            {statItems.map((stat) => (
              <div
                key={stat.label}
                className="bg-primary-foreground/10 backdrop-blur rounded-lg p-4 text-center"
              >
                <stat.icon className="h-6 w-6 mx-auto mb-2 text-secondary" />
                <p className="text-2xl font-bold text-primary-foreground">
                  {isPending ? "—" : stat.value}
                </p>
                <p className="text-sm text-primary-foreground/70">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 bg-background">
        <div className="max-w-7xl mx-auto px-6">
          <MouFilters
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            selectedType={selectedType}
            onTypeChange={(v) => {
              setSelectedType(v)
              setShowAll(false)
            }}
            selectedCountry={selectedCountry}
            onCountryChange={(v) => {
              setSelectedCountry(v)
              setShowAll(false)
            }}
            countryOptions={countries}
          />

          <div className="mt-8 mb-6">
            <p className="text-sm text-muted-foreground">
              {t("showing")} {displayedMous.length}{" "}
              {displayedMous.length === 1 ? t("agreement") : t("agreements")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedMous.map((mou) => (
              <MouCard key={mou.id} mou={mou} />
            ))}
          </div>

          {hasMore && !showAll && mous.length > 0 && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAll(true)}
                className="px-8 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium shadow-sm"
              >
                {t("show_more")}
              </button>
            </div>
          )}

          {showAll && hasMore && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => {
                  setShowAll(false)
                  window.scrollTo({ top: 400, behavior: "smooth" })
                }}
                className="px-8 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium shadow-sm"
              >
                {t("show_less")}
              </button>
            </div>
          )}

          {!isPending && mous.length === 0 && (
            <div className="text-center py-16">
              <div className="flex justify-center mb-4">
                <FileTextIcon className="h-20 w-20 text-primary" />
              </div>
              <p className="text-primary/70 text-lg font-medium">
                {t("no_results")}
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
