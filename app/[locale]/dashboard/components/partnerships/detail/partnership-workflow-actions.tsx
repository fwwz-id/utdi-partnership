"use client"

import { useEffect, useMemo, useState, useTransition } from "react"
import { useTranslations } from "next-intl"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { PartnershipEditRequestStatus, PartnershipStatus, UserRole } from "@/prisma/generated/enums"

import {
  getPartnershipEditRequestDiff,
  reviewPartnershipEditRequest,
  type PartnershipEditRequestDiff,
  updatePartnershipStatus,
} from "../workflow/action"

type Props = {
  slug: string
  status: PartnershipStatus
  editRequestStatus: PartnershipEditRequestStatus
  userRole?: UserRole
}

export function PartnershipWorkflowActions({
  slug,
  status,
  editRequestStatus,
  userRole,
}: Props) {
  const t = useTranslations("dashboard.partnership.detail.workflow")
  const router = useRouter()
  const [nextStatus, setNextStatus] = useState<PartnershipStatus>(status)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reviewNote, setReviewNote] = useState("")
  const [diff, setDiff] = useState<PartnershipEditRequestDiff | null>(null)
  const [isPending, startTransition] = useTransition()

  const isInternal = userRole === UserRole.Admin || userRole === UserRole.Moderator

  const editRequestBadgeClass = useMemo(() => {
    switch (editRequestStatus) {
      case PartnershipEditRequestStatus.Pending:
        return "bg-status-warning text-status-warning-foreground"
      case PartnershipEditRequestStatus.Approved:
        return "bg-status-success text-status-success-foreground"
      case PartnershipEditRequestStatus.Rejected:
        return "bg-status-error text-status-error-foreground"
      default:
        return "bg-muted text-muted-foreground"
    }
  }, [editRequestStatus])

  const getEditRequestLabel = (value: PartnershipEditRequestStatus) => {
    switch (value) {
      case PartnershipEditRequestStatus.Pending:
        return t("edit_request_pending")
      case PartnershipEditRequestStatus.Approved:
        return t("edit_request_approved")
      case PartnershipEditRequestStatus.Rejected:
        return t("edit_request_rejected")
      default:
        return t("edit_request_none")
    }
  }

  useEffect(() => {
    if (!isInternal || editRequestStatus !== PartnershipEditRequestStatus.Pending) {
      return
    }

    startTransition(async () => {
      try {
        const response = await getPartnershipEditRequestDiff(slug)
        setDiff(response)
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : t("edit_request_review_failed"),
        )
      }
    })
  }, [editRequestStatus, isInternal, slug, t])

  const visibleDiff =
    editRequestStatus === PartnershipEditRequestStatus.Pending ? diff : null

  if (!isInternal) {
    return (
      <div className="flex items-center gap-2">
        {editRequestStatus !== PartnershipEditRequestStatus.None && (
          <Badge variant="outline" className={editRequestBadgeClass}>
            {getEditRequestLabel(editRequestStatus)}
          </Badge>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-4 rounded-lg border p-4">
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor="partnership-status" className="text-sm font-medium">
          {t("status_label")}
        </label>
        <select
          id="partnership-status"
          value={nextStatus}
          disabled={isPending}
          onChange={(event) => setNextStatus(event.target.value as PartnershipStatus)}
          className="flex h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
        >
          {Object.values(PartnershipStatus).map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
        <Button
          type="button"
          size="sm"
          disabled={isPending || nextStatus === status}
          onClick={() => {
            setMessage(null)
            setError(null)
            startTransition(async () => {
              try {
                await updatePartnershipStatus(slug, nextStatus)
                setMessage(t("status_updated"))
                router.refresh()
              } catch (submissionError) {
                setError(
                  submissionError instanceof Error
                    ? submissionError.message
                    : t("status_update_failed"),
                )
              }
            })
          }}
        >
          {t("apply_status")}
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline" className={editRequestBadgeClass}>
          {getEditRequestLabel(editRequestStatus)}
        </Badge>

        {editRequestStatus === PartnershipEditRequestStatus.Pending && (
          <div className="w-full space-y-3">
            {visibleDiff && (
              <div className="space-y-2 rounded-md bg-muted/50 p-3">
                <p className="text-sm font-medium">Requested changes</p>
                {visibleDiff.fieldDiffs.length > 0 ? (
                  <div className="space-y-2 text-sm">
                    {visibleDiff.fieldDiffs.map((field) => (
                      <div key={field.field} className="grid grid-cols-1 gap-1 md:grid-cols-3">
                        <span className="font-medium">{field.field}</span>
                        <span className="text-muted-foreground">{field.current}</span>
                        <span>{field.requested}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No scalar field changes detected.
                  </p>
                )}

                <div className="space-y-1 pt-2 text-sm">
                  <p className="font-medium">Documents</p>
                  <p className="text-muted-foreground">
                    Current: {visibleDiff.currentDocuments.length} • Requested: {visibleDiff.requestedDocuments.length}
                  </p>
                  {visibleDiff.requestedDocuments.length > 0 && (
                    <ul className="list-disc pl-5 text-muted-foreground">
                      {visibleDiff.requestedDocuments.map((document, index) => (
                        <li key={`${document.filename}-${index}`}>
                          {document.type} • {document.filename} ({document.source})
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            <Textarea
              value={reviewNote}
              onChange={(event) => setReviewNote(event.target.value)}
              placeholder="Optional reviewer note"
              disabled={isPending}
            />

            <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              disabled={isPending}
              onClick={() => {
                setMessage(null)
                setError(null)
                startTransition(async () => {
                  try {
                    await reviewPartnershipEditRequest({
                      slug,
                      decision: "approve",
                      reviewNote,
                    })
                    setMessage(t("edit_request_approved"))
                    setReviewNote("")
                    router.refresh()
                  } catch (submissionError) {
                    setError(
                      submissionError instanceof Error
                        ? submissionError.message
                        : t("edit_request_review_failed"),
                    )
                  }
                })
              }}
            >
              {t("approve_request")}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isPending}
              onClick={() => {
                setMessage(null)
                setError(null)
                startTransition(async () => {
                  try {
                    await reviewPartnershipEditRequest({
                      slug,
                      decision: "reject",
                      reviewNote,
                    })
                    setMessage(t("edit_request_rejected"))
                    setReviewNote("")
                    router.refresh()
                  } catch (submissionError) {
                    setError(
                      submissionError instanceof Error
                        ? submissionError.message
                        : t("edit_request_review_failed"),
                    )
                  }
                })
              }}
            >
              {t("reject_request")}
            </Button>
            </div>
          </div>
        )}
      </div>

      {message && <p className="text-sm text-muted-foreground">{message}</p>}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  )
}
