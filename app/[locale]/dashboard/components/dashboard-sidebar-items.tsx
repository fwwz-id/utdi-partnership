"use client";

import { type LucideIcon } from "lucide-react";

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Link } from "@/i18n/navigation";
import { UserRole } from "@/prisma/generated/enums";

type DashboardSidebarItem = {
  title: string;
  url: string;
  icon: LucideIcon;
  role: UserRole[];
  isActive?: boolean;
};

export type DashboardSidebarItemsProps = {
  label: string;
  items: Array<DashboardSidebarItem>;
};

export default function DashboardSidebarItems({
  label,
  items,
}: DashboardSidebarItemsProps) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.url}>
              <SidebarMenuButton asChild>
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
