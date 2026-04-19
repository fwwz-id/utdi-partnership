export type MouType = "MoU" | "MoA" | "IA" | "PKS";
export type MouStatus = "Active" | "Will Expire" | "Expired" | "Draft";
export type ActivityType = "Student Exchange" | "Joint Research" | "Guest Lecture" | "Internship" | "Workshop" | "Conference" | "Other";
export type ActivityStatus = "Planned" | "Ongoing" | "Completed" | "Cancelled";

export interface MouDocument {
  fileName: string;
  fileUrl: string;
  uploadedDate: string;
}

export interface Signatory {
  name: string;
  position: string;
  institution: string;
}

export interface MouActivity {
  id: string;
  name: string;
  type: ActivityType;
  mouId: string;
  date: string;
  location: string;
  format: "Online" | "Offline" | "Hybrid";
  supportingDocuments?: MouDocument[];
  status: ActivityStatus;
  output?: string;
}

export interface Mou {
  id: string;
  /** Public detail URL segment */
  slug?: string;
  mouNumber: string;
  type: MouType;
  title: string;
  partnerInstitution: string;
  country: string;
  validUntil: string;
  status: MouStatus;
  partnerId?: string;
  
  // Additional detailed fields
  scope?: string;
  sector?: string;
  startDate?: string;
  endDate?: string;
  responsibleUnit?: string;
  signatories?: Signatory[];
  documents?: MouDocument[];
  activities?: MouActivity[];
  description?: string;
}
