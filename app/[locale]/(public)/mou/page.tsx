"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import MouFilters from "./components/mou-filters";
import { MouCard } from "./components/mou-card";
import { mousData } from "@/lib/data/mous-mock";
import type { Mou } from "@/definitions/mou";
import { FileTextIcon, Globe2Icon, Building2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";

const stats = [
  {
    label: "Active MoUs",
    value: 89,
    icon: FileTextIcon,
    bgColor: "bg-primary",
    textColor: "text-primary-foreground",
  },
  {
    label: "Partner Countries",
    value: 24,
    icon: Globe2Icon,
    bgColor: "bg-secondary",
    textColor: "text-secondary-foreground",
  },
  {
    label: "Partner Institutions",
    value: 156,
    icon: Building2Icon,
    bgColor: "bg-accent",
    textColor: "text-accent-foreground",
  },
];

export default function MouPage() {
  const t = useTranslations("mou_page");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [selectedCountry, setSelectedCountry] = useState("all");
  const [showAll, setShowAll] = useState(false);

  const INITIAL_DISPLAY = 6;

  const filteredMous = mousData.filter((mou: Mou) => {
    const matchesSearch =
      mou.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mou.partnerInstitution.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mou.mouNumber.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType =
      selectedType === "all" ||
      mou.type === selectedType;

    const matchesCountry =
      selectedCountry === "all" || mou.country === selectedCountry;

    return matchesSearch && matchesType && matchesCountry;
  });

  const displayedMous = showAll 
    ? filteredMous 
    : filteredMous.slice(0, INITIAL_DISPLAY);

  const hasMore = filteredMous.length > INITIAL_DISPLAY;

  return (
    <>
      {/* Hero Section */}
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

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 max-w-lg mt-8">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="bg-primary-foreground/10 backdrop-blur rounded-lg p-4 text-center"
              >
                <stat.icon className="h-6 w-6 mx-auto mb-2 text-secondary" />
                <p className="text-2xl font-bold text-primary-foreground">{stat.value}</p>
                <p className="text-sm text-primary-foreground/70">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MoU Directory Section */}
      <section className="py-12 bg-background">
        <div className="max-w-7xl mx-auto px-6">
          {/* Filters */}
          <MouFilters
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            selectedType={selectedType}
            onTypeChange={setSelectedType}
            selectedCountry={selectedCountry}
            onCountryChange={setSelectedCountry}
          />

          {/* Results Count */}
          <div className="mt-8 mb-6">
            <p className="text-sm text-muted-foreground">
              {t("showing")} {displayedMous.length} {displayedMous.length === 1 ? t("agreement") : t("agreements")}
            </p>
          </div>

          {/* MoU Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedMous.map((mou) => (
              <MouCard key={mou.id} mou={mou} />
            ))}
          </div>

          {/* Show More Button */}
          {hasMore && !showAll && filteredMous.length > 0 && (
            <div className="mt-8 flex justify-center">
              <button
                onClick={() => setShowAll(true)}
                className="px-8 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium shadow-sm"
              >
                {t("show_more")}
              </button>
            </div>
          )}

          {/* Show Less Button */}
          {showAll && hasMore && (
            <div className="mt-8 flex justify-center">
              <button
                onClick={() => {
                  setShowAll(false);
                  window.scrollTo({ top: 400, behavior: 'smooth' });
                }}
                className="px-8 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium shadow-sm"
              >
                {t("show_less")}
              </button>
            </div>
          )}

          {/* No Results */}
          {filteredMous.length === 0 && (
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
  );
}
