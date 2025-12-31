import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Building2, CheckCircle2, XCircle, Calendar, Briefcase, ArrowLeft, Award, FileText, TrendingUp, MapPin } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { partnersData } from "@/lib/data/partners-mock";
import type { Partner } from "@/definitions/partner";
import { PartnerContactCard } from "./components/partner-contact-card";
import { PartnerLocationCard } from "./components/partner-location-card";

type Props = {
  params: Promise<{ id: string; locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const partner = partnersData.find((p) => p.id.toString() === id);

  if (!partner) {
    return {
      title: "Partner Not Found",
    };
  }

  return {
    title: `${partner.name} - Partnership Details`,
    description: partner.about,
  };
}

export default async function PartnerDetailPage({ params }: Props) {
  const { id, locale } = await params;
  const t = await getTranslations("partner_detail");

  const partner = partnersData.find((p) => p.id.toString() === id);

  if (!partner) {
    notFound();
  }

  return (
  <div className="min-h-screen bg-linear-to-br from-primary/5 via-background to-secondary/5">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <nav className="mb-6">
          <Button 
            variant="ghost" 
            asChild
            className="hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors"
          >
            <Link href="/partners" className="inline-flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              {t("back_to_list")}
            </Link>
          </Button>
        </nav>

        <div className="relative overflow-hidden bg-linear-to-br from-primary via-primary/95 to-primary/90 rounded-2xl border border-primary/20 p-8 md:p-12 mb-8 shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-secondary/20 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-chart-3/10 rounded-full blur-3xl" />
          
          <div className="relative z-10">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
              <div className="flex-1">
                <div className="flex items-start gap-4 mb-6">
                  <div className="p-4 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20 shadow-lg">
                    <Building2 className="h-10 w-10 text-secondary" />
                  </div>
                  <div className="flex-1">
                    <h1 className="text-3xl md:text-5xl font-bold text-white mb-3 leading-tight">
                      {partner.name}
                    </h1>
                    <div className="flex items-center gap-2 flex-wrap">
                      {partner.status === "Aktif" ? (
                        <Badge className="bg-chart-2/20 text-chart-2 border-chart-2/30 hover:bg-chart-2/30 backdrop-blur-sm">
                          <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" />
                          {t("status.active")}
                        </Badge>
                      ) : (
                        <Badge className="bg-destructive/20 text-destructive border-destructive/30 hover:bg-destructive/30 backdrop-blur-sm">
                          <XCircle className="h-3.5 w-3.5 mr-1.5" />
                          {t("status.inactive")}
                        </Badge>
                      )}
                      <Badge className="bg-white/10 text-white border-white/20 hover:bg-white/20 backdrop-blur-sm">
                        <Building2 className="h-3.5 w-3.5 mr-1.5" />
                        {partner.category}
                      </Badge>
                      <Badge className="bg-secondary/20 text-secondary border-secondary/30 hover:bg-secondary/30 backdrop-blur-sm">
                        <MapPin className="h-3.5 w-3.5 mr-1.5" />
                        {partner.country}
                      </Badge>
                    </div>
                  </div>
                </div>
                
                <Separator className="my-6 bg-white/10" />
                
                <div className="flex items-center gap-6 text-sm text-white/80 flex-wrap">
                  {partner.tanggalInput && (
                    <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full">
                      <Calendar className="h-4 w-4 text-secondary" />
                      <span>{t("dates.created")}: {new Date(partner.tanggalInput).toLocaleDateString(locale === "id" ? "id-ID" : "en-US", { 
                        day: "numeric",
                        month: "short", 
                        year: "numeric"
                      })}</span>
                    </div>
                  )}
                  {partner.tanggalUpdate && (
                    <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full">
                      <TrendingUp className="h-4 w-4 text-secondary" />
                      <span>{t("dates.updated")}: {new Date(partner.tanggalUpdate).toLocaleDateString(locale === "id" ? "id-ID" : "en-US", { 
                        day: "numeric",
                        month: "short",
                        year: "numeric" 
                      })}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">

            {/* About Section */}
            <div className="group bg-linear-to-br from-card to-card/80 rounded-2xl shadow-lg border border-primary/10 p-8 hover:shadow-xl hover:border-primary/20 transition-all duration-300">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-linear-to-br from-primary to-primary/80 rounded-xl shadow-lg">
                  <FileText className="h-5 w-5 text-white" />
                </div>
                <h2 className="text-2xl font-bold bg-linear-to-r from-primary to-primary/70 bg-clip-text text-transparent">{t("sections.about")}</h2>
              </div>
              <p className="text-muted-foreground leading-relaxed text-base">
                {partner.about}
              </p>
            </div>

            {/* Jenis & Sektor Kerjasama */}
            <div className="group bg-linear-to-br from-card to-card/80 rounded-2xl shadow-lg border border-primary/10 p-8 hover:shadow-xl hover:border-primary/20 transition-all duration-300">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-linear-to-br from-secondary to-secondary/80 rounded-xl shadow-lg">
                  <Award className="h-5 w-5 text-primary" />
                </div>
                <h2 className="text-2xl font-bold bg-linear-to-r from-secondary to-secondary/70 bg-clip-text text-transparent">{t("sections.cooperation")}</h2>
              </div>
              <div className="space-y-6">
                <div className="bg-linear-to-br from-primary/5 to-primary/10 rounded-xl p-6 border border-primary/20">
                  <div className="flex items-center gap-2 mb-4">
                    <Briefcase className="h-5 w-5 text-primary" />
                    <span className="text-sm font-bold text-primary uppercase tracking-wide">
                      {t("sections.cooperation_type")}
                    </span>
                  </div>
                  <div className="inline-flex items-center gap-2 px-5 py-3 bg-linear-to-r from-primary via-primary/95 to-primary/90 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-shadow">
                    <CheckCircle2 className="h-4 w-4" />
                    {partner.jenisKerjaSama}
                  </div>
                </div>
                <div className="bg-linear-to-br from-secondary/5 to-secondary/10 rounded-xl p-6 border border-secondary/20">
                  <div className="flex items-center gap-2 mb-4">
                    <Building2 className="h-5 w-5 text-secondary" />
                    <span className="text-sm font-bold text-secondary uppercase tracking-wide">
                      {t("sections.cooperation_sector")}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {partner.sektorKerjaSama?.map((sektor: any, index : any) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        className="px-4 py-2 bg-white/50 hover:bg-white border-secondary/30 text-secondary-foreground font-medium shadow-sm hover:shadow-md transition-all"
                      >
                        {sektor}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Catatan Tambahan */}
            {partner.catatan && (
              <div className="relative overflow-hidden bg-linear-to-br from-secondary/20 via-secondary/15 to-secondary/10 rounded-2xl shadow-lg border-2 border-secondary/30 p-8">
                <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/20 rounded-full blur-2xl" />
                <div className="relative">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-secondary rounded-xl shadow-lg">
                      <FileText className="h-5 w-5 text-primary" />
                    </div>
                    <h2 className="text-2xl font-bold text-secondary-foreground">{t("sections.important_notes")}</h2>
                  </div>
                  <p className="text-foreground/90 leading-relaxed text-base font-medium">
                    {partner.catatan}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <PartnerContactCard partner={partner} />
            <PartnerLocationCard partner={partner} />
          </div>
        </div>
      </div>
    </div>
  );
}
