import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {Link} from "@/i18n/navigation"

export default function CTASection() {
  const t = useTranslations("cta_section");
  
  return (
    <section className="py-25 bg-primary text-primary-foreground relative overflow-hidden">
      <div className="absolute inset-0 bg-white/10 pointer-events-none" />
      
      <div 
        className="absolute inset-0 opacity-10 pointer-events-none" 
        style={{
          backgroundImage: 'radial-gradient(currentColor 1px, transparent 1px)',
          backgroundSize: '20px 20px'
        }}
      />
      
      <div className="container mx-auto px-6 text-center relative z-10">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">
          {t("title")}
        </h2>
        <p className="text-lg text-primary-foreground/80 max-w-2xl mx-auto mb-8">
          {t("subtitle")}
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button 
            size="lg" 
            variant="secondary"
            asChild
          >
            <Link href="/login">{t("get_started")}</Link>
          </Button>
          <Button 
            size="lg" 
            variant="outline" 
            className="border-primary-foreground text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground bg-transparent"
            asChild
          >
            <Link href="/contact">{t("contact_us")}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
