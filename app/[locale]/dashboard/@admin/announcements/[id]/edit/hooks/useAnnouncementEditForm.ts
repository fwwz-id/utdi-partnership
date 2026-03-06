"use client";

import { useRouter } from "@/i18n/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import {
  useForm,
  useFormContext,
  type SubmitErrorHandler,
} from "react-hook-form";
import z4 from "zod/v4";

import { slugify } from "@/lib/slugify";

import type { Prisma } from "@/prisma/generated/client";

import { updateAnnouncement } from "@/app/[locale]/dashboard/@admin/announcements/action";

export const ANNOUNCEMENT_CATEGORIES_EDIT = [
  { value: "exchange_programs", label: "Exchange programs" },
  { value: "scholarships", label: "Scholarships" },
  { value: "partnerships", label: "Partnerships" },
  { value: "announcements", label: "Announcements" },
  { value: "Academic", label: "Academic" },
  { value: "Event", label: "Event" },
  { value: "General", label: "General" },
  { value: "Important", label: "Important" },
] as const;

const schema = z4.object({
  title: z4.string().min(1, { error: "Title is required" }),
  slug: z4.string().min(1, { error: "Slug is required" }),
  category: z4.string().min(1, { error: "Category is required" }),
  published: z4.boolean(),
  content: z4.record(z4.string(), z4.unknown()),
  coverImageKey: z4.string().optional().nullable(),
});

export type AnnouncementEditFormSchema = z4.infer<typeof schema>;

export const useAnnouncementEditFormContext = () =>
  useFormContext<AnnouncementEditFormSchema>();

export function useAnnouncementEditForm(
  id: string,
  initial: {
    title: string;
    slug: string;
    category: string;
    published: boolean;
    content: Record<string, unknown>;
    coverImageKey: string | null;
  }
) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [errors, setErrors] = useState<string[]>([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const form = useForm<AnnouncementEditFormSchema>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: initial.title,
      slug: initial.slug,
      category: initial.category,
      published: initial.published,
      content: initial.content,
      coverImageKey: initial.coverImageKey,
    },
  });

  const onSubmit = (data: AnnouncementEditFormSchema) => {
    setErrors([]);
    startTransition(async () => {
      try {
        await updateAnnouncement(id, {
          title: data.title,
          slug: data.slug,
          content: data.content as Prisma.InputJsonValue,
          category: data.category,
          published: data.published,
          coverImageKey: data.coverImageKey ?? undefined,
        });
        setSuccessMessage("Announcement updated successfully!");
        setTimeout(() => {
          router.push("/dashboard/announcements");
        }, 2000);
      } catch (err) {
        setErrors([
          err instanceof Error ? err.message : "Failed to update announcement.",
        ]);
      }
    });
  };

  const onError: SubmitErrorHandler<AnnouncementEditFormSchema> = (
    formErrors
  ) => {
    setErrors(
      Object.entries(formErrors).map(
        ([key, e]) => `${key}: ${e?.message ?? "Invalid"}`
      )
    );
  };

  const handleSubmit = form.handleSubmit(onSubmit, onError);

  const syncSlugFromTitle = () => {
    const title = form.getValues("title");
    if (title) form.setValue("slug", slugify(title));
  };

  return {
    form,
    handleSubmit,
    errors,
    successMessage,
    isPending,
    syncSlugFromTitle,
  };
}
