"use client";

import { useCallback, useRef } from "react";
import { FormProvider } from "react-hook-form";
import { ArrowLeftIcon, Link2Icon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { SimpleEditor } from "@/components/tiptap-templates/simple/simple-editor";
import type { JSONContent } from "@tiptap/react";
import {
  ANNOUNCEMENT_CATEGORIES_EDIT,
  useAnnouncementEditForm,
} from "../hooks/useAnnouncementEditForm";
import { cn } from "@/lib/utils";

type EditAnnouncementFormProps = {
  id: string;
  initial: {
    title: string;
    slug: string;
    category: string;
    published: boolean;
    content: Record<string, unknown>;
    coverImageKey: string | null;
  };
};

export function EditAnnouncementForm({ id, initial }: EditAnnouncementFormProps) {
  const coverInputRef = useRef<HTMLInputElement>(null);
  const {
    form,
    handleSubmit,
    errors,
    successMessage,
    isPending,
    syncSlugFromTitle,
  } = useAnnouncementEditForm(id, initial);

  const handleCoverChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file) return;
      try {
        const formData = new FormData();
        formData.set("file", file);
        const res = await fetch("/api/admin/announcements/upload-image", {
          method: "POST",
          body: formData,
        });
        if (!res.ok) throw new Error("Upload failed");
        const data = await res.json();
        if (data.key) form.setValue("coverImageKey", data.key);
      } catch (err) {
        console.error("Cover upload failed:", err);
      }
    },
    [form]
  );

  return (
    <FormProvider {...form}>
      <Button variant="ghost" className="max-w-fit mb-4" asChild>
        <Link href="/dashboard/announcements">
          <ArrowLeftIcon className="mr-2" />
          Back to Announcements
        </Link>
      </Button>

      <form onSubmit={handleSubmit} className="space-y-6">
        {errors.length > 0 && (
          <Alert variant="destructive">
            <AlertDescription>
              <ul className="list-disc pl-4">
                {errors.map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        )}
        {successMessage && (
          <Alert>
            <AlertDescription>{successMessage}</AlertDescription>
          </Alert>
        )}

        <div className="grid gap-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              {...form.register("title")}
              className={cn(form.formState.errors.title && "border-destructive")}
            />
            {form.formState.errors.title && (
              <p className="text-sm text-destructive">
                {form.formState.errors.title.message}
              </p>
            )}
          </div>

          <div className="flex gap-2 items-end">
            <div className="space-y-2 flex-1">
              <Label htmlFor="slug">Slug (URL)</Label>
              <Input
                id="slug"
                {...form.register("slug")}
                className={cn(form.formState.errors.slug && "border-destructive")}
              />
              {form.formState.errors.slug && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.slug.message}
                </p>
              )}
            </div>
            <Button type="button" variant="outline" onClick={syncSlugFromTitle}>
              <Link2Icon className="h-4 w-4 mr-1" />
              From title
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select
                value={form.watch("category")}
                onValueChange={(v) => form.setValue("category", v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ANNOUNCEMENT_CATEGORIES_EDIT.map((c) => (
                    <SelectItem key={c.value} value={c.value}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 flex items-end">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.watch("published")}
                  onChange={(e) => form.setValue("published", e.target.checked)}
                  className="rounded border-input"
                />
                <span className="text-sm font-medium">Published</span>
              </label>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Cover image (optional)</Label>
            <input
              ref={coverInputRef}
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              className="hidden"
              onChange={handleCoverChange}
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => coverInputRef.current?.click()}
            >
              {form.watch("coverImageKey") ? "Change cover image" : "Upload cover image"}
            </Button>
          </div>

          <div className="space-y-2">
            <Label>Content</Label>
            <SimpleEditor
              initialContent={form.watch("content") as JSONContent}
              onChange={(json) => form.setValue("content", json)}
            />
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </form>
    </FormProvider>
  );
}
