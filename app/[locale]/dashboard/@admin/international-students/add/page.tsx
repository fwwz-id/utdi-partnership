import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { ArrowLeftIcon } from "lucide-react";

import { InternationalStudentCreateForm } from "../../../components/international-students/international-student-create-form";

export default async function AddInternationalStudentPage() {
  const t = await getTranslations("dashboard.internationalStudents");

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Button variant="ghost" asChild className="px-0">
          <Link href="/dashboard/international-students">
            <ArrowLeftIcon className="mr-2 h-4 w-4" />
            {t("actions.back")}
          </Link>
        </Button>
        <h1 className="text-3xl font-bold">{t("add.title")}</h1>
        <p className="text-muted-foreground">{t("add.description")}</p>
      </div>

      <InternationalStudentCreateForm />
    </div>
  );
}
