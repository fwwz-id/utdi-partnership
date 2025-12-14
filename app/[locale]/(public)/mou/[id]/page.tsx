"use client";

import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { mousData } from "@/lib/data/mous-mock";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MouDetailHeader } from "./components/mou-detail-header";
import { MouDocumentInfo } from "./components/mou-document-info";
import { MouSignatories } from "./components/mou-signatories";
import { MouActivities } from "./components/mou-activities";
import { MouDocumentsSidebar } from "./components/mou-documents-sidebar";
import { MouQuickInfo } from "./components/mou-quick-info";

export default function MouDetailPage() {
  const params = useParams();
  const t = useTranslations("mou_detail");
  const id = params.id as string;
  
  const mou = mousData.find((m) => m.id === id);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active":
        return "bg-status-success text-status-success-foreground hover:bg-status-success";
      case "Will Expire":
        return "bg-status-warning text-status-warning-foreground hover:bg-status-warning";
      case "Expired":
        return "bg-status-error text-status-error-foreground hover:bg-status-error";
      case "Draft":
        return "bg-status-neutral text-status-neutral-foreground hover:bg-status-neutral";
      default:
        return "bg-status-neutral text-status-neutral-foreground hover:bg-status-neutral";
    }
  };

  const getActivityStatusColor = (status: string) => {
    switch (status) {
      case "Completed":
        return "bg-status-success text-status-success-foreground hover:bg-status-success";
      case "Ongoing":
        return "bg-status-info text-status-info-foreground hover:bg-status-info";
      case "Planned":
        return "bg-secondary text-secondary-foreground hover:bg-secondary";
      case "Cancelled":
        return "bg-status-error text-status-error-foreground hover:bg-status-error";
      default:
        return "bg-status-neutral text-status-neutral-foreground hover:bg-status-neutral";
    }
  };

  if (!mou) {
    return (
      <div className="container py-16 px-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">{t("not_found")}</h1>
          <Link href="/mou">
            <Button variant="default">
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t("back_to_list")}
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <MouDetailHeader mou={mou} getStatusColor={getStatusColor} />

      <div className="container px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Information */}
          <div className="lg:col-span-2 space-y-6">
            <MouDocumentInfo mou={mou} />
            <MouSignatories signatories={mou.signatories || []} />
            <MouActivities 
              activities={mou.activities || []} 
              getActivityStatusColor={getActivityStatusColor}
            />
          </div>

          {/* Documents */}
          <div className="space-y-6">
            <MouDocumentsSidebar documents={mou.documents || []} />
            <MouQuickInfo mou={mou} getStatusColor={getStatusColor} />
          </div>
        </div>
      </div>
    </div>
  );
}
