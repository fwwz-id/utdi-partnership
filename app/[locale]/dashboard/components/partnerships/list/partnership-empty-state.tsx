import { FileSearchIcon } from "lucide-react";

type PartnershipEmptyStateProps = {
  title: string;
  description: string;
};

export function PartnershipEmptyState({
  title,
  description,
}: PartnershipEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <FileSearchIcon className="h-16 w-16 text-muted-foreground mb-4" />
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground max-w-md">{description}</p>
    </div>
  );
}
