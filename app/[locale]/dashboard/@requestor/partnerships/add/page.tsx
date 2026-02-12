import { ArrowLeftIcon } from "lucide-react";

import { Link } from "@/i18n/navigation";

import { Button } from "@/components/ui/button";
import { PageDescription } from "../../../components/common/page-description";
import { PartnershipSubmissionForm } from "./components/partnership-submission-form";
import {
  MemoizedPartnershipInfoFields,
  MemoizedDetailedInfoFields,
  MemoizedDocumentUploadFields,
  MemoizedPartnerInfoFields,
} from "./components/form-fields";

import { StepperContent } from "@/components/ui/stepper";
import { PartnershipSubmissionSteps } from "./components/partnership-submission-steps";

export default async function RequestorAddMoUDashboard() {
  return (
    <>
      <Button variant="ghost" className="max-w-fit" asChild>
        <Link href="/dashboard/partnerships">
          <ArrowLeftIcon className="mr-2" />
          Back to Partnership List
        </Link>
      </Button>
      <PageDescription
        title="Request New Partnership"
        description="Submit a new partnership for review and approval"
      >
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-sm text-blue-700 dark:text-blue-300">
            Your submission will be reviewed by the team. You will be notified
            once it&apos;s approved or if changes are required.
          </p>
        </div>

        <PartnershipSubmissionSteps>
          <PartnershipSubmissionForm>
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
          </PartnershipSubmissionForm>
        </PartnershipSubmissionSteps>
      </PageDescription>
    </>
  );
}
