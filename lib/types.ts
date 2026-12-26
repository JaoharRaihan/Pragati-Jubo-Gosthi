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

export interface PlayerMatchLogEntry {
  matchId: string;
  title: string;
  opponent: string;
  matchDate: string;
  sport: SportCategory;
  runs?: number;
  wickets?: number;
  catches?: number;
  runOuts?: number;
  stumpings?: number;
  goals?: number;
  assists?: number;
  isMotm?: boolean;
}

export interface PlayerBaseStats {
  runs?: number;
  wickets?: number;
  catches?: number;
  runOuts?: number;
  stumpings?: number;
  goals?: number;
  assists?: number;
  motm?: number;
}

export interface PlayerMatchStats {
  matches: number;
  runs: number;
  wickets: number;
  catches: number;
  runOuts: number;
  stumpings: number;
  goals: number;
  assists: number;
  motm: number;
  recentMatches: PlayerMatchLogEntry[];
}

export interface Player {
  _id?: string;
  name: string;
  nameBn?: string;
  jerseyNumber: number;
  sport: SportCategory;
  role: string;
  roleBn?: string;
  ageTrack: AgeTrack;
  isCaptain?: boolean;
  isLegend?: boolean;
  matchesPlayed: number;
  baseMatchesPlayed?: number;
  baseStats?: PlayerBaseStats;
  matchStats?: PlayerMatchStats;
  highlights: string;
  highlightsBn?: string;
  bio: string;
  joinedYear?: number;
  facebookUrl?: string;
  whatsappUrl?: string;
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
  nameBn?: string;
  tag: string;
  tagBn?: string;
  location: string;
  locationBn?: string;
  mapUrl?: string;
  sports: string;
  sportsBn?: string;
  schedule: string;
  scheduleBn?: string;
  ageTracks: string;
  ageTracksBn?: string;
  highlights: string;
  highlightsBn?: string;
  photos: FieldPhoto[];
  createdAt: string;
}

export type MatchStatus = "upcoming" | "live" | "completed";

export interface MatchPlayerStat {
  playerId: string;
  playerName: string;
  jerseyNumber: number;
  runs?: number;
  ballsFaced?: number;
  dots?: number;
  ones?: number;
  twos?: number;
  threes?: number;
  fours?: number;
  sixes?: number;
  isOut?: boolean;
  dismissalText?: string;
  oversBowled?: string;
  runsConceded?: number;
  wickets?: number;
  catches?: number;
  runOuts?: number;
  stumpings?: number;
  goals?: number;
  assists?: number;
  isMotm?: boolean;
}

export interface Match {
  _id?: string;
  title: string;
  titleBn?: string;
  sport: SportCategory;
  opponent: string;
  opponentBn?: string;
  opponentLogoUrl?: string;
  venue: string;
  venueBn?: string;
  matchDate: string; // ISO string
  deadlineDate: string; // ISO string for registration / squad deadline
  status: MatchStatus;
  teamScore?: string;
  teamOvers?: string;
  teamExtras?: number;
  opponentScore?: string;
  opponentOvers?: string;
  opponentExtras?: number;
  tossInfo?: string;
  liveNote?: string;
  liveStreamUrl?: string;
  totalOvers?: number;
  battingTeam?: "pragati" | "opponent";
  strikerName?: string;
  nonStrikerName?: string;
  bowlerName?: string;
  recentBalls?: string[];
  scoreSummary?: string;
  resultBadge?: string;
  notes?: string;
  playingSquad?: MatchPlayerStat[];
  opponentSquad?: MatchPlayerStat[];
  createdAt: string;
}

export interface GalleryImage {
  _id?: string;
  title: string;
  titleBn?: string;
  caption: string;
  captionBn?: string;
  event: string;
  year: number;
  sport: SportCategory;
  imageUrl: string;
  imageUrls?: string[];
  publicId?: string;
  createdAt: string;
}

export type MemberTier = "president" | "advisory" | "committee" | "member";
export type MemberStatus = "pending" | "approved";

export interface ClubMember {
  _id?: string;
  serialNo?: string;
  fullName: string;
  fullNameBn?: string;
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
  designationBn?: string;
  status: MemberStatus;
  joinedYear?: number;
  bio?: string;
  facebookUrl?: string;
  whatsappUrl?: string;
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
  nameBn?: string;
  tag: string;
  tagBn?: string;
  location: string;
  locationBn?: string;
  mapUrl?: string;
  sports: string;
  sportsBn?: string;
  schedule: string;
  scheduleBn?: string;
  ageTracks: string;
  ageTracksBn?: string;
  highlights: string;
  highlightsBn?: string;
  photos: FieldPhoto[];
  createdAt: string;
}

export type FacebookPostType = "post" | "video" | "reel" | "photo" | "event";

export interface FacebookPost {
  _id?: string;
  url: string;
  title: string;
  titleBn?: string;
  type: FacebookPostType;
  dateLabel?: string;
  createdAt: string;
}

export interface SquadBanner {
  imageUrl: string;
  caption?: string;
  captionBn?: string;
  updatedAt?: string;
}

export interface OpponentClubPlayer {
  name: string;
  jerseyNumber?: number;
}

export interface OpponentClub {
  _id?: string;
  name: string;
  nameBn?: string;
  logoUrl?: string;
  players: OpponentClubPlayer[];
  updatedAt?: string;
  createdAt?: string;
}
