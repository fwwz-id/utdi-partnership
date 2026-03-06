"use client";

import Link from "next/link";
import { ExternalLink, Edit, Star, StarOff } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PartnerCategory, PartnerRequestStatus } from "@/prisma/generated/enums";
import { PartnerReviewDialog } from "./admin-partner-review-dialog";
import { setPartnerFeaturedOrder, featurePartnerOnHomepage } from "@/app/[locale]/dashboard/@admin/partners/action";

type Partner = {
  id: string;
  slug: string;
  name: string;
  website: string | null;
  category: PartnerCategory;
  country: string;
  requestStatus: PartnerRequestStatus;
  featuredOrder: number | null;
  partnerships: { id: string }[];
};

type AdminPartnerListProps = {
  partners: Partner[];
};

const statusColors = {
  [PartnerRequestStatus.Pending]: "bg-yellow-100 text-yellow-800",
  [PartnerRequestStatus.Approved]: "bg-green-100 text-green-800",
  [PartnerRequestStatus.Rejected]: "bg-red-100 text-red-800",
};

export function AdminPartnerList({ partners }: AdminPartnerListProps) {
  const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null);
  const [updatingSlug, setUpdatingSlug] = useState<string | null>(null);

  const handleFeature = async (slug: string, currentlyFeatured: boolean) => {
    setUpdatingSlug(slug);
    try {
      if (currentlyFeatured) {
        await setPartnerFeaturedOrder(slug, null);
      } else {
        await featurePartnerOnHomepage(slug);
      }
      window.location.reload();
    } finally {
      setUpdatingSlug(null);
    }
  };

  if (partners.length === 0) {
    return null;
  }

  return (
    <>
      <div className="overflow-x-auto rounded-md border">
        <table className="min-w-full text-sm">
          <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Partner</th>
              <th className="px-4 py-3 text-left">Category</th>
              <th className="px-4 py-3 text-left">Country</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Active MoUs</th>
              <th className="px-4 py-3 text-left">Homepage</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {partners.map((partner) => (
              <tr key={partner.id} className="hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex flex-col gap-1">
                    <span className="font-semibold text-sm line-clamp-1">{partner.name}</span>
                    {partner.website && (
                      <a
                        href={partner.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-muted-foreground hover:text-primary inline-flex items-center gap-1"
                      >
                        <ExternalLink className="h-3 w-3" />
                        <span className="line-clamp-1">{partner.website}</span>
                      </a>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <Badge variant="secondary">{partner.category}</Badge>
                </td>
                <td className="px-4 py-3">{partner.country}</td>
                <td className="px-4 py-3">
                  <Badge className={statusColors[partner.requestStatus]}>
                    {partner.requestStatus}
                  </Badge>
                </td>
                <td className="px-4 py-3 font-medium">{partner.partnerships.length}</td>
                <td className="px-4 py-3">
                  {partner.featuredOrder != null ? (
                    <Badge variant="secondary">Featured #{partner.featuredOrder}</Badge>
                  ) : (
                    <span className="text-muted-foreground text-xs">—</span>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="ml-2"
                    disabled={updatingSlug === partner.slug}
                    onClick={() => handleFeature(partner.slug, partner.featuredOrder != null)}
                    aria-label={partner.featuredOrder != null ? "Remove from homepage" : "Feature on homepage"}
                  >
                    {partner.featuredOrder != null ? (
                      <StarOff className="h-4 w-4" />
                    ) : (
                      <Star className="h-4 w-4" />
                    )}
                  </Button>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-2">
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/dashboard/partners/${partner.slug}`} target="_blank">
                        <ExternalLink className="h-4 w-4 mr-2" />
                        View
                      </Link>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedPartner(partner)}
                    >
                      Review
                    </Button>
                    <Button asChild variant="default" size="sm">
                      <Link href={`/dashboard/partners/${partner.slug}/edit`} target="_blank">
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </Link>
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedPartner && (
        <PartnerReviewDialog
          partner={selectedPartner}
          onClose={() => setSelectedPartner(null)}
        />
      )}
    </>
  );
}
