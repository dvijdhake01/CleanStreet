export type Language = 'en' | 'mr' | 'hi';

export type PageRoute =
  | 'home'
  | 'report'
  | 'track'
  | 'map'
  | 'impact'
  | 'about'
  | 'admin';

export const WASTE_CATEGORIES = [
  'Garbage on roads',
  'Garbage on footpaths',
  'Overflowing dustbins',
  'Plastic waste',
  'Illegal dumping',
  'Construction waste',
  'Drainage waste',
  'Food waste',
  'Other cleanliness issues',
] as const;

export type WasteCategory = (typeof WASTE_CATEGORIES)[number];

export type ComplaintStatus =
  | 'submitted'
  | 'email_pending'
  | 'forwarded'
  | 'email_failed'
  | 'in_progress'
  | 'resolved';

export type EmailStatus =
  | 'pending'
  | 'sent'
  | 'failed'
  | 'demo_sandbox'
  | 'demo_sent';

export interface PublicStats {
  totalComplaints: number;
  forwardedToPmc: number;
  resolvedComplaints: number;
  activeLocations: number;
  demoMode: boolean;
}

export interface PublicConfig {
  demoMode: boolean;
  municipalEmail: string;
  generalContactEmail: string;
  smtpConfigured: boolean;
  testEmailConfigured: boolean;
}

export interface PublicMapComplaint {
  complaintId: string;
  wasteCategory: WasteCategory;
  description: string;
  address: string;
  area: string;
  latitude: number;
  longitude: number;
  googleMapsUrl: string;
  status: ComplaintStatus;
  emailStatus: EmailStatus;
  photoUrl: string | null;
  isDemo: boolean;
  reportedAtIst: string;
  createdAt: string;
}

export interface TrackedComplaint extends PublicMapComplaint {
  adminNotes: string | null;
  emailAttempts: number;
  updatedAt: string;
  photoApproved: boolean;
  hasPhoto: boolean;
}

export interface AdminComplaint {
  id: number;
  complaintId: string;
  citizenName: string | null;
  citizenEmail: string | null;
  wasteCategory: WasteCategory;
  description: string;
  address: string;
  area: string;
  latitude: number;
  longitude: number;
  googleMapsUrl: string;
  photoFilename: string | null;
  photoApproved: boolean;
  status: ComplaintStatus;
  emailStatus: EmailStatus;
  emailError: string | null;
  emailMessageId: string | null;
  emailAttempts: number;
  isDemo: boolean;
  adminNotes: string | null;
  reportedAtIst: string;
  createdAt: string;
  updatedAt: string;
}

export interface EmailLogEntry {
  id: number;
  complaintId: string;
  recipient: string;
  subject: string;
  bodyPreview: string;
  hasAttachment: boolean;
  deliveryMode: 'live_smtp' | 'demo_smtp' | 'demo_sandbox';
  status: 'sent' | 'failed' | 'demo_sandbox' | 'demo_sent';
  providerMessageId: string | null;
  errorMessage: string | null;
  attemptNumber: number;
  createdAt: string;
}

export interface ImpactAnalytics {
  totalComplaints: number;
  resolvedComplaints: number;
  inProgressComplaints: number;
  forwardedToPmc: number;
  activeLocations: number;
  resolutionRate: number;
  uniqueAreasCovered: number;
  namedCitizensCount: number;
  byCategory: Array<{ category: string; count: number }>;
  byArea: Array<{
    area: string;
    count: number;
    resolved: number;
    latitude: number;
    longitude: number;
  }>;
  monthlyProgress: Array<{
    month: string;
    reported: number;
    resolved: number;
  }>;
}

export interface AdminSummary {
  total: number;
  today: number;
  forwarded: number;
  failedEmails: number;
  pending: number;
  resolved: number;
  inProgress: number;
  demoRecorded: number;
}
