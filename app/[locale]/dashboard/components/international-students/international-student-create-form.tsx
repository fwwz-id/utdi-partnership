"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z4 from "zod/v4";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dropzone,
  DropzoneContent,
  DropzoneEmptyState,
} from "@/components/ui/shadcn-io/dropzone";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { InternationalStudentDocumentType, StudentStatus, VisaStatus } from "@/prisma/generated/enums";
import {
  createInternationalStudentRecord,
  uploadInternationalStudentDocument,
} from "../../@admin/international-students/service";
import { useRouter } from "@/i18n/navigation";

const PROGRAMS = [
  "Computer Science",
  "Information Technology",
  "Business Administration",
  "Engineering",
  "Design",
];

const createInternationalStudentSchema = z4.object({
  name: z4.string().min(2),
  studentId: z4.string().min(2),
  nationality: z4.string().min(2),
  program: z4.string().min(2),
  status: z4.nativeEnum(StudentStatus),
  visaStatus: z4.nativeEnum(VisaStatus),
});

type CreateInternationalStudentFormValues = z4.infer<typeof createInternationalStudentSchema>;

const REQUIRED_DOCUMENT_TYPES: InternationalStudentDocumentType[] = [
  InternationalStudentDocumentType.Passport,
  InternationalStudentDocumentType.NationalId,
  InternationalStudentDocumentType.HealthCertificate,
  InternationalStudentDocumentType.LetterOfAcceptance,
  InternationalStudentDocumentType.HighSchoolDiploma,
  InternationalStudentDocumentType.ComplianceStatement,
  InternationalStudentDocumentType.FundingStatement,
  InternationalStudentDocumentType.RecentPhoto,
  InternationalStudentDocumentType.BankStatement,
];

const FIVE_MB_IN_BYTES = 5 * 1024 * 1024;

export function InternationalStudentCreateForm() {
  const t = useTranslations("dashboard.internationalStudents");
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [documentFiles, setDocumentFiles] = useState<
    Partial<Record<InternationalStudentDocumentType, File>>
  >({});

  const form = useForm<CreateInternationalStudentFormValues>({
    resolver: zodResolver(createInternationalStudentSchema),
    defaultValues: {
      name: "",
      studentId: "",
      nationality: "",
      program: PROGRAMS[0],
      status: StudentStatus.Active,
      visaStatus: VisaStatus.UnderReview,
    },
  });

  const getDocumentTypeLabel = (type: InternationalStudentDocumentType) => {
    switch (type) {
      case InternationalStudentDocumentType.Passport:
        return t("documents.types.Passport");
      case InternationalStudentDocumentType.NationalId:
        return t("documents.types.NationalId");
      case InternationalStudentDocumentType.HealthCertificate:
        return t("documents.types.HealthCertificate");
      case InternationalStudentDocumentType.LetterOfAcceptance:
        return t("documents.types.LetterOfAcceptance");
      case InternationalStudentDocumentType.HighSchoolDiploma:
        return t("documents.types.HighSchoolDiploma");
      case InternationalStudentDocumentType.ComplianceStatement:
        return t("documents.types.ComplianceStatement");
      case InternationalStudentDocumentType.FundingStatement:
        return t("documents.types.FundingStatement");
      case InternationalStudentDocumentType.RecentPhoto:
        return t("documents.types.RecentPhoto");
      case InternationalStudentDocumentType.BankStatement:
        return t("documents.types.BankStatement");
      default:
        return type;
    }
  };

  const onSubmit = form.handleSubmit(async (values) => {
    setError(null);

    const missingTypes = REQUIRED_DOCUMENT_TYPES.filter((type) => !documentFiles[type]);
    if (missingTypes.length > 0) {
      setError(
        `${t("documents.missing_prefix")} ${missingTypes
          .map((type) => getDocumentTypeLabel(type))
          .join(", ")}`,
      );
      return;
    }

    try {
      const student = await createInternationalStudentRecord(values);
      if (!student?.id) {
        setError("Failed to create international student");
        return;
      }

      for (const type of REQUIRED_DOCUMENT_TYPES) {
        const file = documentFiles[type];
        if (!file) {
          throw new Error(`Missing file for ${getDocumentTypeLabel(type)}`);
        }

        await uploadInternationalStudentDocument(student.id, {
          file,
          type,
          description: getDocumentTypeLabel(type),
        });
      }

      router.push(`/dashboard/international-students/${student.id}`);
      router.refresh();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : t("documents.errors.upload_failed"),
      );
    }
  });

  return (
    <form className="space-y-6" onSubmit={onSubmit}>
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">{t("form.name")}</Label>
          <Input id="name" {...form.register("name")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="studentId">{t("form.student_id")}</Label>
          <Input id="studentId" {...form.register("studentId")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="nationality">{t("form.nationality")}</Label>
          <Input id="nationality" {...form.register("nationality")} />
        </div>
        <div className="space-y-2">
          <Label>{t("form.program")}</Label>
          <Controller
            control={form.control}
            name="program"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PROGRAMS.map((program) => (
                    <SelectItem key={program} value={program}>
                      {program}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
        <div className="space-y-2">
          <Label>{t("form.status")}</Label>
          <Controller
            control={form.control}
            name="status"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={StudentStatus.Active}>Active</SelectItem>
                  <SelectItem value={StudentStatus.Inactive}>Inactive</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
        </div>
        <div className="space-y-2">
          <Label>{t("form.visa_status")}</Label>
          <Controller
            control={form.control}
            name="visaStatus"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={VisaStatus.UnderReview}>Under review</SelectItem>
                  <SelectItem value={VisaStatus.Approved}>Approved</SelectItem>
                  <SelectItem value={VisaStatus.Empty}>Empty</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">{t("documents.title")}</h3>
        <p className="text-sm text-muted-foreground">{t("documents.description")}</p>

        <div className="grid gap-4 md:grid-cols-2">
          {REQUIRED_DOCUMENT_TYPES.map((type) => (
            <div className="space-y-2" key={type}>
              <Label>{getDocumentTypeLabel(type)}</Label>
              <Dropzone
                key={documentFiles[type]?.name || type}
                inputId={`create-document-${type}`}
                className="hover:bg-primary/5 text-foreground hover:text-foreground"
                accept={{
                  "application/pdf": [".pdf"],
                  "image/jpeg": [".jpg", ".jpeg"],
                  "image/png": [".png"],
                  "image/webp": [".webp"],
                }}
                maxSize={FIVE_MB_IN_BYTES}
                multiple={false}
                src={documentFiles[type] ? [documentFiles[type]] : undefined}
                onDrop={(files) => {
                  if (!files.length) return;
                  setDocumentFiles((prev) => ({
                    ...prev,
                    [type]: files[0],
                  }));
                }}
              >
                <DropzoneContent />
                <DropzoneEmptyState />
              </Dropzone>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? t("form.saving") : t("form.create")}
        </Button>
      </div>
    </form>
  );
}
