import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ArrowLeftIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { getSessionServer } from "@/lib/auth/server";
import { UserRole } from "@/prisma/generated/enums";

import { getInternationalStudentById } from "../action";
import { InternationalStudentDetail } from "../../../components/international-students/international-student-detail";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function InternationalStudentDetailPage({ params }: PageProps) {
  const { id } = await params;
  const [t, session, student] = await Promise.all([
    getTranslations("dashboard.internationalStudents"),
    getSessionServer(),
    getInternationalStudentById(id),
  ]);

  if (!student) {
    notFound();
  }

  const canEdit =
    session?.user.role === UserRole.Admin ||
    session?.user.role === UserRole.Moderator;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Button variant="ghost" asChild className="px-0">
          <Link href="/dashboard/international-students">
            <ArrowLeftIcon className="mr-2 h-4 w-4" />
            {t("actions.back")}
          </Link>
        </Button>
        <h1 className="text-3xl font-bold">{t("detail.page_title")}</h1>
        <p className="text-muted-foreground">{t("detail.page_description")}</p>
      </div>

      <InternationalStudentDetail student={student} canEdit={canEdit} />
    </div>
  );
}
