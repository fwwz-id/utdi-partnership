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

interface MouFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedType: string;
  onTypeChange: (value: string) => void;
  selectedCountry: string;
  onCountryChange: (value: string) => void;
  countryOptions?: string[];
}

export default function MouFilters({
  searchTerm,
  onSearchChange,
  selectedType,
  onTypeChange,
  selectedCountry,
  onCountryChange,
  countryOptions,
}: MouFiltersProps) {
  const t = useTranslations("mou_page.filters");
  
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

      {/* Type Filter */}
      <div className="md:w-48">
        <Select value={selectedType} onValueChange={onTypeChange}>
          <SelectTrigger className="w-full">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              <SelectValue placeholder={t("all_types")} />
            </div>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("all_types")}</SelectItem>
            <SelectItem value="MoU">{t("type_mou")}</SelectItem>
            <SelectItem value="MoA">{t("type_moa")}</SelectItem>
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
