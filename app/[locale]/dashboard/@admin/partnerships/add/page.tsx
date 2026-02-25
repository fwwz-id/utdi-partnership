import { ArrowLeftIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";

import { Button } from "@/components/ui/button";
import { PageDescription } from "../../../components/common/page-description";
import { PartnershipSubmissionForm } from "@/app/[locale]/dashboard/@admin/partnerships/add/components/partnership-submission-form";
import {
  MemoizedPartnershipInfoFields,
  MemoizedDetailedInfoFields,
  MemoizedDocumentUploadFields,
  MemoizedPartnerInfoFields,
} from "@/app/[locale]/dashboard/@admin/partnerships/add/components/form-fields";

import { StepperContent } from "@/components/ui/stepper";
import { PartnershipSubmissionSteps } from "@/app/[locale]/dashboard/@admin/partnerships/add/components/partnership-submission-steps";

export default async function AdminAddPartnershipPage() {
  const t = await getTranslations("dashboard.partnership.add");

  return (
    <>
      <Button variant="ghost" className="max-w-fit" asChild>
        <Link href="/dashboard/partnerships">
          <ArrowLeftIcon className="mr-2" />
          Back to Partnership List
        </Link>
      </Button>
      <PageDescription
        title={t("admin.title")}
        description={t("admin.description")}
      >
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-sm text-blue-700 dark:text-blue-300">
            Create and manage partnership records for global collaborations.
          </p>
        </div>

        <PartnershipSubmissionForm>
          <PartnershipSubmissionSteps>
            <StepperContent value={1}>
              <MemoizedPartnerInfoFields step={1} />
            </StepperContent>
            <StepperContent value={2}>
              <MemoizedPartnershipInfoFields step={2} />
            </StepperContent>
            <StepperContent value={3}>
              <MemoizedDetailedInfoFields step={3} />
            </StepperContent>
            <StepperContent value={4}>
              <MemoizedDocumentUploadFields step={4} />
            </StepperContent>
          </PartnershipSubmissionSteps>
        </PartnershipSubmissionForm>
      </PageDescription>
    </>
  );
}
