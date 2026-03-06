"use client";

import { EditIcon, ExternalLinkIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";

type Announcement = {
  id: string;
  title: string;
  slug: string;
  category: string;
  published: boolean;
  coverImageKey: string | null;
  createdAt: Date;
  updatedAt: Date;
};

type AdminAnnouncementListProps = {
  announcements: Announcement[];
};

export function AdminAnnouncementList({
  announcements,
}: AdminAnnouncementListProps) {
  if (announcements.length === 0) return null;

  return (
    <div className="overflow-x-auto rounded-md border">
      <table className="min-w-full text-sm">
        <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            <th className="px-4 py-3 text-left">Title</th>
            <th className="px-4 py-3 text-left">Category</th>
            <th className="px-4 py-3 text-left">Status</th>
            <th className="px-4 py-3 text-left">Updated</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {announcements.map((a) => (
            <tr key={a.id} className="hover:bg-muted/30 transition-colors">
              <td className="px-4 py-3">
                <span className="font-semibold line-clamp-1">{a.title}</span>
              </td>
              <td className="px-4 py-3">
                <Badge variant="secondary">{a.category}</Badge>
              </td>
              <td className="px-4 py-3">
                <Badge variant={a.published ? "default" : "outline"}>
                  {a.published ? "Published" : "Draft"}
                </Badge>
              </td>
              <td className="px-4 py-3 text-muted-foreground">
                {formatDistanceToNow(new Date(a.updatedAt), { addSuffix: true })}
              </td>
              <td className="px-4 py-3 text-right">
                <div className="flex justify-end gap-2">
                  <Button asChild variant="ghost" size="sm">
                    <Link href={`/dashboard/announcements/${a.id}`}>
                      View
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/announcements/${a.slug}`} target="_blank">
                      <ExternalLinkIcon className="h-4 w-4 mr-2" />
                      Public
                    </Link>
                  </Button>
                  <Button asChild variant="default" size="sm">
                    <Link href={`/dashboard/announcements/${a.id}/edit`}>
                      <EditIcon className="h-4 w-4 mr-2" />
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
  );
}
