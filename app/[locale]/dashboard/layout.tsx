import { redirect } from "next/navigation";

import { AppSidebar } from "@/app/[locale]/dashboard/components/sidebar/app-sidebar";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

import { getSessionServer } from "@/lib/auth/server";
import DashboardBreadcrumb from "./components/sidebar/dashboard-breadcrumb";
import { renderSlotByRole } from "./util";
import { LoginActivityTracker } from "./components/login-activity-tracker";

export type DashboardLayoutSlots = {
  admin: React.ReactNode;
  requestor: React.ReactNode;
};

export default async function DashboardLayout(slots: DashboardLayoutSlots) {
  const session = await getSessionServer();

  if (!session) redirect("/login");

  const role = session.user.role;

  return (
    <SidebarProvider>
      <LoginActivityTracker userId={session.user.id} />
      <AppSidebar session={session} />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-[orientation=vertical]:h-4"
            />
            <DashboardBreadcrumb />
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 md:p-8 pt-0">
          {renderSlotByRole(slots, role)}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
