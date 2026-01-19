import Link from "next/link";
import { ExternalLink, Edit } from "lucide-react";

import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PartnerCategory } from "@/prisma/generated/enums";

type PartnerCardProps = {
  slug: string;
  name: string;
  website: string | null;
  category: PartnerCategory;
  country: string;
  activeMousCount: number;
};

const categoryColors: Record<PartnerCategory, string> = {
  Company: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  University: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
  Goverment: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  NGO: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300",
};

export function PartnerCard({
  slug,
  name,
  website,
  category,
  country,
  activeMousCount,
}: PartnerCardProps) {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="space-y-2">
        <div className="flex items-start justify-between">
          <h3 className="font-semibold text-lg line-clamp-1">{name}</h3>
          <Badge variant="secondary" className={categoryColors[category]}>
            {category}
          </Badge>
        </div>
        {website && (
          <a
            href={website}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-muted-foreground hover:text-primary flex items-center gap-1"
          >
            <ExternalLink className="h-3 w-3" />
            <span className="line-clamp-1">{website}</span>
          </a>
        )}
      </CardHeader>
      <CardContent>
        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Country:</span>
            <span className="font-medium">{country}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Active MoUs:</span>
            <span className="font-medium">{activeMousCount}</span>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex gap-2">
        <Button asChild variant="outline" size="sm" className="flex-1">
          <Link href={`/dashboard/partners/${slug}`} target="_blank">
            <ExternalLink className="h-4 w-4 mr-2" />
            View Details
          </Link>
        </Button>
        <Button asChild variant="default" size="sm" className="flex-1">
          <Link href={`/dashboard/partners/${slug}`} target="_blank">
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
