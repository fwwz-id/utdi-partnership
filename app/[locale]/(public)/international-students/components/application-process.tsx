"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

const TOTAL_STEPS = 5;

export function ApplicationProcess() {
  const t = useTranslations("international_students");

  return (
    <section className="py-16 md:py-24 bg-white">
      <div className="max-w-4xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            {t("application_process.title")}
          </h2>
          <p className="text-lg text-muted-foreground">
            {t("application_process.subtitle")}
          </p>
        </div>

        <div className="relative">
          {/* line */}
          <div className="absolute top-6 bottom-6 left-8 w-0.5 bg-border" />

          {Array.from({ length: TOTAL_STEPS }, (_, i) => {
            const stepNumber = i + 1;

            return (
              <div
                key={stepNumber}
                className="grid grid-cols-[64px_1fr] gap-6 mb-8 relative"
              >
                {/* Timeline */}
                <div className="flex justify-center relative z-10">
                  <div className="w-12 h-12 rounded-full bg-primary text-secondary flex items-center justify-center text-xl font-bold shadow-lg">
                    {stepNumber}
                  </div>
                </div>

                {/* Card */}
                <div className="bg-card border border-border rounded-lg p-6 shadow-sm hover:shadow-xl transition-shadow duration-300 w-full md:max-w-lg">
                  <div className="inline-block bg-secondary/10 text-primary px-3 py-1 rounded-full text-xs font-semibold mb-3 border border-secondary/20">
                    {t("application_process.step_number")} {stepNumber}
                  </div>
                  <h3 className="text-xl font-bold text-primary mb-2">
                    {t(`application_process.steps.${i}.title`)}
                  </h3>
                  <p className="text-sm text-primary/80 leading-relaxed">
                    {t(`application_process.steps.${i}.description`)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
