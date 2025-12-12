"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import PartnerFilters from "./components/partner-filters";
import { PartnerCard } from "./components/partner-card";
import { partnersData } from "@/lib/data/partners-mock";
import type { Partner } from "@/types/partner";
import { Building2Icon, Globe2Icon, FileTextIcon, Briefcase } from "lucide-react"; 


 const stats = [
    {
      label: "Total Partners",
      value: 156,
      icon: Building2Icon,
      bgColor: "bg-primary",
      textColor: "text-primary-foreground",
    },
    {
      label: "Countries",
      value: 24,
      icon: Globe2Icon,
      bgColor: "bg-secondary",
      textColor: "text-secondary-foreground",
    },
    {
      label:"Active MoUs",
      value: 89,
      icon: FileTextIcon,
      bgColor: "bg-accent",
      textColor: "text-accent-foreground",
    },
  ];

export default function PartnersPage() {
  const t = useTranslations("partners_page");


  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedCountry, setSelectedCountry] = useState("all");

  const [showAll, setShowAll] = useState(false);

  const INITIAL_DISPLAY = 12;

  const filteredPartners = partnersData.filter((partner: Partner) => {
    const matchesSearch =
      partner.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      partner.country.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === "all" ||
      partner.category.toLowerCase() === selectedCategory.toLowerCase();

    const matchesCountry =
      selectedCountry === "all" || partner.country === selectedCountry;

    return matchesSearch && matchesCategory && matchesCountry;
  });

  const displayedPartners = showAll 
    ? filteredPartners 
    : filteredPartners.slice(0, INITIAL_DISPLAY);

  const hasMore = filteredPartners.length > INITIAL_DISPLAY;

  return (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-linear-135 from-gradient-hero-start to-gradient-hero-stop py-16 md:py-16">
        <div className="container relative px-8" >
          <div className="max-w-2xl">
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

      

      {/* Filters & Results Section */}
      <section className="py-12 md:py-16">
        <div className="max-w-7xl px-6">
          <PartnerFilters
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            selectedCountry={selectedCountry}
            onCountryChange={setSelectedCountry}
          />

          {/* Results Count */}
          <div className="mt-8 mb-6">
            <p className="text-sm text-muted-foreground">
              {filteredPartners.length === 1 
                ? t("results.showing", { count: filteredPartners.length })
                : t("results.showing_plural", { count: filteredPartners.length })
              }
            </p>
          </div>

          {/* Partners Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedPartners.map((partner: Partner) => (
              <PartnerCard key={partner.id} partner={partner} />
            ))}
          </div>

          {/* Show More Button */}
          {hasMore && !showAll && filteredPartners.length > 0 && (
            <div className="mt-8 flex justify-center">
              <button
                onClick={() => setShowAll(true)}
                className="px-8 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium shadow-sm"
              >
                {t("buttons.show_more")}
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
                {t("buttons.show_less")}
              </button>
            </div>
          )}

          {/* No Results */}
          {filteredPartners.length === 0 && (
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
  );
}