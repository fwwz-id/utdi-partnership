"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import z4 from "zod/v4"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useRouter } from "@/i18n/navigation"

import { updatePartnershipDetails } from "./action"

const FACULTIES = [
  "FTI (Faculty of Information Technology)",
  "FMB (Faculty of Management and Business)",
]

const partnershipEditSchema = z4.object({
  activityName: z4.string().min(3),
  activityLocation: z4.string().optional().or(z4.literal("")),
  activityFormat: z4.string().optional().or(z4.literal("")),
  activityOutput: z4.string().optional().or(z4.literal("")),
  faculty: z4.string().min(2),
  campusRepresentativeName: z4.string().min(3),
  partnerRepresentativeName: z4.string().min(3),
  partnerRepresentativePosition: z4.string().min(3),
})

type PartnershipEditFormValues = z4.infer<typeof partnershipEditSchema>

export type PartnershipEditFormProps = {
  partnership: {
    slug: string
    activityName: string
    activityLocation: string | null
    activityFormat: string | null
    activityOutput: string | null
    faculty: string
    campusRepresentativeName: string
    partnerRepresentativeName: string
    partnerRepresentativePosition: string
  }
  mode?: "direct" | "request"
}

export function PartnershipEditForm({
  partnership,
  mode = "direct",
}: PartnershipEditFormProps) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<PartnershipEditFormValues>({
    resolver: zodResolver(partnershipEditSchema),
    defaultValues: {
      activityName: partnership.activityName,
      activityLocation: partnership.activityLocation ?? "",
      activityFormat: partnership.activityFormat ?? "",
      activityOutput: partnership.activityOutput ?? "",
      faculty: partnership.faculty,
      campusRepresentativeName: partnership.campusRepresentativeName,
      partnerRepresentativeName: partnership.partnerRepresentativeName,
      partnerRepresentativePosition: partnership.partnerRepresentativePosition,
    },
  })

  const onSubmit = form.handleSubmit(async (values) => {
    setError(null)
    setSuccess(null)
    setIsSubmitting(true)

    try {
      const result = await updatePartnershipDetails(partnership.slug, values)
      if (result.mode === "requested") {
        setSuccess("Edit request submitted for admin/moderator review.")
      }
      router.push(`/dashboard/partnerships/${partnership.slug}`)
      router.refresh()
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Failed to update partnership",
      )
    } finally {
      setIsSubmitting(false)
    }
  })

  return (
    <form className="space-y-6" onSubmit={onSubmit}>
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert>
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="activityName">Activity name</Label>
          <Input id="activityName" {...form.register("activityName")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="activityLocation">Activity location</Label>
          <Input id="activityLocation" {...form.register("activityLocation")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="activityFormat">Activity format</Label>
          <Input id="activityFormat" {...form.register("activityFormat")} />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="activityOutput">Activity output</Label>
          <Textarea id="activityOutput" {...form.register("activityOutput")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="faculty">Faculty</Label>
          <select
            id="faculty"
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            {...form.register("faculty")}
          >
            {FACULTIES.map((faculty) => (
              <option key={faculty} value={faculty}>
                {faculty}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="campusRepresentativeName">Campus representative</Label>
          <Input
            id="campusRepresentativeName"
            {...form.register("campusRepresentativeName")}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="partnerRepresentativeName">Partner representative</Label>
          <Input
            id="partnerRepresentativeName"
            {...form.register("partnerRepresentativeName")}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="partnerRepresentativePosition">Partner representative position</Label>
          <Input
            id="partnerRepresentativePosition"
            {...form.register("partnerRepresentativePosition")}
          />
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push(`/dashboard/partnerships/${partnership.slug}`)}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? mode === "request"
              ? "Submitting request…"
              : "Saving…"
            : mode === "request"
              ? "Submit edit request"
              : "Save changes"}
        </Button>
      </div>
    </form>
  )
}
