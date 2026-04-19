import { PartnershipCard } from "./partnership-card";
import {
  DocumentStatus,
  DocumentType,
  PartnershipEditRequestStatus,
  PartnershipStatus,
} from "@/prisma/generated/enums";

type Partnership = {
  id: string;
  slug: string;
  activityName: string;
  endedAt: Date;
  status: PartnershipStatus;
  editRequestStatus: PartnershipEditRequestStatus;
  partner: {
    name: string;
    country: string;
  };
  document: {
    id: string;
    type: DocumentType;
    status: DocumentStatus;
  } | null;
};

type PartnershipListProps = {
  partnerships: Partnership[];
};

export function PartnershipList({ partnerships }: PartnershipListProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {partnerships.map((partnership) => (
        <PartnershipCard key={partnership.id} partnership={partnership} />
      ))}
    </div>
  );
}
