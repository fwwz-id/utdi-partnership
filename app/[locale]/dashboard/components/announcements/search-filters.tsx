"use client";

import {
  ChevronDownIcon,
  FunnelIcon,
  SearchIcon,
  ArrowUpDownIcon,
} from "lucide-react";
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

type SearchAnnouncementsProps = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
};

export function SearchAnnouncements({
  value,
  onChange,
  disabled,
  placeholder = "Search announcements…",
}: SearchAnnouncementsProps) {
  return (
    <InputGroup>
      <InputGroupInput
        placeholder={placeholder}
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

const CATEGORY_OPTIONS = [
  { value: "all", label: "All categories" },
  { value: "exchange_programs", label: "Exchange programs" },
  { value: "scholarships", label: "Scholarships" },
  { value: "partnerships", label: "Partnerships" },
  { value: "announcements", label: "Announcements" },
  { value: "Academic", label: "Academic" },
  { value: "Event", label: "Event" },
  { value: "General", label: "General" },
  { value: "Important", label: "Important" },
];

type FilterAnnouncementsByCategoryProps = {
  value: string | null;
  onChange: (value: string) => void;
  disabled?: boolean;
};

export function FilterAnnouncementsByCategory({
  value,
  onChange,
  disabled,
}: FilterAnnouncementsByCategoryProps) {
  const selected =
    CATEGORY_OPTIONS.find((o) => o.value === (value || "all"))?.label ||
    "All categories";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" disabled={disabled}>
          <FunnelIcon />
          {selected}
          <ChevronDownIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        {CATEGORY_OPTIONS.map((opt) => (
          <DropdownMenuItem
            key={opt.value}
            onClick={() => onChange(opt.value === "all" ? "all" : opt.value)}
          >
            {opt.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

type FilterAnnouncementsByPublishedProps = {
  value: boolean | null;
  onChange: (value: string) => void;
  disabled?: boolean;
};

export function FilterAnnouncementsByPublished({
  value,
  onChange,
  disabled,
}: FilterAnnouncementsByPublishedProps) {
  const label =
    value === true
      ? "Published"
      : value === false
        ? "Draft"
        : "All statuses";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" disabled={disabled}>
          <FunnelIcon />
          {label}
          <ChevronDownIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onClick={() => onChange("all")}>
          All statuses
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onChange("published")}>
          Published
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onChange("draft")}>
          Draft
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

type SortAnnouncementsProps = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
};

export function SortAnnouncements({
  value,
  onChange,
  disabled,
}: SortAnnouncementsProps) {
  const labels: Record<string, string> = {
    newest: "Newest first",
    oldest: "Oldest first",
  };
  const selectedLabel = labels[value] ?? "Newest first";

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
          Newest first
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onChange("oldest")}>
          Oldest first
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
