"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { CheckCircle2Icon, Clock, ArrowRight } from "lucide-react";

export function AdmissionRequirements() {
  const t = useTranslations("international_students");

  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Requirements */}
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4">
              {t("admission_requirements.title")}
            </h2>
            <p className="text-primary/80 mb-8">
              {t("admission_requirements.subtitle")}
            </p>

            <div className="space-y-3">
              {[0, 1, 2, 3, 4, 5, 6, 7].map((index) => (
                <div key={index} className="flex items-start gap-3">
                  <CheckCircle2Icon className="h-5 w-5 text-status-success-foreground shrink-0 mt-0.5" />
                  <span className="text-primary">{t(`admission_requirements.items.${index}`)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Deadlines & CTA */}
          <div className="space-y-6">
            <div className="bg-card border rounded-xl p-6">
              <div className="flex items-start gap-3 mb-6">
                <div className="p-3 bg-secondary/20 rounded-xl shrink-0">
                  <Clock className="h-6 w-6 text-secondary" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-primary mb-1">
                    {t("admission_requirements.deadlines.title")}
                  </h3>
                  <p className="text-sm text-primary/80">
                    {t("admission_requirements.deadlines.subtitle")}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-muted/50 rounded-lg p-4">
                  <h4 className="font-medium text-primary mb-1">
                    {t("admission_requirements.deadlines.fall.title")}
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    {t("admission_requirements.deadlines.fall.date")}
                  </p>
                </div>
                <div className="bg-muted/50 rounded-lg p-4">
                  <h4 className="font-medium text-primary mb-1">
                    {t("admission_requirements.deadlines.spring.title")}
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    {t("admission_requirements.deadlines.spring.date")}
                  </p>
                </div>
                <div className="bg-secondary/10 border border-secondary/20 rounded-lg p-4">
                  <h3 className="font-medium text-primary mb-1">
                    {t("admission_requirements.exchange.title")}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {t("admission_requirements.exchange.subtitle")}
                  </p>
                </div>
              </div>

            {/* Start Application */}
            <Button className="w-full bg-secondary hover:bg-secondary/90 mt-6 text-secondary-foreground" size="lg" asChild>
              <Link href="/login">
                {t("admission_requirements.start_application")}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            </div>


          </div>
        </div>
      </div>
    </section>
  );
}
