"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z4 from "zod/v4";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  InternationalStudentDocumentType,
  StudentStatus,
  VisaStatus,
} from "@/prisma/generated/enums";
import {
  getInternationalStudentDocumentDownloadUrl,
  updateInternationalStudentRecord,
} from "../../@admin/international-students/service";
import { useRouter } from "@/i18n/navigation";

const statusSchema = z4.object({
  status: z4.nativeEnum(StudentStatus),
  visaStatus: z4.nativeEnum(VisaStatus),
});

type Student = {
  id: string;
  name: string;
  studentId: string;
  nationality: string;
  program: string;
  status: StudentStatus;
  visaStatus: VisaStatus;
  documents: {
    id: string;
    type: InternationalStudentDocumentType;
    filename: string;
    size: number;
    mimeType: string;
    description: string | null;
    createdAt: Date;
    isConfidential: boolean;
  }[];
};

type Props = {
  student: Student;
  canEdit: boolean;
};

export function InternationalStudentDetail({ student, canEdit }: Props) {
  const t = useTranslations("dashboard.internationalStudents");
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [documentError, setDocumentError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const requiredDocumentTypes: InternationalStudentDocumentType[] = [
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

  const form = useForm<z4.infer<typeof statusSchema>>({
    resolver: zodResolver(statusSchema),
    defaultValues: {
      status: student.status,
      visaStatus: student.visaStatus,
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setError(null);
    setSuccess(null);
    await updateInternationalStudentRecord(student.id, values);
    setSuccess(t("detail.saved"));
    router.refresh();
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

  const handleDownload = async (documentId: string) => {
    setDownloadingId(documentId);
    setDocumentError(null);

    try {
      const url = await getInternationalStudentDocumentDownloadUrl(student.id, documentId);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (downloadErr) {
      setDocumentError(
        downloadErr instanceof Error
          ? downloadErr.message
          : t("documents.errors.download_failed"),
      );
    } finally {
      setDownloadingId(null);
    }
  };

  const uploadedDocumentTypes = new Set(student.documents.map((doc) => doc.type));
  const remainingRequiredDocumentTypes = requiredDocumentTypes.filter(
    (type) => !uploadedDocumentTypes.has(type),
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{t("detail.page_title")}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div>
            <p className="text-sm text-muted-foreground">{t("form.name")}</p>
            <p className="font-medium">{student.name}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t("form.student_id")}</p>
            <p className="font-medium">{student.studentId}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t("form.nationality")}</p>
            <p className="font-medium">{student.nationality}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t("form.program")}</p>
            <p className="font-medium">{student.program}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t("form.status")}</p>
            <p className="font-medium">{student.status}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t("form.visa_status")}</p>
            <p className="font-medium">{student.visaStatus}</p>
          </div>
        </CardContent>
      </Card>

      {canEdit ? (
        <form className="space-y-4" onSubmit={onSubmit}>
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {success && (
            <Alert>
              <AlertDescription>{success}</AlertDescription>
            </Alert>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>{t("form.status")}</Label>
              <Controller
                control={form.control}
                name="status"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger data-testid="student-status-select">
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
                    <SelectTrigger data-testid="student-visa-status-select">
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

          <div className="flex justify-end">
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? t("form.saving") : t("detail.save")}
            </Button>
          </div>
        </form>
      ) : (
        <Alert>
          <AlertDescription>{t("detail.read_only")}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t("documents.title")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">{t("documents.description")}</p>

          {documentError && (
            <Alert variant="destructive">
              <AlertDescription>{documentError}</AlertDescription>
            </Alert>
          )}

          {student.documents.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("documents.empty")}</p>
          ) : (
            <div className="space-y-3">
              {student.documents.map((document) => (
                <div
                  key={document.id}
                  className="flex flex-col gap-2 rounded-md border p-3 md:flex-row md:items-center md:justify-between"
                >
                  <div className="space-y-1">
                    <p className="font-medium">{document.filename}</p>
                    <p className="text-xs text-muted-foreground">
                      {getDocumentTypeLabel(document.type)} • {document.mimeType} • {" "}
                      {(document.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                    {document.description && (
                      <p className="text-sm text-muted-foreground">{document.description}</p>
                    )}
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => handleDownload(document.id)}
                    disabled={downloadingId === document.id}
                    data-testid={`student-document-download-${document.id}`}
                  >
                    {downloadingId === document.id
                      ? t("documents.downloading")
                      : t("documents.download")}
                  </Button>
                </div>
              ))}
            </div>
          )}

          {remainingRequiredDocumentTypes.length > 0 ? (
            <Alert>
              <AlertDescription>
                {t("documents.missing_prefix")} {" "}
                {remainingRequiredDocumentTypes
                  .map((type) => getDocumentTypeLabel(type))
                  .join(", ")}
              </AlertDescription>
            </Alert>
          ) : (
            <Alert>
              <AlertDescription>{t("documents.complete")}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
