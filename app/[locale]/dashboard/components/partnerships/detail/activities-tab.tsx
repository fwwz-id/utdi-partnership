import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { StudentStatus } from "@/prisma/generated/enums";

type Student = {
  id: string;
  name: string;
  studentId: string;
  program: string;
  status: StudentStatus;
};

type ActivitiesTabProps = {
  students: Student[];
};

export function ActivitiesTab({ students }: ActivitiesTabProps) {
  return (
    <Card>
      <CardContent className="pt-6">
        {students.length > 0 ? (
          <div className="space-y-4">
            {students.map((student) => (
              <div
                key={student.id}
                className="flex items-center justify-between p-4 border rounded-lg"
              >
                <div>
                  <p className="font-medium">{student.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {student.studentId} • {student.program}
                  </p>
                </div>
                <Badge>{student.status}</Badge>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">No activities found.</p>
        )}
      </CardContent>
    </Card>
  );
}
