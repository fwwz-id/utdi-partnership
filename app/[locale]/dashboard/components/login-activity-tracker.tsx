"use client"

import { useEffect } from "react"

type Props = {
  userId: string
}

const LOGIN_LOG_COOLDOWN_MS = 30 * 60 * 1000

export function LoginActivityTracker({ userId }: Props) {
  useEffect(() => {
    const key = `utdi:last-login-log:${userId}`

    const raw = window.localStorage.getItem(key)
    if (raw) {
      const lastLoggedAt = Number(raw)
      if (
        Number.isFinite(lastLoggedAt) &&
        Date.now() - lastLoggedAt < LOGIN_LOG_COOLDOWN_MS
      ) {
        return
      }
    }

    window.localStorage.setItem(key, String(Date.now()))

    void fetch("/api/activity/login", {
      method: "POST",
    })
  }, [userId])

  return null
}
