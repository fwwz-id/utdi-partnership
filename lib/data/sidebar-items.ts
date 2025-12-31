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
    type LucideIcon,
} from "lucide-react";

import { UserRole } from "@/prisma/generated/enums";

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
                role: [
                    UserRole.Admin,
                    UserRole.Moderator,
                    UserRole.InternalViewer,
                    UserRole.Requestor,
                ],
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
                title: "Partnerships",
                icon: FileTextIcon,
                role: [
                    UserRole.Admin,
                    UserRole.Moderator,
                    UserRole.InternalViewer,
                    UserRole.Requestor,
                ],
                url: "/dashboard/partnership",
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
                role: [
                    UserRole.Admin,
                    UserRole.Moderator,
                    UserRole.InternalViewer,
                    UserRole.Requestor,
                ],
                url: "/dashboard/logs",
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
