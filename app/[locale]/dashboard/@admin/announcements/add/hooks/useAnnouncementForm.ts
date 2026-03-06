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

export const ANNOUNCEMENT_CATEGORIES = [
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
  content: z4.record(z4.string(), z4.unknown()), // TipTap JSON
  coverImageKey: z4.string().optional().nullable(),
});

export type AnnouncementFormSchema = z4.infer<typeof schema>;

export const useAnnouncementFormContext = () =>
  useFormContext<AnnouncementFormSchema>();

export function useAnnouncementForm(initialSlug?: string) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [errors, setErrors] = useState<string[]>([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const form = useForm<AnnouncementFormSchema>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      slug: initialSlug ?? "",
      category: "announcements",
      published: false,
      content: { type: "doc", content: [{ type: "paragraph" }] },
      coverImageKey: null,
    },
  });

  // #region agent log
  fetch("http://127.0.0.1:7457/ingest/fd1d6e58-4520-4e10-9645-acb13357b8ef", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Debug-Session-Id": "2f8641",
    },
    body: JSON.stringify({
      sessionId: "2f8641",
      runId: "toStringTag-run1",
      hypothesisId: "H-create-announcement",
      location:
        "app/[locale]/dashboard/@admin/announcements/add/hooks/useAnnouncementForm.ts:useAnnouncementForm",
      message: "useAnnouncementForm initialized",
      data: {
        note: "useAnnouncementForm init",
        hasWindow: typeof window !== "undefined",
      },
      timestamp: Date.now(),
    }),
  }).catch(() => {});
  // #endregion agent log

  const onSubmit = (data: AnnouncementFormSchema) => {
    setErrors([]);
    startTransition(async () => {
      try {
        const res = await fetch("/api/admin/announcements", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: data.title,
            slug: data.slug,
            content: data.content,
            category: data.category,
            published: data.published,
            coverImageKey: data.coverImageKey ?? null,
          }),
        });

        if (!res.ok) {
          const payload = await res.json().catch(() => null);
          const message =
            (payload && typeof payload.error === "string" && payload.error) ||
            "Failed to create announcement.";
          throw new Error(message);
        }

        setSuccessMessage("Announcement created successfully!");
        setTimeout(() => {
          router.push("/dashboard/announcements");
        }, 2000);
      } catch (err) {
        setErrors([
          err instanceof Error ? err.message : "Failed to create announcement.",
        ]);
      }
    });
  };

  const onError: SubmitErrorHandler<AnnouncementFormSchema> = (formErrors) => {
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
