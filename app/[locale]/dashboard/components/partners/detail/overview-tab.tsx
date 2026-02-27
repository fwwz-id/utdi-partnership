"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  MapPinIcon,
  GlobeIcon,
  MailIcon,
  PhoneIcon,
} from "lucide-react"

type OverviewTabProps = {
  partner: {
    address: string
    website: string
    cpName: string
    cpPosition: string
    cpEmail: string
    cpPhoneNumber: string
    about: string | null
    requestStatus?: string | null
  }
  isAdmin: boolean
}

export function OverviewTab({ partner, isAdmin }: OverviewTabProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Institution Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Institution Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {partner.address && (
              <div className="flex gap-3">
                <MapPinIcon className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-1" />
                <div>
                  <p className="text-sm text-muted-foreground">Address</p>
                  <p className="text-sm font-medium">{partner.address}</p>
                </div>
              </div>
            )}

            {partner.website && (
              <div className="flex gap-3">
                <GlobeIcon className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-1" />
                <div>
                  <p className="text-sm text-muted-foreground">Website</p>
                  <a
                    href={partner.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    {partner.website}
                  </a>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Contact Person */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Contact Person</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Name</p>
              <p className="text-sm font-medium">{partner.cpName}</p>
            </div>

            {partner.cpPosition && (
              <div>
                <p className="text-sm text-muted-foreground">Position</p>
                <p className="text-sm font-medium">{partner.cpPosition}</p>
              </div>
            )}

            {partner.cpEmail && (
              <div className="flex gap-2 items-start">
                <MailIcon className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                <a
                  href={`mailto:${partner.cpEmail}`}
                  className="text-sm font-medium text-primary hover:underline"
                >
                  {partner.cpEmail}
                </a>
              </div>
            )}

            {partner.cpPhoneNumber && (
              <div className="flex gap-2 items-start">
                <PhoneIcon className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                <a
                  href={`tel:${partner.cpPhoneNumber}`}
                  className="text-sm font-medium text-primary hover:underline"
                >
                  {partner.cpPhoneNumber}
                </a>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* About Section */}
      {partner.about && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">About</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {partner.about}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Admin Section - Request Status */}
      {isAdmin && partner.requestStatus && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Request Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Status</p>
              <Badge
                variant={
                  partner.requestStatus === "Approved"
                    ? "default"
                    : partner.requestStatus === "Pending"
                      ? "outline"
                      : "destructive"
                }
              >
                {partner.requestStatus}
              </Badge>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
