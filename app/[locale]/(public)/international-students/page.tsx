"use client";

import { ApplicationProcess } from "./components/application-process";
import { AdmissionRequirements } from "./components/admission-requirements";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Globe, Upload, Mail } from "lucide-react";
import { GraduationCapIcon } from "lucide-react";

import { FileTextIcon, HomeIcon, BookOpenIcon, HeartIcon } from "lucide-react";

export default function InternationalStudentsPage() {
  const t = useTranslations("international_students");
  const stats = [
    {
      label: t("stats.international_students"),
      value: "312",
    },
    {
      label: t("stats.countries_represented"),
      value: "24",
    },
    {
      label: t("stats.exchange_programs"),
      value: "15+",
    },
    {
      label: t("stats.visa_approval_rate"),
      value: "95%",
    },
  ];

  const services = [
    {
      icon: FileTextIcon,
      title: t("services.items.0.title"),
      description: t("services.items.0.description"),
    },
    {
      icon: HomeIcon,
      title: t("services.items.1.title"),
      description: t("services.items.1.description"),
    },
    {
      icon: BookOpenIcon,
      title: t("services.items.2.title"),
      description: t("services.items.2.description"),
    },
    {
      icon: HeartIcon,
      title: t("services.items.3.title"),
      description: t("services.items.3.description"),
    },
  ];

  return (
    <>
      {/* Hero Section */}
      <section className="bg-linear-135 from-gradient-hero-start to-gradient-hero-stop py-20 relative overflow-hidden">
        <div className="relative max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-foreground/10 border border-primary-foreground/20 text-primary-foreground text-sm mb-6">
              <Globe className="h-4 w-4" />
              <span>{t("badge")}</span>
            </div>

            <h1 className="text-4xl md:text-5xl font-bold text-primary-foreground mb-6">
              {t("hero.title.part1")}{" "}
              <span className="text-secondary">{t("hero.title.utdi")}</span>
              {t("hero.title.part2")}
            </h1>

            <p className="text-lg text-primary-foreground/80 mb-8">
              {t("hero.subtitle")}
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                variant="secondary"
                size="2xl"
                className="bg-secondary px-15 text-secondary-foreground hover:text-secondary-foreground hover:shadow-xl transition-all"
                asChild
              >
                <Link href="/login">
                  <Upload className="mr-2 h-5 w-5" />
                  {t("hero.apply_now")}
                </Link>
              </Button>

              <Button
                variant="outline"
                size="2xl"
                className="px-15 bg-transparent border-2 border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/10"
                asChild
              >
                <Link href="/international-students/contact">
                  <Mail className="mr-2 h-5 w-5" />
                  {t("hero.contact_us")}
                </Link>
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12 max-w-3xl mx-auto">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="bg-primary-foreground/10 backdrop-blur rounded-lg p-6 text-center"
              >
                <p className="text-3xl md:text-3xl font-bold text-secondary ">
                  {stat.value}
                </p>
                <p className="text-sm text-primary-foreground/70">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-16 md:py-24 bg-background">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              {t("services.title")}
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {t("services.subtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((service, index) => (
              <div
                key={index}
                className="bg-card rounded-xl border border-border shadow-lg p-6 text-center hover:shadow-xl transition-all duration-300  hover:-translate-y-1"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl mb-4">
                  <service.icon className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-primary font-bold mb-2">{service.title}</h3>
                <p className="text-sm text-primary/80 leading-relaxed">
                  {service.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ApplicationProcess />
      <AdmissionRequirements />

      {/* Call to Action Section */}
      <section className="relative overflow-hidden bg-linear-135 from-gradient-hero-start to-gradient-hero-stop py-16 md:py-16">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <GraduationCapIcon className="h-16 w-16 mx-auto mb-6 text-secondary" />

          <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
            {t("cta.title")}
          </h2>

          <p className="text-lg text-primary-foreground/80 mb-8 max-w-xl mx-auto">
            {t("cta.subtitle")}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button variant="secondary" size="2xl" className="px-8" asChild>
              <Link href="/login">{t("cta.apply_now")}</Link>
            </Button>
            <Button
              variant="outline"
              size="2xl"
              className="px-8 bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground/10"
              asChild
            >
              <Link href="/international-students/brochure">
                {t("cta.download_brochure")}
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
