"use client";

import { useRouter } from "@/i18n/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm, useFormContext, type SubmitErrorHandler } from "react-hook-form";
import z4 from "zod/v4";

import { PartnerCategory } from "@/prisma/generated/enums";
import { mobilePhoneSchema } from "@/lib/isMobilePhone";
import { slugify } from "@/lib/slugify";

import { submitNewPartner } from "../action";

export const PARTNER_CATEGORIES = [
    { value: PartnerCategory.Company, label: "Company" },
    { value: PartnerCategory.University, label: "University" },
    { value: PartnerCategory.Goverment, label: "Government" },
    { value: PartnerCategory.NGO, label: "NGO" },
];

export type PartnerCategoryType = (typeof PARTNER_CATEGORIES)[number]["value"];

const schema = z4.object({
    name: z4
        .string()
        .min(3, { error: "Institution name must be at least 3 characters long" }),
    address: z4
        .string()
        .min(3, { error: "Address must be at least 3 characters long" }),
    country: z4.string().min(2, { error: "Country must be selected" }),
    category: z4.enum(PartnerCategory, {
        error: "Partner category must be selected",
    }),
    about: z4
        .string()
        .min(10, { error: "Description must be at least 10 characters long" }),
    cpName: z4
        .string()
        .min(3, { error: "Contact person name must be at least 3 characters long" }),
    cpPosition: z4
        .string()
        .min(2, { error: "Position must be at least 2 characters long" }),
    cpEmail: z4
        .email({ error: "Invalid email address" }),
    cpPhoneNumber: mobilePhoneSchema,
    website: z4.string().url({ error: "Invalid URL" }).optional().or(z4.literal("")),
});

export type PartnerFormSchema = z4.infer<typeof schema>;

export const usePartnerFormContext = () =>
    useFormContext<PartnerFormSchema>();

export function usePartnerForm() {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [errors, setErrors] = useState<string[]>([]);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    const form = useForm<PartnerFormSchema>({
        resolver: zodResolver(schema),
        defaultValues: {
            name: "",
            address: "",
            country: "",
            category: PartnerCategory.University,
            about: "",
            cpName: "",
            cpPosition: "",
            cpEmail: "",
            cpPhoneNumber: "",
            website: "",
        },
    });

    const onSubmit = (data: PartnerFormSchema) => {
        setErrors([]);
        startTransition(async () => {
            try {
                const result = await submitNewPartner({
                    ...data,
                    slug: slugify(data.name),
                });

                if (result) {
                    setSuccessMessage("Partner added successfully!");
                    setTimeout(() => {
                        router.push("/dashboard/partners");
                    }, 2000);
                }
            } catch (err) {
                console.log(err);
                setErrors(["Failed to add partner. Please try again."]);
            }
        });
    };

    const onError: SubmitErrorHandler<PartnerFormSchema> = (error) => {
        const keys = Object.keys(error);
        setErrors(
            Object.values(error).map(
                (err) => `${keys[Object.values(error).indexOf(err)]} : ${err.message}`
            )
        );
    };

    const handleSubmit = form.handleSubmit(onSubmit, onError);

    return { form, handleSubmit, errors, successMessage, isPending };
}
