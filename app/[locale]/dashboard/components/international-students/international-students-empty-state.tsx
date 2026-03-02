"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";

type Props = {
  title: string;
  description: string;
};

export function InternationalStudentsEmptyState({ title, description }: Props) {
  return (
    <Card>
      <CardContent className="pt-6">
        <Alert>
          <AlertDescription>
            <span className="font-medium">{title}</span>
            <span className="block text-sm text-muted-foreground">
              {description}
            </span>
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}

