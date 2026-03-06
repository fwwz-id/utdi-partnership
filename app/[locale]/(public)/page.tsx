import {
  Building2Icon,
  FileTextIcon,
  Globe2Icon,
  GraduationCapIcon,
  HandshakeIcon,
  Users2Icon,
} from "lucide-react";

import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import FeaturedPartners from "./components/featured-partners";
import CTASection from "./components/cta-section";
import LatestAnnouncements from "./components/latest-announcements";
import { StarsBackground } from "@/components/animate-ui/components/backgroud/stars";
import { getLatestAnnouncements } from "@/actions/announcements";
import { getFeaturedPartners, getHomepageStats } from "@/actions/partners";

export default async function Home() {
  const tcommon = await getTranslations("common");
  const thpage = await getTranslations("homepage");
  const latestAnnouncements = await getLatestAnnouncements(3);
  const featuredPartners = await getFeaturedPartners(6);
  const statsData = await getHomepageStats();

  const stats = [
    {
      title: "Total Partners",
      value: statsData.partnersCount,
      icon: Building2Icon,
      variant: "primary",
    },
    {
      title: "Active MoUs",
      value: statsData.activeMous,
      icon: FileTextIcon,
      variant: "primary",
    },
    {
      title: "Countries",
      value: statsData.countriesCount,
      icon: Globe2Icon,
      variant: "secondary",
    },
    {
      title: "International Students",
      value: statsData.studentsCount,
      icon: Users2Icon,
      variant: "primary",
    },
  ];

  return (
    <>
      <section className="relative text-center">
        <StarsBackground
          className="absolute inset-0 flex items-center bg-primary"
        />
        <div className="absolute -bottom-px left-0 right-0">
          <svg
            viewBox="0 0 1440 120"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-auto"
          >
            <path
              d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z"
              fill="var(--background)"
            />
          </svg>
        </div>

        <div className="relative py-20 md:py-32 max-w-4xl mx-auto px-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-foreground/10 border border-primary-foreground/20 text-primary-foreground text-sm mb-6 animate-fade-in">
            <GraduationCapIcon className="h-4 w-4" />
            <span>{tcommon("university_name")}</span>
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-6 leading-none animate-slide-up">
            {thpage("title.white")}{" "}
            <span className="text-secondary">{thpage("title.secondary")}</span>
          </h1>

          <p className="text-lg md:text-xl text-primary-foreground/80 mb-8 animate-slide-up stagger-1">
            {thpage("subtitle")}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up stagger-2">
            <Button variant="secondary" className="px-12! py-6" asChild>
              <Link href="/partners">
                <HandshakeIcon className="mr-2 size-5" />
                {thpage("cta.explore_partnerships")}
              </Link>
            </Button>
            <Button className="px-12! py-6" variant="accent" asChild>
              <Link href="/international-students">
                <Globe2Icon className="mr-2 size-5" />
                {thpage("cta.international_students")}
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="py-12 md:py-20 relative">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 auto-rows-fr">
            {stats.map((stat, index) => (
              <div
                key={stat.title}
                className={`animate-slide-up stagger-${index + 1}`}
              >
                <div className="flex items-center gap-3 md:gap-4 w-full p-4 md:p-6 rounded-xl shadow-sm bg-card border h-full hover:shadow-lg transition-shadow">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-lg shrink-0 bg-${stat.variant} text-${stat.variant}-foreground`}
                  >
                    <stat.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-sm text-primary/70">{stat.title}</p>
                    <p className="text-2xl font-bold text-primary">
                      {stat.value}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-white/25">
        <LatestAnnouncements items={latestAnnouncements} />
      </section>

      <section className="py-16">
        <FeaturedPartners partners={featuredPartners} />
      </section>

      <CTASection />
    </>
  );
}
