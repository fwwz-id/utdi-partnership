"use client";

import { Clock, Calendar, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useTranslations } from "next-intl";
import type { MouActivity } from "@/definitions/mou";

interface MouActivitiesProps {
  activities: MouActivity[];
  getActivityStatusColor: (status: string) => string;
}

export function MouActivities({ activities, getActivityStatusColor }: MouActivitiesProps) {
  const t = useTranslations("mou_detail.activities");

  if (!activities || activities.length === 0) return null;

  return (
    <div className="bg-card rounded-xl border shadow-sm p-6">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        <Clock className="h-5 w-5 text-primary" />
        {t("title")}
      </h2>
      
      <div className="space-y-4">
        {activities.map((activity) => (
          <div key={activity.id} className="border rounded-lg p-4 hover:border-primary transition-colors">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <h3 className="font-semibold text-foreground mb-1">
                  {activity.name}
                </h3>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <Badge variant="outline" className="text-xs">
                    {activity.type}
                  </Badge>
                  <Badge className={`${getActivityStatusColor(activity.status)} text-xs`}>
                    {activity.status}
                  </Badge>
                  <Badge variant="secondary" className="text-xs">
                    {activity.format}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>{activity.date}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span>{activity.location}</span>
              </div>
            </div>

            {activity.output && (
              <div className="mt-3 pt-3 border-t">
                <h4 className="text-xs font-semibold text-muted-foreground mb-1">
                  {t("output")}
                </h4>
                <p className="text-sm text-foreground">{activity.output}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
