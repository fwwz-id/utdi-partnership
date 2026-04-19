"use client";

import { Search, Filter, MapPin } from "lucide-react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface PartnerFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedCategory: string;
  onCategoryChange: (value: string) => void;
  selectedCountry: string;
  onCountryChange: (value: string) => void;
  /** When provided, country dropdown is built from live data */
  countryOptions?: string[];
}

export default function PartnerFilters({
  searchTerm,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedCountry,
  onCountryChange,
  countryOptions,
}: PartnerFiltersProps) {
  const t = useTranslations("partners_page.filters");
  
  return (
    <div className="flex flex-col md:flex-row gap-3 bg-card p-6 rounded-xl border shadow-sm">
      {/* Search Input */}
      <div className="flex-1 relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder={t("search_placeholder")}
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Category Filter */}
      <div className="md:w-48">
        <Select value={selectedCategory} onValueChange={onCategoryChange}>
          <SelectTrigger className="w-full">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              <SelectValue placeholder={t("all_categories")} />
            </div>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("all_categories")}</SelectItem>
            <SelectItem value="university">{t("category_university")}</SelectItem>
            <SelectItem value="company">{t("category_company")}</SelectItem>
            <SelectItem value="government">{t("category_government")}</SelectItem>
            <SelectItem value="ngo">{t("category_ngo")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Country Filter */}
      <div className="md:w-48">
        <Select value={selectedCountry} onValueChange={onCountryChange}>
          <SelectTrigger className="w-full">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              <SelectValue placeholder={t("all_countries")} />
            </div>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("all_countries")}</SelectItem>
            {(countryOptions && countryOptions.length > 0
              ? countryOptions
              : [
                  "Japan",
                  "Singapore",
                  "Australia",
                  "Malaysia",
                  "South Korea",
                  "United States",
                  "Thailand",
                  "Indonesia",
                ]
            ).map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
