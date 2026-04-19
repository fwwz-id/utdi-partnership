"use client"

import { useCallback, useEffect, useState, useTransition } from "react"
import { useTranslations } from "next-intl"
import { useDebounce } from "@uidotdev/usehooks"
import PartnerFilters from "./components/partner-filters"
import { PartnerCard } from "./components/partner-card"
import type { Partner } from "@/definitions/partner"
import { Building2Icon, Globe2Icon, FileTextIcon } from "lucide-react"
import { fetchPublicPartners } from "./public-api"

export default function PartnersPage() {
  const t = useTranslations("partners_page")

  const [searchTerm, setSearchTerm] = useState("")
  const debouncedSearch = useDebounce(searchTerm, 400)
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedCountry, setSelectedCountry] = useState("all")
  const [showAll, setShowAll] = useState(false)
  const [partners, setPartners] = useState<Partner[]>([])
  const [countries, setCountries] = useState<string[]>([])
  const [stats, setStats] = useState({
    totalPartners: 0,
    totalCountries: 0,
    totalMous: 0,
  })
  const [isPending, startTransition] = useTransition()

  const load = useCallback(async () => {
    try {
      const data = await fetchPublicPartners({
        search: debouncedSearch || undefined,
        category: selectedCategory,
        country: selectedCountry,
      })
      setPartners(
        data.partners.map((p) => ({
          id: p.id,
          slug: p.slug,
          name: p.name,
          category: p.category,
          country: p.country,
          mous: p.mous,
        })),
      )
      setStats(data.stats)
      setCountries(data.countries)
    } catch {
      setPartners([])
    }
  }, [debouncedSearch, selectedCategory, selectedCountry])

  useEffect(() => {
    startTransition(() => {
      void load()
    })
  }, [load])

  const INITIAL_DISPLAY = 12

  const displayedPartners = showAll
    ? partners
    : partners.slice(0, INITIAL_DISPLAY)

  const hasMore = partners.length > INITIAL_DISPLAY

  const statItems = [
    {
      label: t("stats.total_partners"),
      value: stats.totalPartners,
      icon: Building2Icon,
      bgColor: "bg-primary",
      textColor: "text-primary-foreground",
    },
    {
      label: t("stats.countries"),
      value: stats.totalCountries,
      icon: Globe2Icon,
      bgColor: "bg-secondary",
      textColor: "text-secondary-foreground",
    },
    {
      label: t("stats.active_mous"),
      value: stats.totalMous,
      icon: FileTextIcon,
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

      <section className="py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-6">
          <PartnerFilters
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            selectedCategory={selectedCategory}
            onCategoryChange={(v) => {
              setSelectedCategory(v)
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
              {partners.length === 1
                ? t("results.showing", { count: partners.length })
                : t("results.showing_plural", { count: partners.length })}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedPartners.map((partner) => (
              <PartnerCard key={partner.id} partner={partner} />
            ))}
          </div>

          {hasMore && !showAll && partners.length > 0 && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAll(true)}
                className="px-8 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium shadow-sm"
              >
                {t("buttons.show_more")}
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
                {t("buttons.show_less")}
              </button>
            </div>
          )}

          {!isPending && partners.length === 0 && (
            <div className="text-center py-16">
              <div className="flex justify-center mb-4">
                <Building2Icon className="h-20 w-20 text-primary" />
              </div>
              <p className="text-primary/70 text-lg font-medium">
                {t("results.no_results")}
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
