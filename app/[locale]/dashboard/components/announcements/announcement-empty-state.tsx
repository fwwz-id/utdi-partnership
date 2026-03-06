import { MegaphoneIcon } from "lucide-react";

type AnnouncementEmptyStateProps = {
  title: string;
  description: string;
};

export function AnnouncementEmptyState({
  title,
  description,
}: AnnouncementEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="rounded-full bg-muted p-6 mb-4">
        <MegaphoneIcon className="h-12 w-12 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground max-w-md">{description}</p>
    </div>
  );
}
