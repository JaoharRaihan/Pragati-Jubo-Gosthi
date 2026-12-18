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
