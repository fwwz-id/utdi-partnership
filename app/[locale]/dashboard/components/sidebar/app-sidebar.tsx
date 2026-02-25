import { GraduationCapIcon } from "lucide-react";

import React from "react";

import { NavUser } from "@/app/[locale]/dashboard/components/sidebar/nav-user";
import { VersionDisplay } from "@/app/[locale]/dashboard/components/sidebar/version-display";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Session } from "@/lib/auth/server";
import { Link } from "@/i18n/navigation";
import DashboardSidebarContent from "./dashboard-sidebar-content";

type AppSidebarProps = {
  session: Session;
} & React.ComponentProps<typeof Sidebar>;

export function AppSidebar({ session, ...props }: AppSidebarProps) {
  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              className="bg-sidebar-accent text-sidebar-accent-foreground"
              size="lg"
              asChild
            >
              <Link href="/dashboard">
                <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
                  <GraduationCapIcon className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">UTDI</span>
                  <span className="truncate text-xs">Dashboard</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <DashboardSidebarContent />
      </SidebarContent>
      <SidebarFooter>
        <VersionDisplay />
        <NavUser user={session.user} />
      </SidebarFooter>
    </Sidebar>
  );
}
