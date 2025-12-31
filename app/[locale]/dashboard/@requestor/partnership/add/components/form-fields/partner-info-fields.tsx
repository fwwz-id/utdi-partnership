"use client";

import type { CountryName } from "@/app/[locale]/dashboard/@requestor/partnership/add/service";
import type { DefaultFormFieldsProps } from "../partnership-submission-form";

import { memo, useState } from "react";

import { ChevronDown } from "lucide-react";

import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StepperAction } from "@/components/ui/stepper";
import {
  FieldDescription,
  FieldGroup,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "@/components/ui/field";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
  CommandLoading,
} from "@/components/ui/command";
import { ScrollArea } from "@/components/ui/scroll-area";

import {
  FACULTIES,
  useMouSubmissionForm,
} from "../partnership-submission-form";
import { useDebouncedSearch } from "../../hooks";

type PartnerInfoVariantProps = {
  countries: CountryName[];
};

const NewPartnerInfoFields = ({ countries }: PartnerInfoVariantProps) => {
  const [isCountryComboboxOpen, setIsCountryComboboxOpen] = useState(false);

  const form = useMouSubmissionForm();

  return (
    <FieldGroup>
      <FieldSet>
        <FieldLegend className="">Partner Information</FieldLegend>
        <FieldDescription>
          Provide details about the partner institution
        </FieldDescription>
      </FieldSet>
      <FieldGroup className="md:flex-row">
        <FormField
          control={form.control}
          name="institution"
          render={({ field, fieldState }) => (
            <FormItem className="flex-1">
              <FormLabel>Partner Institution Name</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  placeholder="e.g University of Wood Engineering JKW, PT Suka Sawit"
                />
              </FormControl>
              {fieldState.error && (
                <FormMessage>{fieldState.error.message}</FormMessage>
              )}
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="category"
          render={({ field, fieldState }) => (
            <FormItem className="flex-1">
              <FormLabel>Category</FormLabel>
              <FormControl>
                <Select required {...field} onValueChange={field.onChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select Faculty" />
                  </SelectTrigger>
                  <SelectContent>
                    {FACULTIES.map((faculty) => (
                      <SelectItem key={faculty} value={faculty}>
                        {faculty}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormControl>
              {fieldState.error && (
                <FormMessage>{fieldState.error.message}</FormMessage>
              )}
            </FormItem>
          )}
        />
      </FieldGroup>
      <FieldGroup className="md:flex-row">
        <FormField
          control={form.control}
          name="address"
          render={({ field, fieldState }) => (
            <FormItem className="flex-1">
              <FormLabel>Address</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  placeholder="e.g Jl. Kutai Utara No.4, Sumber, Banjarsari, Surakarta City, Central Java 57138, Indonesia"
                />
              </FormControl>
              {fieldState.error && (
                <FormMessage>{fieldState.error.message}</FormMessage>
              )}
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="country"
          render={({ field, fieldState }) => (
            <FormItem className="flex-1">
              <FormLabel>Country</FormLabel>
              <FormControl>
                <Popover
                  open={isCountryComboboxOpen}
                  onOpenChange={setIsCountryComboboxOpen}
                >
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={isCountryComboboxOpen}
                      className="w-full justify-between text-foreground hover:bg-transparent hover:text-foreground border-input"
                    >
                      {!!field.value ? (
                        countries.find(
                          (country) => country.name.common === field.value
                        )?.name.common
                      ) : (
                        <span className="text-muted-foreground">
                          Select Country
                        </span>
                      )}
                      <ChevronDown className="size-4 shrink-0 text-muted-foreground opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-full">
                    <ScrollArea className="h-72">
                      <Command>
                        <CommandInput placeholder="Search Country" />
                        <CommandList>
                          {countries.map((country) => (
                            <CommandItem
                              key={country.name.common}
                              value={country.name.common}
                              onSelect={(value) => {
                                field.onChange(value);
                                setIsCountryComboboxOpen(false);
                              }}
                            >
                              {country.name.common}
                            </CommandItem>
                          ))}
                        </CommandList>
                      </Command>
                    </ScrollArea>
                  </PopoverContent>
                </Popover>
              </FormControl>
              {fieldState.error && (
                <FormMessage>{fieldState.error.message}</FormMessage>
              )}
            </FormItem>
          )}
        />
      </FieldGroup>
      <FieldGroup className="md:flex-row">
        <FormField
          control={form.control}
          name="partnerCPName"
          render={({ field, fieldState }) => (
            <FormItem className="flex-1">
              <FormLabel>Partner Contact Person Name</FormLabel>
              <FormControl>
                <Input {...field} placeholder="e.g Mulyono" />
              </FormControl>
              {fieldState.error && (
                <FormMessage>{fieldState.error.message}</FormMessage>
              )}
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="partnerCPContact"
          render={({ field, fieldState }) => (
            <FormItem className="flex-1">
              <FormLabel>Partner Contact Person Contact</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  placeholder="e.g info@jkw.edu or +6281234567890"
                />
              </FormControl>
              {fieldState.error && (
                <FormMessage>{fieldState.error.message}</FormMessage>
              )}
            </FormItem>
          )}
        />
      </FieldGroup>
      <FormField
        control={form.control}
        name="partnerWebsite"
        render={({ field, fieldState }) => (
          <FormItem>
            <FormLabel>Partner Website (Optional)</FormLabel>
            <FormControl>
              <Input {...field} placeholder="https://jkw.edu" />
            </FormControl>
            {fieldState.error && (
              <FormMessage>{fieldState.error.message}</FormMessage>
            )}
          </FormItem>
        )}
      />
    </FieldGroup>
  );
};

const PartnerInfoFields = ({ step }: DefaultFormFieldsProps) => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchPartnerName, setSearchPartnerName] = useState<string>("");
  const [partners, isLoading] = useDebouncedSearch(searchPartnerName);

  const form = useMouSubmissionForm();

  const onSelect = (value: string) => {
    setIsSearchOpen(false);

    const partner = partners.find((partner) => partner.slug === value);

    if (partner) {
      form.setValue("slug", partner.slug);
      form.setValue("institution", partner.name);
      form.setValue("address", partner.address);
      form.setValue("country", partner.country);
      form.setValue("category", partner.category);
      form.setValue("partnerCPName", partner.cpName);
      form.setValue("partnerCPContact", partner.cpPhoneNumber);
      form.setValue("partnerCPPosition", partner.cpPosition);

      if (partner.website) form.setValue("partnerWebsite", partner.website);
    }
  };

  return (
    <section className="space-y-2">
      <Card>
        <CardContent>
          <Popover open={isSearchOpen} onOpenChange={setIsSearchOpen}>
            <PopoverTrigger asChild>
              <Button className="w-full">Select partner</Button>
            </PopoverTrigger>
            <PopoverContent
              align="start"
              className="w-(--radix-popper-anchor-width)"
            >
              <Command className="w-full" shouldFilter={false}>
                <CommandInput
                  placeholder="Search partner"
                  value={searchPartnerName}
                  onValueChange={setSearchPartnerName}
                />
                <CommandList className="pt-4">
                  {partners.length <= 0 && !isLoading && (
                    <CommandEmpty>No Partner Found</CommandEmpty>
                  )}
                  {isLoading && (
                    <CommandLoading>Searching partner...</CommandLoading>
                  )}
                  {partners.map((partner) => (
                    <CommandItem
                      key={partner.slug}
                      value={partner.slug}
                      onSelect={onSelect}
                    >
                      {partner.name}
                    </CommandItem>
                  ))}
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </CardContent>
      </Card>
      <Card>
        <CardContent>
          <FieldGroup>
            <FieldSet>
              <FieldLegend className="">Partner Information</FieldLegend>
              <FieldDescription>
                Provide details about the partner institution
              </FieldDescription>
            </FieldSet>
            <FieldGroup className="md:flex-row">
              <FormField
                control={form.control}
                name="institution"
                render={({ field, fieldState }) => (
                  <FormItem className="flex-1">
                    <FormLabel>Partner Institution Name</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="e.g University of Wood Engineering JKW, PT Suka Sawit"
                        readOnly
                      />
                    </FormControl>
                    {fieldState.error && (
                      <FormMessage>{fieldState.error.message}</FormMessage>
                    )}
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="category"
                render={({ field, fieldState }) => (
                  <FormItem className="flex-1">
                    <FormLabel>Category</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="e.g NGO, Goverment"
                        readOnly
                      />
                    </FormControl>
                    {fieldState.error && (
                      <FormMessage>{fieldState.error.message}</FormMessage>
                    )}
                  </FormItem>
                )}
              />
            </FieldGroup>
            <FieldGroup className="md:flex-row">
              <FormField
                control={form.control}
                name="address"
                render={({ field, fieldState }) => (
                  <FormItem className="flex-1">
                    <FormLabel>Address</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="e.g Jl. Kutai Utara No.4, Sumber, Banjarsari, Surakarta City, Central Java 57138, Indonesia"
                        readOnly
                      />
                    </FormControl>
                    {fieldState.error && (
                      <FormMessage>{fieldState.error.message}</FormMessage>
                    )}
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="country"
                render={({ field, fieldState }) => (
                  <FormItem className="flex-1">
                    <FormLabel>Country</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="e.g Indonesia, Malaysia"
                        readOnly
                      />
                    </FormControl>
                    {fieldState.error && (
                      <FormMessage>{fieldState.error.message}</FormMessage>
                    )}
                  </FormItem>
                )}
              />
            </FieldGroup>
            <FieldSeparator />
            <FieldGroup className="md:flex-row">
              <FormField
                control={form.control}
                name="partnerCPName"
                render={({ field, fieldState }) => (
                  <FormItem className="flex-1">
                    <FormLabel>Partner Contact Person Name</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="e.g Mulyono" readOnly />
                    </FormControl>
                    {fieldState.error && (
                      <FormMessage>{fieldState.error.message}</FormMessage>
                    )}
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="partnerCPPosition"
                render={({ field, fieldState }) => (
                  <FormItem className="flex-1">
                    <FormLabel>Partner Contact Person Position</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="e.g Head of Department"
                        readOnly
                      />
                    </FormControl>
                    {fieldState.error && (
                      <FormMessage>{fieldState.error.message}</FormMessage>
                    )}
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="partnerCPContact"
                render={({ field, fieldState }) => (
                  <FormItem className="flex-1">
                    <FormLabel>Partner Contact Person Contact</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="e.g 6281234567890"
                        readOnly
                      />
                    </FormControl>
                    {fieldState.error && (
                      <FormMessage>{fieldState.error.message}</FormMessage>
                    )}
                  </FormItem>
                )}
              />
            </FieldGroup>
            <FormField
              control={form.control}
              name="partnerWebsite"
              render={({ field, fieldState }) => (
                <FormItem>
                  <FormLabel>Partner Website (Optional)</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="https://jkw.edu" readOnly />
                  </FormControl>
                  {fieldState.error && (
                    <FormMessage>{fieldState.error.message}</FormMessage>
                  )}
                </FormItem>
              )}
            />
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end">
          <Button className="max-md:w-full md:px-24" asChild>
            <StepperAction step={step} action="inc">
              Next
            </StepperAction>
          </Button>
        </CardFooter>
      </Card>
    </section>
  );
};

export const MemoizedPartnerInfoFields = /*#__PURE__*/ memo(PartnerInfoFields);
MemoizedPartnerInfoFields.displayName = "PartnerInfoFields";
