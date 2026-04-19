export interface Partner {
  id: string | number;
  /** Public directory URL segment (when loaded from API) */
  slug?: string;
  name: string;
  category: string;
  country: string;
  address?: string;
  website?: string;
  about?: string;
  cpName?: string;
  cpPosition?: string;
  cpEmail?: string;
  cpPhoneNumber?: string;
  cpWA?: string;
  jenisKerjaSama?: string;
  sektorKerjaSama?: string[];
  status?: string;
  tanggalInput?: string;
  tanggalUpdate?: string;
  catatan?: string | null;
  mous?: number;
  activePartnerships?: number;
  expiredPartnerships?: number;
  draftPartnerships?: number;
  totalStudents?: number;
  logo?: string;
  description?: string;
}
