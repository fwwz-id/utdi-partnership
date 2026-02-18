import { ChevronDownIcon, SearchIcon, ArrowUpDownIcon } from "lucide-react";
import { useTranslations } from "next-intl";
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
import { DocumentStatus, PartnershipStatus } from "@/prisma/generated/enums";

type SearchPartnershipsProps = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
};

export function SearchPartnerships({
  value,
  onChange,
  disabled,
}: SearchPartnershipsProps) {
  const t = useTranslations("dashboard.partnership.filter");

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

type FilterByDocumentStatusProps = {
  value: DocumentStatus | null;
  onChange: (value: string) => void;
  disabled?: boolean;
};

export function FilterByDocumentStatus({
  value,
  onChange,
  disabled,
}: FilterByDocumentStatusProps) {
  const t = useTranslations("dashboard.partnership.filter");
  const td = useTranslations("document.status");

  const statusLabels: Record<DocumentStatus, string> = {
    [DocumentStatus.Submitted]: td("submitted"),
    [DocumentStatus.Approved]: td("approved"),
    [DocumentStatus.Rejected]: td("rejected"),
  };

  const selectedLabel = statusLabels[value as DocumentStatus] || t("all_status");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" disabled={disabled}>
          {selectedLabel}
          <ChevronDownIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onClick={() => onChange("all")}>
          {t("all_status")}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onChange(DocumentStatus.Approved)}>
          {td("approved")}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onChange(DocumentStatus.Submitted)}>
          {td("submitted")}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onChange(DocumentStatus.Rejected)}>
          {td("rejected")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

type SortPartnershipsProps = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
};

export function SortPartnerships({
  value,
  onChange,
  disabled,
}: SortPartnershipsProps) {
  const t = useTranslations("dashboard.partnership.filter");

  const sortLabels: Record<string, string> = {
    newest: t("sort_newest"),
    oldest: t("sort_oldest"),
    expiring: t("sort_expiring"),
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
        <DropdownMenuItem onClick={() => onChange("expiring")}>
          {t("sort_expiring")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

type FilterOnlyMineProps = {
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
};

export function FilterOnlyMine({
  value,
  onChange,
  disabled,
}: FilterOnlyMineProps) {
  const t = useTranslations("dashboard.partnership.filter");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" disabled={disabled}>
          {value ? t("only_mine") : "All"}
          <ChevronDownIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onClick={() => onChange(false)}>
          All
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onChange(true)}>
          {t("only_mine")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

type FilterByPartnershipStatusProps = {
  value: PartnershipStatus | null;
  onChange: (value: string) => void;
  disabled?: boolean;
};

export function FilterByPartnershipStatus({
  value,
  onChange,
  disabled,
}: FilterByPartnershipStatusProps) {
  const t = useTranslations("dashboard.partnership.filter");
  const tp = useTranslations("partnership.status");

  const statusLabels: Record<PartnershipStatus, string> = {
    [PartnershipStatus.Draft]: tp("draft"),
    [PartnershipStatus.Active]: tp("active"),
    [PartnershipStatus.Expiring]: tp("expiring"),
    [PartnershipStatus.Expired]: tp("expired"),
  };

  const selectedLabel = statusLabels[value as PartnershipStatus] || t("all_partnership_status");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" disabled={disabled}>
          {selectedLabel}
          <ChevronDownIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onClick={() => onChange("all")}>
          {t("all_partnership_status")}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onChange(PartnershipStatus.Draft)}>
          {tp("draft")}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onChange(PartnershipStatus.Active)}>
          {tp("active")}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onChange(PartnershipStatus.Expiring)}>
          {tp("expiring")}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onChange(PartnershipStatus.Expired)}>
          {tp("expired")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
