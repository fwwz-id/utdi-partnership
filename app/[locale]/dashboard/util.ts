import type { DashboardLayoutSlots } from "./layout";

import { UserRole } from "@/prisma/generated/enums";

export function renderSlotByRole(slots: DashboardLayoutSlots, role: UserRole) {
    switch (role) {
        case UserRole.Admin:
            return slots.admin;
        case UserRole.Requestor:
            return slots.requestor;
        default:
            return slots.requestor;
    }
}