"use client";

import { Download, FileText, ExternalLink } from "lucide-react";
import { useTranslations } from "next-intl";
import type { MouDocument } from "@/definitions/mou";

interface MouDocumentsSidebarProps {
  documents: MouDocument[];
}

export function MouDocumentsSidebar({ documents }: MouDocumentsSidebarProps) {
  const t = useTranslations("mou_detail.documents");

  if (!documents || documents.length === 0) return null;

  return (
    <div className="bg-card rounded-xl border shadow-sm p-6">
      <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
        <Download className="h-5 w-5 text-primary" />
        {t("title")}
      </h2>
      
      <div className="space-y-3">
        {documents.map((doc, index) => (
          <a
            key={index}
            href={doc.fileUrl}
            className="flex items-start gap-3 p-3 rounded-lg border hover:border-primary hover:bg-primary/5 transition-all group"
          >
            <FileText className="h-5 w-5 text-muted-foreground group-hover:text-primary shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm text-foreground group-hover:text-primary truncate">
                {doc.fileName}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {doc.uploadedDate}
              </p>
            </div>
            <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0" />
          </a>
        ))}
      </div>
    </div>
  );
}
