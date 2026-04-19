import type { UserRole } from "@/prisma/generated/enums";

import {
    BriefcaseBusinessIcon,
    ChartColumnIcon,
    FileTextIcon,
    FingerprintPatternIcon,
    CircleHelpIcon,
    GlobeIcon,
    HandshakeIcon,
    LayoutDashboardIcon,
    MegaphoneIcon,
    UserRoundCogIcon,
    type LucideIcon,
} from "lucide-react";

import { ACCESSIBLE_BY } from "../auth/common";

type DashboardSidebarItem = {
    title: string;
    url: string;
    icon: LucideIcon;
    role: UserRole[];
    isActive?: boolean;
};

export type DashboardSidebarItems = {
    label: string;
    items: Array<DashboardSidebarItem>;
};

export const DASHBOARD_ITEMS: Array<DashboardSidebarItems> = [
    {
        label: "Overview",
        items: [
            {
                title: "Dashboard",
                icon: LayoutDashboardIcon,
                role: ACCESSIBLE_BY.ALL,
                url: "/dashboard",
            },
            {
                title: "Reports",
                icon: ChartColumnIcon,
                role: ACCESSIBLE_BY.INTERNAL,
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
                role: ACCESSIBLE_BY.ALL,
                url: "/dashboard/partners",
            },
            {
                title: "Partnerships",
                icon: FileTextIcon,
                role: ACCESSIBLE_BY.ALL,
                url: "/dashboard/partnerships",
            },
            {
                title: "Activities",
                icon: BriefcaseBusinessIcon,
                role: ACCESSIBLE_BY.INTERNAL,
                url: "/dashboard/activities",
            },
            {
                title: "International Students",
                icon: GlobeIcon,
                role: ACCESSIBLE_BY.INTERNAL,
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
                role: ACCESSIBLE_BY.ADMIN_MODERATOR,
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
                role: ACCESSIBLE_BY.ADMIN_ONLY,
                url: "/dashboard/users",
            },
            {
                title: "Logs",
                icon: FingerprintPatternIcon,
                role: ACCESSIBLE_BY.ADMIN_ONLY,
                url: "/dashboard/logs",
            },
            {
                title: "Help",
                icon: CircleHelpIcon,
                role: ACCESSIBLE_BY.ALL,
                url: "/dashboard/help",
            },
        ],
    },
] as const;

export function filterDashboardItemsByRole(
    items: DashboardSidebarItems[],
    role: UserRole
): DashboardSidebarItems[] {
    return items.reduce<DashboardSidebarItems[]>((acc, section) => {
        const filteredItems = section.items.filter(item => item.role.includes(role));
        return filteredItems.length > 0
            ? [...acc, { ...section, items: filteredItems }]
            : acc;
    }, []);
}
