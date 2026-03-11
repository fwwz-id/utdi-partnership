"use client";

import {
  Building2Icon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ExternalLinkIcon,
  MapPinIcon,
} from "lucide-react";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";

export type FeaturedPartnerItem = {
  id: string;
  slug: string;
  name: string;
  category: string;
  country: string;
  mous: number;
};

type FeaturedPartnersProps = {
  partners: FeaturedPartnerItem[];
};

export default function FeaturedPartners({ partners }: FeaturedPartnersProps) {
  const [startIndex, setStartIndex] = useState(0);
  const t = useTranslations("featured_partners");

  const nextSlide = () => {
    if (startIndex < partners.length - 1) {
      setStartIndex(startIndex + 1);
    }
  };

  const prevSlide = () => {
    if (startIndex > 0) {
      setStartIndex(startIndex - 1);
    }
  };

  if (partners.length === 0) {
    return (
      <div className="max-w-6xl mx-auto px-6">
        <div>
          <h2 className="text-3xl font-bold text-primary mb-2">
            {t("title")}
          </h2>
          <p className="text-muted-foreground">{t("subtitle")}</p>
        </div>
        <p className="text-muted-foreground py-8">{t("no_partners")}</p>
        <div className="text-center">
          <Link href="/partners">
            <Button variant="outline" className="gap-2">
              {t("view_all_partners")} <ChevronRightIcon className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6">
      <div className="flex justify-between items-end mb-10">
        <div>
          <h2 className="text-3xl font-bold text-primary mb-2">
            {t("title")}
          </h2>
          <p className="text-muted-foreground">{t("subtitle")}</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9"
            onClick={prevSlide}
            disabled={startIndex === 0}
          >
            <ChevronLeftIcon className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9"
            onClick={nextSlide}
            disabled={startIndex >= partners.length - 1}
          >
            <ChevronRightIcon className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="overflow-hidden -mx-3 mb-10">
        <div
          className="flex transition-transform duration-500 ease-in-out [--slide-size:100%] md:[--slide-size:33.333%]"
          style={{
            transform:
              "translateX(calc(-1 * var(--slide-size) * " + startIndex + "))",
          }}
        >
          {partners.map((partner) => (
            <div
              key={partner.id}
              className="w-full md:w-1/3 shrink-0 px-3"
            >
              <div className="bg-card border rounded-xl p-6 hover:shadow-md transition-shadow h-full">
                <div className="flex items-start gap-4 mb-6">
                  <div className="h-12 w-12 bg-accent rounded-lg flex items-center justify-center shrink-0">
                    <Building2Icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg leading-tight mb-1">
                      {partner.name}
                    </h3>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <MapPinIcon className="mr-1 h-3 w-3" />
                      {partner.country}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 mb-6">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-secondary text-secondary-foreground">
                    {partner.category}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-medium border">
                    {partner.mous} {t("mous")}
                  </span>
                </div>

                <div className="pt-4 border-t flex justify-end">
                  <Link
                    href={`/partners/${partner.slug}`}
                    className="text-sm font-medium text-primary hover:underline inline-flex items-center"
                  >
                    {t("view_details")}{" "}
                    <ExternalLinkIcon className="ml-1 h-3 w-3" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="text-center">
        <Link href="/partners">
          <Button variant="outline" className="gap-2">
            {t("view_all_partners")} <ChevronRightIcon className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
