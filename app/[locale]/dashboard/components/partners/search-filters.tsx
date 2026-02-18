import { ChevronDownIcon, FunnelIcon, SearchIcon, ArrowUpDownIcon } from "lucide-react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTranslations } from "next-intl";
import { PartnerCategory } from "@/prisma/generated/enums";

type SearchPartnersProps = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
};

export function SearchPartners({ value, onChange, disabled }: SearchPartnersProps) {
  const t = useTranslations("dashboard.partner.filter");

  return (
    <InputGroup>
      <InputGroupInput
        placeholder={t("search")}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
      />
      <InputGroupAddon>
        <SearchIcon />
      </InputGroupAddon>
    </InputGroup>
  );
}

type FilterPartnersByCategoryProps = {
  value: string | null;
  onChange: (value: string) => void;
  disabled?: boolean;
};

export function FilterPartnersByCategory({
  value,
  onChange,
  disabled,
}: FilterPartnersByCategoryProps) {
  const t = useTranslations("dashboard.partner.filter");
  const tc = useTranslations("common");

  const categoryLabels: Record<PartnerCategory, string> = {
    Company: tc("partner_category.company"),
    University: tc("partner_category.university"),
    Goverment: tc("partner_category.government"),
    NGO: tc("partner_category.ngo"),
  };

  const selectedLabel = value && value !== "all" ? categoryLabels[value as PartnerCategory] : t("all_categories");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" disabled={disabled}>
          <FunnelIcon />
          {selectedLabel}
          <ChevronDownIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onClick={() => onChange("all")}>
          {t("all_categories")}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onChange("Company")}>
          {tc("partner_category.company")}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onChange("Goverment")}>
          {tc("partner_category.government")}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onChange("University")}>
          {tc("partner_category.university")}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onChange("NGO")}>
          {tc("partner_category.ngo")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

type SortPartnersProps = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
};

export function SortPartners({
  value,
  onChange,
  disabled,
}: SortPartnersProps) {
  const t = useTranslations("dashboard.partner.filter");

  const sortLabels: Record<string, string> = {
    newest: t("sort_newest"),
    oldest: t("sort_oldest"),
  };

  const selectedLabel = sortLabels[value] || t("sort_newest");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" disabled={disabled}>
          <ArrowUpDownIcon />
          {selectedLabel}
          <ChevronDownIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onClick={() => onChange("newest")}>
          {t("sort_newest")}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onChange("oldest")}>
          {t("sort_oldest")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

