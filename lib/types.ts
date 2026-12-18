export type SportCategory =
  | "Cricket"
  | "Football"
  | "Badminton"
  | "Volleyball"
  | "Hadudu"
  | "Multi-Sport";

export type AgeTrack =
  | "Kids (6–12)"
  | "Youth (13–19)"
  | "Adults (20–49)"
  | "Seniors (50+)";

export interface Player {
  _id?: string;
  name: string;
  jerseyNumber: number;
  sport: SportCategory;
  role: string;
  ageTrack: AgeTrack;
  isCaptain?: boolean;
  matchesPlayed: number;
  highlights: string;
  bio: string;
  photoUrl: string;
  createdAt: string;
}

export interface FieldPhoto {
  url: string;
  caption?: string;
  uploadedAt: string;
}

export interface ClubField {
  _id?: string;
  name: string;
  tag: string;
  location: string;
  mapUrl?: string;
  sports: string;
  schedule: string;
  ageTracks: string;
  highlights: string;
  photos: FieldPhoto[];
  createdAt: string;
}

export type MatchStatus = "upcoming" | "completed";

export interface Match {
  _id?: string;
  title: string;
  sport: SportCategory;
  opponent: string;
  venue: string;
  matchDate: string; // ISO string
  deadlineDate: string; // ISO string for registration / squad deadline
  status: MatchStatus;
  scoreSummary?: string;
  resultBadge?: string;
  notes?: string;
  createdAt: string;
}

export interface GalleryImage {
  _id?: string;
  title: string;
  caption: string;
  event: string;
  year: number;
  sport: SportCategory;
  imageUrl: string;
  publicId?: string;
  createdAt: string;
}

export type MemberTier = "president" | "committee" | "member";
export type MemberStatus = "pending" | "approved";

export interface ClubMember {
  _id?: string;
  serialNo?: string;
  fullName: string;
  fatherOrHusbandName?: string;
  motherName?: string;
  dateOfBirth?: string;
  nidNumber?: string;
  mobileNumber?: string;
  permanentAddress?: string;
  presentAddress?: string;
  membershipType: "Lifetime Member (আজীবন সদস্য)" | "General Member (সাধারণ সদস্য)";
  feeAmount?: string;
  tier: MemberTier;
  designation: string; // e.g., "President (সভাপতি)", "General Secretary (সাধারণ সম্পাদক)", "Lifetime Member"
  status: MemberStatus;
  photoUrl: string;
  createdAt: string;
}

export interface FieldPhoto {
  url: string;
  caption?: string;
  uploadedAt: string;
}

export interface ClubField {
  _id?: string;
  name: string;
  tag: string;
  location: string;
  mapUrl?: string;
  sports: string;
  schedule: string;
  ageTracks: string;
  highlights: string;
  photos: FieldPhoto[];
  createdAt: string;
}
