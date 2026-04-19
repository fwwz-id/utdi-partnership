"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { UserRole } from "@/prisma/generated/enums"

import {
  ASSIGNABLE_USER_ROLES,
  type AssignableUserRole,
} from "../assignable-roles"
import { updateUserRole } from "../action"

type Props = {
  userId: string
  role: UserRole
  disabled?: boolean
  onUpdated: () => void
  onMessage: (msg: { variant: "success" | "destructive"; text: string }) => void
}

export function UserRoleSelect({
  userId,
  role,
  disabled,
  onUpdated,
  onMessage,
}: Props) {
  const t = useTranslations("dashboard.users")
  const tr = useTranslations("dashboard.roles")
  const [pending, setPending] = useState(false)

  const roleLabel = (r: UserRole | AssignableUserRole) => {
    switch (r) {
      case UserRole.Admin:
        return tr("admin")
      case UserRole.Moderator:
        return tr("moderator")
      case UserRole.InternalViewer:
        return tr("internal_viewer")
      case UserRole.Requestor:
        return tr("requestor")
      default:
        return r
    }
  }

  const applyRole = async (next: AssignableUserRole) => {
    setPending(true)
    try {
      const result = await updateUserRole(userId, next)
      if (result.success) {
        onMessage({ variant: "success", text: t("feedback.role_updated") })
        onUpdated()
      } else {
        onMessage({ variant: "destructive", text: result.error })
      }
    } finally {
      setPending(false)
    }
  }

  if (disabled) {
    return (
      <span className="text-muted-foreground text-sm">{t("row.cannot_edit_self")}</span>
    )
  }

  if (role === UserRole.Admin) {
    return (
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
        <span className="text-xs font-medium text-muted-foreground">
          {roleLabel(UserRole.Admin)}
        </span>
        <Select
          disabled={pending}
          onValueChange={(v) => applyRole(v as AssignableUserRole)}
        >
          <SelectTrigger className="h-8 w-full min-w-[200px] sm:w-[220px]">
            <SelectValue placeholder={t("row.demote_placeholder")} />
          </SelectTrigger>
          <SelectContent>
            {ASSIGNABLE_USER_ROLES.map((r) => (
              <SelectItem key={r} value={r}>
                {roleLabel(r)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    )
  }

  return (
    <Select
      disabled={pending}
      value={role}
      onValueChange={(v) => applyRole(v as AssignableUserRole)}
    >
      <SelectTrigger className="h-8 w-full min-w-[200px] sm:w-[220px]">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {ASSIGNABLE_USER_ROLES.map((r) => (
          <SelectItem key={r} value={r}>
            {roleLabel(r)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
