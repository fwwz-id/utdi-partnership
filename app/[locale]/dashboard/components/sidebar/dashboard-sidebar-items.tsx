"use client";

import type { DashboardSidebarItems as DashboardSidebarItemsProps } from "@/lib/data/sidebar-items";

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Link, usePathname } from "@/i18n/navigation";
import { Skeleton } from "@/components/ui/skeleton";

export function DashboardSidebarItemsRender({
  label,
  items,
}: DashboardSidebarItemsProps) {
  const pathname = usePathname();

  return (
    <SidebarGroup>
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.url}>
              <SidebarMenuButton
                variant={pathname === item.url ? "active" : "default"}
                asChild
              >
                <Link href={item.url}>
                  <item.icon />
                  <p>{item.title}</p>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

export function DashboardSidebarItemsRenderSkeleton({
  items,
}: DashboardSidebarItemsProps) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel className="px-0">
        <Skeleton className="w-20 py-2" />
      </SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.url}>
              <Skeleton className="py-4" />
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
