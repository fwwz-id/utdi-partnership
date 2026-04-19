"use client";

import type { DefaultFormFieldsProps } from "../partnership-submission-form";

import { memo, useState } from "react";
import { addYears, subYears } from "date-fns";

import { CalendarDaysIcon } from "lucide-react";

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
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";

import { PartnershipActivityCategory } from "@/prisma/generated/enums";

import {
  FACULTIES,
  PARTNERSHIP_ACTIVITY_CATEGORY_LABELS,
  useMouSubmissionForm,
} from "../../hooks/usePartnershipForm";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const DetailedInfoFields = ({ step }: DefaultFormFieldsProps) => {
  const form = useMouSubmissionForm();

  const [isProposedAtFocused, setIsProposedAtFocused] = useState(false);
  const [isEndedAtFocused, setIsEndedAtFocused] = useState(false);

  const [fromDateRange, tillDateRange] = [
    subYears(new Date(), 10),
    addYears(new Date(), 5),
  ];

  return (
    <Card>
      <CardContent>
        <FieldGroup>
          <FieldSet>
            <FieldLegend>Detailed Information</FieldLegend>
            <FieldDescription>
              Provide detailed information about the partnership activities
            </FieldDescription>
          </FieldSet>
          <FieldGroup className="md:flex-row">
            <FormField
              control={form.control}
              name="activityName"
              render={({ field, fieldState }) => (
                <FormItem className="flex-1">
                  <FormLabel>Activity Name</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="e.g Joint Research on Sustainable Engineering"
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
              name="activityLocation"
              render={({ field, fieldState }) => (
                <FormItem className="flex-1">
                  <FormLabel>Activity Location</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="e.g Jakarta, Indonesia; Kuala Lumpur, Malaysia or Online"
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
              name="activityFormat"
              render={({ field, fieldState }) => (
                <FormItem className="flex-1">
                  <FormLabel>Activity Format</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="e.g Workshop, Seminar, Exchange Program, Internship"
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
              name="activityOutput"
              render={({ field, fieldState }) => (
                <FormItem className="flex-1">
                  <FormLabel>Expected Output (Optional)</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="e.g Research Paper, Joint Publication, Internship Report"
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
              name="activityCategory"
              render={({ field, fieldState }) => (
                <FormItem className="flex-1">
                  <FormLabel>Activity category (optional)</FormLabel>
                  <FormControl>
                    <Select
                      value={field.value ? field.value : "__none__"}
                      onValueChange={(v) =>
                        field.onChange(v === "__none__" ? "" : v)
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Not specified" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__none__">Not specified</SelectItem>
                        {(
                          Object.values(
                            PartnershipActivityCategory,
                          ) as PartnershipActivityCategory[]
                        ).map((c) => (
                          <SelectItem key={c} value={c}>
                            {PARTNERSHIP_ACTIVITY_CATEGORY_LABELS[c]}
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
          <FieldSeparator />
          <FieldGroup className="md:flex-row">
            <FormField
              control={form.control}
              name="campusRepresentativeName"
              render={({ field, fieldState }) => (
                <FormItem className="flex-1">
                  <Tooltip>
                    <TooltipTrigger asChild >
                      <FormLabel>Campus Representative Name</FormLabel>
                    </TooltipTrigger>
                    <TooltipContent side="bottom">
                      Name of the university official representing UTDI in this
                      partnership (not you)
                    </TooltipContent>
                  </Tooltip>
                  <a href="https://www.utdi.ac.id/site/profile/387/dosen" target="_blank" className="text-xs underline decoration-dashed">List of Campus Representatives</a>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="e.g Sri Redjeki, S.Si., M.Kom., Ph.D."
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
              name="faculty"
              render={({ field, fieldState }) => (
                <FormItem className="flex-1">
                  <FormLabel>Faculty</FormLabel>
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
              name="partnerRepresentativeName"
              render={({ field, fieldState }) => (
                <FormItem className="flex-1">
                  <FormLabel>Partner Representative Name</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="e.g King Bahlil Lahadalia" />
                  </FormControl>
                  {fieldState.error && (
                    <FormMessage>{fieldState.error.message}</FormMessage>
                  )}
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="partnerRepresentativePosition"
              render={({ field, fieldState }) => (
                <FormItem className="flex-1">
                  <FormLabel>Partner Representative Position</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="e.g Head of Research Division, CEO, Dean"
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
          <FieldGroup className="flex-row">
            <FormField
              control={form.control}
              name="proposedAt"
              render={({ field, fieldState }) => (
                <FormItem className="flex-1">
                  <FormLabel>Proposed Start Date</FormLabel>
                  <FormControl>
                    <Popover
                      open={isProposedAtFocused}
                      onOpenChange={setIsProposedAtFocused}
                    >
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="justify-between text-foreground hover:bg-transparent hover:text-foreground border-input"
                        >
                          {field.value
                            ? field.value.toLocaleDateString()
                            : "Select Date"}
                          <CalendarDaysIcon className="size-4" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto overflow-hidden p-0">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          captionLayout="dropdown"
                          startMonth={fromDateRange}
                          endMonth={tillDateRange}
                          onSelect={(date) => {
                            field.onChange(date);
                            setIsProposedAtFocused(false);
                          }}
                        />
                      </PopoverContent>
                    </Popover>
                  </FormControl>
                  {fieldState.error && (
                    <FormMessage>{fieldState.error.message}</FormMessage>
                  )}
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="endedAt"
              render={({ field, fieldState }) => (
                <FormItem className="flex-1">
                  <FormLabel>Proposed End Date</FormLabel>
                  <FormControl>
                    <Popover
                      open={isEndedAtFocused}
                      onOpenChange={setIsEndedAtFocused}
                    >
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="justify-between text-foreground hover:bg-transparent hover:text-foreground border-input"
                        >
                          {field.value
                            ? field.value.toLocaleDateString()
                            : "Select Date"}
                          <CalendarDaysIcon className="size-4" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto overflow-hidden p-0">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          captionLayout="dropdown"
                          startMonth={fromDateRange}
                          endMonth={tillDateRange}
                          onSelect={(date) => {
                            field.onChange(date);
                            setIsEndedAtFocused(false);
                          }}
                        />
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
        </FieldGroup>
      </CardContent>
      <CardFooter className="justify-end gap-x-2">
        <Button className="px-12 md:px-18" variant="outline" asChild>
          <StepperAction action="dec" step={step}>
            Prev
          </StepperAction>
        </Button>
        <Button className="px-12 md:px-18" asChild>
          <StepperAction action="inc" step={step}>
            Next
          </StepperAction>
        </Button>
      </CardFooter>
    </Card>
  );
};

export const MemoizedDetailedInfoFields =
  /*#__PURE__*/ memo(DetailedInfoFields);
MemoizedDetailedInfoFields.displayName = "DetailedInfoFields";
