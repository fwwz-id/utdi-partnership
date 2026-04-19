"use client"

import { StepperContent } from "@/components/ui/stepper"

import { submitPartnershipEditRequest } from "../../add/action"
import { PartnershipSubmissionForm } from "../../add/components/partnership-submission-form"
import { PartnershipSubmissionSteps } from "../../add/components/partnership-submission-steps"
import {
  MemoizedDetailedInfoFields,
  MemoizedDocumentUploadFields,
  MemoizedPartnerInfoFields,
  MemoizedPartnershipInfoFields,
} from "../../add/components/form-fields"
import type { PartnershipSubmissionFormSchema } from "../../add/hooks/usePartnershipForm"

type EditRequestFormInitialValues = {
  slug: string
  institution: string
  address: string
  country: string
  category: PartnershipSubmissionFormSchema["category"]
  partnerCPName: string
  partnerCPContact: string
  partnerCPPosition: string
  partnerWebsite: string
  title: string
  description: string
  activityName: string
  activityLocation: string
  activityFormat: string
  activityCategory: PartnershipSubmissionFormSchema["activityCategory"]
  activityOutput: string
  faculty: string
  proposedAtIso: string
  endedAtIso: string
  campusRepresentativeName: string
  partnerRepresentativeName: string
  partnerRepresentativePosition: string
  documents: Array<{
    type: PartnershipSubmissionFormSchema["documents"][number]["type"]
    officialNumber: string
    existingDocumentId: string
    existingFilename: string
  }>
}

type Props = {
  slug: string
  initialValues: EditRequestFormInitialValues
}

export function EditRequestFormClient({ slug, initialValues }: Props) {
  return (
    <PartnershipSubmissionSteps>
      <PartnershipSubmissionForm
        options={{
          initialValues: {
            slug: initialValues.slug,
            institution: initialValues.institution,
            address: initialValues.address,
            country: initialValues.country,
            category: initialValues.category,
            partnerCPName: initialValues.partnerCPName,
            partnerCPContact: initialValues.partnerCPContact,
            partnerCPPosition: initialValues.partnerCPPosition,
            partnerWebsite: initialValues.partnerWebsite,
            title: initialValues.title,
            description: initialValues.description,
            activityName: initialValues.activityName,
            activityLocation: initialValues.activityLocation,
            activityFormat: initialValues.activityFormat,
            activityCategory: initialValues.activityCategory,
            activityOutput: initialValues.activityOutput,
            faculty: initialValues.faculty,
            proposedAt: new Date(initialValues.proposedAtIso),
            endedAt: new Date(initialValues.endedAtIso),
            campusRepresentativeName: initialValues.campusRepresentativeName,
            partnerRepresentativeName: initialValues.partnerRepresentativeName,
            partnerRepresentativePosition:
              initialValues.partnerRepresentativePosition,
            documents: initialValues.documents.map((document) => ({
              type: document.type,
              officialNumber: document.officialNumber,
              existingDocumentId: document.existingDocumentId,
              existingFilename: document.existingFilename,
              file: undefined,
              driveFileUrl: "",
            })),
          },
          onSubmitAction: (data) => submitPartnershipEditRequest(slug, data),
          successMessage:
            "Edit request submitted successfully. Waiting for admin/moderator review.",
          redirectTo: `/dashboard/partnerships/${slug}`,
        }}
      >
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
  )
}
