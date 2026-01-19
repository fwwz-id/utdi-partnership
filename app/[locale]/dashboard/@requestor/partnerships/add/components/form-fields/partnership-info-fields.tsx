"use client";

import type { DefaultFormFieldsProps } from "../partnership-submission-form";

import { memo } from "react";

import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { StepperAction } from "@/components/ui/stepper";

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  FieldDescription,
  FieldGroup,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";

import { useMouSubmissionForm } from "../../hooks/usePartnershipForm";

const PartnershipInfoFields = ({ step }: DefaultFormFieldsProps) => {
  const form = useMouSubmissionForm();

  return (
    <Card>
      <CardContent>
        <FieldGroup>
          <FieldSet>
            <FieldLegend>Partnership Information</FieldLegend>
            <FieldDescription>
              Enter the details of the Partnership
            </FieldDescription>
          </FieldSet>
          <FieldGroup>
            <FormField
              control={form.control}
              name="title"
              render={({ field, fieldState }) => (
                <FormItem>
                  <FormLabel>Partnership Title</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Enter partnership title" />
                  </FormControl>
                  {fieldState.error && (
                    <FormMessage>{fieldState.error.message}</FormMessage>
                  )}
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field, fieldState }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Enter detailed description of the partnership and its objective"
                    />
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

export const MemoizedPartnershipInfoFields = /*#__PURE__*/ memo(
  PartnershipInfoFields,
);
MemoizedPartnershipInfoFields.displayName = "PartnershipInfoFields";
