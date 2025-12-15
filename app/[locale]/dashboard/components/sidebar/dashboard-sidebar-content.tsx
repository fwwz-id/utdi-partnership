"use client";

import {
  DASHBOARD_ITEMS,
  filterDashboardItemsByRole,
} from "@/lib/data/sidebar-items";

import {
  DashboardSidebarItemsRender,
  DashboardSidebarItemsRenderSkeleton,
} from "./dashboard-sidebar-items";

import { useSession } from "@/lib/auth/client";

export default function DashboardSidebarContent() {
  const session = useSession();

  if (session.isPending) {
    return DASHBOARD_ITEMS.map((item) => (
      <DashboardSidebarItemsRenderSkeleton key={item.label} {...item} />
    ));
  }

  if (session.data) {
    const filteredItems = filterDashboardItemsByRole(
      DASHBOARD_ITEMS,
      session.data.user.role
    );

    return filteredItems.map((item) => (
      <DashboardSidebarItemsRender key={item.label} {...item} />
    ));
  }

  return <p>Can&apos;t get session</p>;
}
