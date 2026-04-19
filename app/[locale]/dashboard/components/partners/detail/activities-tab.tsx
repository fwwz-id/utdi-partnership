"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CalendarIcon, MapPinIcon, UsersIcon } from "lucide-react"
import type { Partnership } from "@/prisma/generated/client"

type ActivityPartnership = Partnership & {
  requestor: {
    name: string | null
    email: string
  }
}

type ActivitiesTabProps = {
  partnerships: ActivityPartnership[]
}

export function ActivitiesTab({ partnerships }: ActivitiesTabProps) {
  if (partnerships.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-8">
            <UsersIcon className="h-12 w-12 text-muted-foreground mx-auto mb-2 opacity-50" />
            <p className="text-sm text-muted-foreground">
              No activities found for this partner.
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {partnerships.map((partnership) => (
        <Card key={partnership.id}>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <CardTitle className="text-lg">
                  {partnership.activityName}
                </CardTitle>
                <div className="flex gap-2 flex-wrap">
                  <Badge variant="outline">{partnership.activityFormat}</Badge>
                  <Badge
                    variant={
                      partnership.status === "Active"
                        ? "default"
                        : "secondary"
                    }
                  >
                    {partnership.status}
                  </Badge>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {partnership.activityLocation && (
                <div className="flex gap-2">
                  <MapPinIcon className="h-4 w-4 text-muted-foreground mt-1 shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Location</p>
                    <p className="text-sm font-medium">
                      {partnership.activityLocation}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <CalendarIcon className="h-4 w-4 text-muted-foreground mt-1 shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Duration</p>
                  <p className="text-sm font-medium">
                    {new Date(partnership.startedAt).toLocaleDateString(
                      "en-US",
                      {
                        year: "numeric",
                        month: "short",
                      }
                    )}{" "}
                    -{" "}
                    {new Date(partnership.endedAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                    })}
                  </p>
                </div>
              </div>
            </div>

            {partnership.activityOutput && (
              <div>
                <p className="text-xs text-muted-foreground mb-1">Output</p>
                <p className="text-sm text-muted-foreground">
                  {partnership.activityOutput}
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t">
              <div>
                <p className="text-xs text-muted-foreground">
                  Campus Representative
                </p>
                <p className="text-sm font-medium">
                  {partnership.campusRepresentativeName}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">
                  Partner Representative
                </p>
                <p className="text-sm font-medium">
                  {partnership.partnerRepresentativeName}
                </p>
                {partnership.partnerRepresentativePosition && (
                  <p className="text-xs text-muted-foreground">
                    {partnership.partnerRepresentativePosition}
                  </p>
                )}
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Requestor</p>
                <p className="text-sm font-medium">
                  {partnership.requestor.name || "Unknown user"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {partnership.requestor.email}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
