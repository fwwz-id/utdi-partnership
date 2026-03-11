import { describe, expect, it, mock } from "bun:test"
import React from "react"
import { render, screen } from "@testing-library/react"

import type { Session } from "@/lib/auth/server"
import { NavUser } from "./nav-user"

// Minimal mocks for hooks used inside NavUser
mock.module("@/i18n/navigation", () => ({
  useRouter: () => ({ push: () => {} }),
  usePathname: () => "/dashboard",
}))

mock.module("next-intl", () => ({
  useLocale: () => "en",
  useTranslations: () => (key: string) => {
    const map: Record<string, string> = {
      admin: "Admin",
      moderator: "Moderator",
      internal_viewer: "Internal Viewer",
    }
    return map[key] ?? key
  },
}))

mock.module("@/components/ui/sidebar", () => ({
  SidebarMenu: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="sidebar-menu">{children}</div>
  ),
  SidebarMenuItem: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="sidebar-menu-item">{children}</div>
  ),
  SidebarMenuButton: ({ children }: { children: React.ReactNode }) => (
    <button data-testid="sidebar-menu-button">{children}</button>
  ),
  useSidebar: () => ({ isMobile: false }),
}))

mock.module("@/components/ui/dropdown-menu", () => {
  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  )
  return {
    DropdownMenu: Wrapper,
    DropdownMenuTrigger: Wrapper,
    DropdownMenuContent: Wrapper,
    DropdownMenuGroup: Wrapper,
    DropdownMenuItem: Wrapper,
    DropdownMenuLabel: Wrapper,
    DropdownMenuSeparator: Wrapper,
  }
})

mock.module("@/components/ui/avatar", () => ({
  Avatar: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="avatar">{children}</div>
  ),
  AvatarImage: () => null,
  AvatarFallback: ({ children }: { children: React.ReactNode }) => (
    <span>{children}</span>
  ),
}))

mock.module("@/lib/auth/client", () => ({
  signOut: () => {},
}))

describe("NavUser role badge", () => {
  const baseUser: Session["user"] = {
    id: "user-1",
    createdAt: new Date(),
    updatedAt: new Date(),
    email: "admin@utdi.ac.id",
    emailVerified: true,
    name: "Admin User",
    image: null,
    role: "Admin",
  }

  it("shows localized role inside dropdown content", () => {
    render(<NavUser user={baseUser} />)

    // Dropdown label block should contain the localized role text
    expect(screen.getByText("Admin")).toBeDefined()
  })
})

