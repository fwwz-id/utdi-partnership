"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Eye, FileIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Link } from "@/i18n/navigation"
import type { Partnership } from "@/prisma/generated/client"

type MousTabProps = {
  partnerships: (Partnership & {
    document: {
      id: string
      filename: string
      path: string
      type: string
    } | null
  })[]
}

export function MousTab({ partnerships }: MousTabProps) {
  const [selectedMou, setSelectedMou] = useState<string | null>(null)

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active":
        return "default"
      case "Expiring":
        return "secondary"
      case "Expired":
        return "destructive"
      default:
        return "outline"
    }
  }

  if (partnerships.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-8">
            <FileIcon className="h-12 w-12 text-muted-foreground mx-auto mb-2 opacity-50" />
            <p className="text-sm text-muted-foreground">
              No Memoranda of Understanding found for this partner.
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Memoranda of Understanding
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            All MoUs with this partner
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {partnerships.map((partnership) => (
              <div
                key={partnership.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium truncate">
                    {partnership.activityName}
                  </h3>
                  <div className="flex gap-2 mt-2 flex-wrap">
                    <span className="text-xs text-muted-foreground">
                      {partnership.activityFormat || "Partnership"}
                    </span>
                    <Badge variant={getStatusColor(partnership.status)}>
                      {partnership.status}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      Valid until{" "}
                      {new Date(partnership.endedAt).toLocaleDateString(
                        "en-US",
                        {
                          year: "numeric",
                          month: "2-digit",
                          day: "2-digit",
                        }
                      )}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2 ml-4 flex-shrink-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedMou(partnership.id)}
                    title="Preview Document"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" asChild>
                    <Link
                      href={`/dashboard/partnerships/${partnership.slug}`}
                      title="View Partnership Details"
                    >
                      <FileIcon className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* PDF Preview Dialog - Stub for later */}
      {selectedMou && (
        <div className="text-sm text-muted-foreground p-4 border rounded-md bg-muted/50">
          PDF Preview for MoU ID: {selectedMou} (Coming soon with PDF viewer)
          <button
            onClick={() => setSelectedMou(null)}
            className="ml-4 text-primary hover:underline"
          >
            Close
          </button>
        </div>
      )}
    </div>
  )
}
