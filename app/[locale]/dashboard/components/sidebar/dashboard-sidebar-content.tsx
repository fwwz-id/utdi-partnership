"use client";

import {
  BriefcaseBusinessIcon,
  ChartColumnIcon,
  FileTextIcon,
  FingerprintPatternIcon,
  GlobeIcon,
  HandshakeIcon,
  LayoutDashboardIcon,
  MegaphoneIcon,
  UserRoundCogIcon,
} from "lucide-react";

import DashboardSidebarItems, {
  DashboardSidebarItemsProps,
} from "./dashboard-sidebar-items";
import { UserRole } from "@/prisma/generated/enums";

const DASHBOARD_ITEMS: Array<DashboardSidebarItemsProps> = [
  {
    label: "Overview",
    items: [
      {
        title: "Dashboard",
        icon: LayoutDashboardIcon,
        role: [UserRole.Admin, UserRole.Moderator, UserRole.InternalViewer],
        url: "/dashboard",
      },
      {
        title: "Reports",
        icon: ChartColumnIcon,
        role: [UserRole.Admin, UserRole.Moderator, UserRole.InternalViewer],
        url: "/dashboard/reports",
      },
    ],
  },
  {
    label: "Management",
    items: [
      {
        title: "Partners",
        icon: HandshakeIcon,
        role: [UserRole.Admin, UserRole.Moderator, UserRole.InternalViewer],
        url: "/dashboard/partners",
      },
      {
        title: "MoU",
        icon: FileTextIcon,
        role: [UserRole.Admin, UserRole.Moderator, UserRole.InternalViewer],
        url: "/dashboard/mou",
      },
      {
        title: "Activities",
        icon: BriefcaseBusinessIcon,
        role: [UserRole.Admin, UserRole.Moderator, UserRole.InternalViewer],
        url: "/dashboard/activities",
      },
      {
        title: "International Students",
        icon: GlobeIcon,
        role: [UserRole.Admin, UserRole.Moderator, UserRole.InternalViewer],
        url: "/dashboard/international-students",
      },
    ],
  },
  {
    label: "Content",
    items: [
      {
        title: "Announcements",
        icon: MegaphoneIcon,
        role: [UserRole.Admin, UserRole.Moderator, UserRole.InternalViewer],
        url: "/dashboard/announcements",
      },
    ],
  },
  {
    label: "System",
    items: [
      {
        title: "Users",
        icon: UserRoundCogIcon,
        role: [UserRole.Admin, UserRole.Moderator],
        url: "/dashboard/users",
      },
      {
        title: "Logs",
        icon: FingerprintPatternIcon,
        role: [UserRole.Admin, UserRole.Moderator],
        url: "/dashboard/logs",
      },
    ],
  },
];

export default function DashboardSidebarContent() {
  return DASHBOARD_ITEMS.map((item) => (
    <DashboardSidebarItems key={item.label} {...item} />
  ));
}
