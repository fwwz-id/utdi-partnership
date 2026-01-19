"use client";

import { ChevronDownIcon } from "lucide-react";
import { useState } from "react";

import { FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Command, CommandInput, CommandItem, CommandList } from "@/components/ui/command";

import { CountryName } from "@/lib/services";
import {
  PARTNER_CATEGORIES,
  usePartnerFormContext,
} from "../../../@requestor/partners/add/hooks/usePartnerForm";

type NewPartnerFieldsProps = {
  countries: CountryName[];
}

export function NewPartnerFields({ countries }: NewPartnerFieldsProps) {
  const [isCountryComboboxOpen, setIsCountryComboboxOpen] = useState(false);

  const form = usePartnerFormContext();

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
          name="name"
          render={({ field, fieldState }) => (
            <FormItem className="flex-1">
              <FormLabel>Partner Name</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  placeholder="e.g. University of Wood Engineering JKW, PT Suka Sawit"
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
                    <SelectValue placeholder="Select Category" />
                  </SelectTrigger>
                  <SelectContent>
                    {PARTNER_CATEGORIES.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {cat.label}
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
                      <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground opacity-50" />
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
          name="cpName"
          render={({ field, fieldState }) => (
            <FormItem className="flex-1">
              <FormLabel>Contact Person Name</FormLabel>
              <FormControl>
                <Input {...field} placeholder="e.g. Mulyono" />
              </FormControl>
              {fieldState.error && (
                <FormMessage>{fieldState.error.message}</FormMessage>
              )}
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="cpPhoneNumber"
          render={({ field, fieldState }) => (
            <FormItem className="flex-1">
              <FormLabel>Contact Person Phone</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  placeholder="e.g. +6281234567890"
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
          name="cpEmail"
          render={({ field, fieldState }) => (
            <FormItem className="flex-1">
              <FormLabel>Contact Person Email</FormLabel>
              <FormControl>
                <Input {...field} placeholder="e.g. info@jkw.edu" />
              </FormControl>
              {fieldState.error && (
                <FormMessage>{fieldState.error.message}</FormMessage>
              )}
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="cpPosition"
          render={({ field, fieldState }) => (
            <FormItem className="flex-1">
              <FormLabel>Contact Person Position</FormLabel>
              <FormControl>
                <Input {...field} placeholder="e.g. Head of International Office" />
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
        name="about"
        render={({ field, fieldState }) => (
          <FormItem>
            <FormLabel>About</FormLabel>
            <FormControl>
              <Textarea
                {...field}
                placeholder="Brief description about the partner"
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
        name="website"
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