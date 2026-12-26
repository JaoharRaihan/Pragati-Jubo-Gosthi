import { ObjectId } from "mongodb";
import { ensureSeedData, getDb } from "./mongodb";
import { getMemberSlug, getPlayerSlug } from "./playerSlug";
import type {
  ClubField,
  ClubMember,
  FacebookPost,
  GalleryImage,
  Match,
  Player,
  PlayerMatchStats,
  SquadBanner,
} from "./types";

const FALLBACK_NOW = new Date();
const fallbackAddDays = (days: number, hours = 16) => {
  const d = new Date(FALLBACK_NOW);
  d.setDate(d.getDate() + days);
  d.setHours(hours, 0, 0, 0);
  return d.toISOString();
};

const FALLBACK_PLAYERS: Player[] = [
  {
    _id: "seed-p1",
    name: "Tariqul Islam",
    jerseyNumber: 7,
    sport: "Cricket",
    role: "Club Captain • All-Rounder",
    ageTrack: "Adults (20–49)",
    isCaptain: true,
    matchesPlayed: 84,
    highlights: "2,140 Runs • 68 Wickets",
    bio: "Leading Pragati XI since 2021. Known for calm middle-order finishes and mentoring the Youth (13–19) Saturday net sessions.",
    photoUrl: "/images/gallery/image_2.png",
    createdAt: FALLBACK_NOW.toISOString(),
  },
  {
    _id: "seed-p2",
    name: "Nafis Rahman",
    jerseyNumber: 10,
    sport: "Football",
    role: "Striker • Vice-Captain",
    ageTrack: "Adults (20–49)",
    isCaptain: true,
    matchesPlayed: 62,
    highlights: "41 Goals • 19 Assists",
    bio: "Top scorer in the Inter-Society Monsoon Cup. Runs evening agility drills on the North Football Pitch.",
    photoUrl: "/images/gallery/image_3.png",
    createdAt: FALLBACK_NOW.toISOString(),
  },
  {
    _id: "seed-p3",
    name: "Sadia Akter",
    jerseyNumber: 14,
    sport: "Badminton",
    role: "Singles & Doubles Specialist",
    ageTrack: "Youth (13–19)",
    isCaptain: false,
    matchesPlayed: 38,
    highlights: "2× District Semi-Finalist",
    bio: "Unbeaten in the 2025 Society Winter Floodlight Doubles. Coaches the Kids (6–12) footwork group every Friday.",
    photoUrl: "/images/gallery/image_4.png",
    createdAt: FALLBACK_NOW.toISOString(),
  },
];

const FALLBACK_MATCHES: Match[] = [
  {
    _id: "seed-t10-1",
    title: "Rahamatpur T10 Cricket Tournament • League Match (10 Ov.)",
    titleBn: "রহমতপুর টি-১০ ক্রিকেট টুর্নামেন্ট • লিগ ম্যাচ (১০ ওভার)",
    sport: "Cricket",
    opponent: "Sandwip Sports",
    opponentBn: "সন্দ্বীপ স্পোর্টস",
    venue: "RPL Ground",
    venueBn: "আরপিএল গ্রাউন্ড",
    matchDate: "2027-01-01T14:45:00+06:00",
    deadlineDate: "2026-12-31T20:00:00+06:00",
    status: "upcoming",
    notes: "10-Over League Match at RPL Ground. Report 45 minutes before match time.",
    createdAt: FALLBACK_NOW.toISOString(),
  },
  {
    _id: "seed-t10-2",
    title: "Rahamatpur T10 Cricket Tournament • League Match (10 Ov.)",
    titleBn: "রহমতপুর টি-১০ ক্রিকেট টুর্নামেন্ট • লিগ ম্যাচ (১০ ওভার)",
    sport: "Cricket",
    opponent: "Shohid Wasim Akram Sporting Club",
    opponentBn: "শহীদ ওয়াসিম আকরাম স্পোর্টিং ক্লাব",
    venue: "RPL Ground",
    venueBn: "আরপিএল গ্রাউন্ড",
    matchDate: "2027-01-02T09:30:00+06:00",
    deadlineDate: "2027-01-01T20:00:00+06:00",
    status: "upcoming",
    notes: "10-Over Morning League Match at RPL Ground. Report by 8:45 AM.",
    createdAt: FALLBACK_NOW.toISOString(),
  },
  {
    _id: "seed-m3",
    title: "District Cricket Championship Final",
    sport: "Cricket",
    opponent: "Metro Challengers",
    venue: "Pragati Central Turf Ground",
    matchDate: fallbackAddDays(-12, 14),
    deadlineDate: fallbackAddDays(-15, 18),
    status: "completed",
    scoreSummary: "Pragati XI 178/4 (19.2) def. Metro Challengers 174/8 (20)",
    resultBadge: "Won by 6 Wickets",
    notes: "Tariqul Islam scored 68* off 41 balls.",
    createdAt: FALLBACK_NOW.toISOString(),
  },
];

const FALLBACK_GALLERY: GalleryImage[] = [
  {
    _id: "seed-g1",
    title: "District Cricket Championship Trophy Lift",
    caption:
      "Pragati XI celebrating the 2025 District Cricket Championship under the home pavilion.",
    event: "District Championship",
    year: 2025,
    sport: "Cricket",
    imageUrl: "/images/gallery/image_1.png",
    createdAt: FALLBACK_NOW.toISOString(),
  },
  {
    _id: "seed-g2",
    title: "Saturday Morning Turf Session",
    caption:
      "All-ages cricket net practice with Kids (6–12) and Senior mentors side by side.",
    event: "Weekend Open Play",
    year: 2025,
    sport: "Cricket",
    imageUrl: "/images/gallery/image_2.png",
    createdAt: FALLBACK_NOW.toISOString(),
  },
  {
    _id: "seed-g3",
    title: "Monsoon Cup Kickoff",
    caption:
      "Floodlit 7-a-side action on the North Pitch during the annual society derby.",
    event: "Monsoon Cup",
    year: 2024,
    sport: "Football",
    imageUrl: "/images/gallery/image_3.png",
    createdAt: FALLBACK_NOW.toISOString(),
  },
  {
    _id: "seed-g4",
    title: "Winter Badminton Knockout",
    caption: "Packed sidelines cheering on our Youth doubles pair at Court B.",
    event: "Winter Floodlight",
    year: 2024,
    sport: "Badminton",
    imageUrl: "/images/gallery/image_4.png",
    createdAt: FALLBACK_NOW.toISOString(),
  },
];

function sortPlayersList(list: Player[]): Player[] {
  return [...list].sort((a, b) => {
    const capDiff = Number(Boolean(b.isCaptain)) - Number(Boolean(a.isCaptain));
    if (capDiff !== 0) return capDiff;
    const yearA = a.joinedYear || new Date(a.createdAt).getFullYear();
    const yearB = b.joinedYear || new Date(b.createdAt).getFullYear();
    if (yearA !== yearB) return yearA - yearB;
    const timeDiff =
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    if (timeDiff !== 0) return timeDiff;
    return (a.jerseyNumber || 0) - (b.jerseyNumber || 0);
  });
}

function aggregatePlayerMatchStats(
  matches: Match[]
): Map<string, PlayerMatchStats> {
  const map = new Map<string, PlayerMatchStats>();

  const completedWithSquad = matches
    .filter(
      (m) =>
        (m.status === "completed" || m.status === "live") &&
        Array.isArray(m.playingSquad) &&
        m.playingSquad.length > 0
    )
    .sort((a, b) => new Date(b.matchDate).getTime() - new Date(a.matchDate).getTime());

  for (const m of completedWithSquad) {
    for (const entry of m.playingSquad || []) {
      if (!entry.playerId) continue;
      let stats = map.get(entry.playerId);
      if (!stats) {
        stats = {
          matches: 0,
          runs: 0,
          wickets: 0,
          catches: 0,
          runOuts: 0,
          stumpings: 0,
          goals: 0,
          assists: 0,
          motm: 0,
          recentMatches: [],
        };
        map.set(entry.playerId, stats);
      }
      stats.matches += 1;
      stats.runs += entry.runs || 0;
      stats.wickets += entry.wickets || 0;
      stats.catches += entry.catches || 0;
      stats.runOuts += entry.runOuts || 0;
      stats.stumpings += entry.stumpings || 0;
      stats.goals += entry.goals || 0;
      stats.assists += entry.assists || 0;
      if (entry.isMotm) stats.motm += 1;
      stats.recentMatches.push({
        matchId: m._id || "",
        title: m.title,
        opponent: m.opponent,
        matchDate: m.matchDate,
        sport: m.sport,
        runs: entry.runs || 0,
        wickets: entry.wickets || 0,
        catches: entry.catches || 0,
        runOuts: entry.runOuts || 0,
        stumpings: entry.stumpings || 0,
        goals: entry.goals || 0,
        assists: entry.assists || 0,
        isMotm: Boolean(entry.isMotm),
      });
    }
  }

  return map;
}

function attachStatsToPlayer(
  player: Player,
  statsMap: Map<string, PlayerMatchStats>
): Player {
  const baseMatches = player.matchesPlayed || 0;
  const base = player.baseStats || {};
  const stats = player._id ? statsMap.get(player._id) : undefined;
  const hasBase = Boolean(
    baseMatches > 0 ||
      (base.runs || 0) > 0 ||
      (base.wickets || 0) > 0 ||
      (base.catches || 0) > 0 ||
      (base.runOuts || 0) > 0 ||
      (base.stumpings || 0) > 0 ||
      (base.goals || 0) > 0 ||
      (base.assists || 0) > 0 ||
      (base.motm || 0) > 0
  );

  if (!stats && !hasBase) {
    return {
      ...player,
      baseMatchesPlayed: baseMatches,
    };
  }

  const combinedStats: PlayerMatchStats = {
    matches: baseMatches + (stats?.matches || 0),
    runs: (base.runs || 0) + (stats?.runs || 0),
    wickets: (base.wickets || 0) + (stats?.wickets || 0),
    catches: (base.catches || 0) + (stats?.catches || 0),
    runOuts: (base.runOuts || 0) + (stats?.runOuts || 0),
    stumpings: (base.stumpings || 0) + (stats?.stumpings || 0),
    goals: (base.goals || 0) + (stats?.goals || 0),
    assists: (base.assists || 0) + (stats?.assists || 0),
    motm: (base.motm || 0) + (stats?.motm || 0),
    recentMatches: stats?.recentMatches || [],
  };

  return {
    ...player,
    baseMatchesPlayed: baseMatches,
    matchesPlayed: combinedStats.matches,
    matchStats: combinedStats,
  };
}

export async function getPlayers(): Promise<Player[]> {
  try {
    await ensureSeedData();
    const db = await getDb();
    const [playerDocs, matchDocs] = await Promise.all([
      db.collection("players").find({}).toArray(),
      db
        .collection("matches")
        .find({
          status: { $in: ["completed", "live"] },
          playingSquad: { $exists: true, $ne: [] },
        })
        .project({ playingSquad: 1 })
        .toArray(),
    ]);
    const statsMap = aggregatePlayerMatchStats(
      matchDocs.map((m) => ({ ...(m as unknown as Match), _id: m._id.toString() }))
    );
    const mapped = playerDocs.map((d) =>
      attachStatsToPlayer(
        { ...(d as unknown as Player), _id: d._id.toString() },
        statsMap
      )
    );
    return sortPlayersList(mapped);
  } catch (err) {
    console.error("getPlayers fallback:", err);
    return sortPlayersList(FALLBACK_PLAYERS);
  }
}

export async function getPlayerById(idOrSlug: string): Promise<Player | null> {
  const normalized = idOrSlug.trim().toLowerCase();
  const seedMatch = FALLBACK_PLAYERS.find(
    (p) =>
      p._id === idOrSlug ||
      getPlayerSlug(p.name, p._id) === normalized
  );
  if (seedMatch) return seedMatch;

  try {
    await ensureSeedData();
    const db = await getDb();

    let foundPlayer: Player | null = null;
    if (ObjectId.isValid(idOrSlug)) {
      const doc = await db
        .collection("players")
        .findOne({ _id: new ObjectId(idOrSlug) });
      if (doc) {
        foundPlayer = {
          ...(doc as unknown as Player),
          _id: doc._id.toString(),
        };
      }
    }

    if (!foundPlayer) {
      const allDocs = await db.collection("players").find({}).toArray();
      const slugMatch = allDocs.find((d) => {
        const p = d as unknown as Player;
        return getPlayerSlug(p.name, d._id.toString()) === normalized;
      });
      if (slugMatch) {
        foundPlayer = {
          ...(slugMatch as unknown as Player),
          _id: slugMatch._id.toString(),
        };
      }
    }

    if (!foundPlayer) return null;

    const matchDocs = await db
      .collection("matches")
      .find({ status: "completed", playingSquad: { $exists: true, $ne: [] } })
      .project({ playingSquad: 1 })
      .toArray();
    const statsMap = aggregatePlayerMatchStats(
      matchDocs.map((m) => ({ ...(m as unknown as Match), _id: m._id.toString() }))
    );

    return attachStatsToPlayer(foundPlayer, statsMap);
  } catch (err) {
    console.error("getPlayerById fallback:", err);
    return null;
  }
}

export async function getMatches(): Promise<Match[]> {
  try {
    await ensureSeedData();
    const db = await getDb();
    const docs = await db
      .collection("matches")
      .find({})
      .sort({ matchDate: 1 })
      .toArray();
    return docs.map((d) => ({
      ...(d as unknown as Match),
      _id: d._id.toString(),
    }));
  } catch (err) {
    console.error("getMatches fallback:", err);
    return FALLBACK_MATCHES;
  }
}

export async function getMatchById(id: string): Promise<Match | null> {
  const seedMatch = FALLBACK_MATCHES.find((m) => m._id === id);
  if (seedMatch) return seedMatch;

  try {
    await ensureSeedData();
    const db = await getDb();
    if (!ObjectId.isValid(id)) return null;
    const doc = await db
      .collection("matches")
      .findOne({ _id: new ObjectId(id) });
    if (!doc) return null;
    return {
      ...(doc as unknown as Match),
      _id: doc._id.toString(),
    };
  } catch (err) {
    console.error("getMatchById fallback:", err);
    return null;
  }
}

export async function getGalleryImages(): Promise<GalleryImage[]> {
  try {
    await ensureSeedData();
    const db = await getDb();
    const docs = await db
      .collection("gallery")
      .find({})
      .sort({ year: -1, createdAt: -1 })
      .toArray();
    return docs.map((d) => ({
      ...(d as unknown as GalleryImage),
      _id: d._id.toString(),
    }));
  } catch (err) {
    console.error("getGalleryImages fallback:", err);
    return FALLBACK_GALLERY;
  }
}

const FALLBACK_MEMBERS: ClubMember[] = [
  {
    _id: "seed-mem1",
    serialNo: "PJG-001",
    fullName: "Md. Nurul Alam",
    membershipType: "Lifetime Member (আজীবন সদস্য)",
    tier: "president",
    designation: "President (সভাপতি)",
    status: "approved",
    photoUrl: "/images/gallery/image_5.png",
    createdAt: FALLBACK_NOW.toISOString(),
  },
  {
    _id: "seed-mem2",
    serialNo: "PJG-002",
    fullName: "Kamrul Hasan",
    membershipType: "Lifetime Member (আজীবন সদস্য)",
    tier: "committee",
    designation: "General Secretary (সাধারণ সম্পাদক)",
    status: "approved",
    photoUrl: "/images/gallery/image_2.png",
    createdAt: FALLBACK_NOW.toISOString(),
  },
];

export async function getApprovedMembers(): Promise<ClubMember[]> {
  try {
    await ensureSeedData();
    const db = await getDb();
    const docs = await db
      .collection("members")
      .find({ status: "approved" })
      .project({
        nidNumber: 0,
        mobileNumber: 0,
        fatherOrHusbandName: 0,
        motherName: 0,
        permanentAddress: 0,
        presentAddress: 0,
        dateOfBirth: 0,
      })
      .sort({ createdAt: 1 })
      .toArray();
    const mapped = docs.map((d) => ({
      ...(d as unknown as ClubMember),
      _id: d._id.toString(),
    }));
    return mapped.sort((a, b) =>
      (a.serialNo || "").localeCompare(b.serialNo || "", undefined, {
        numeric: true,
      })
    );
  } catch (err) {
    console.error("getApprovedMembers fallback:", err);
    return FALLBACK_MEMBERS;
  }
}

const PUBLIC_MEMBER_PROJECTION = {
  nidNumber: 0,
  mobileNumber: 0,
  fatherOrHusbandName: 0,
  motherName: 0,
  permanentAddress: 0,
  presentAddress: 0,
  dateOfBirth: 0,
} as const;

export async function getMemberById(
  idOrSlug: string
): Promise<ClubMember | null> {
  const normalized = idOrSlug.trim().toLowerCase();
  const seedMatch = FALLBACK_MEMBERS.find(
    (m) =>
      m._id === idOrSlug ||
      getMemberSlug(m.fullName, m._id) === normalized
  );
  if (seedMatch) return seedMatch;

  try {
    await ensureSeedData();
    const db = await getDb();

    if (ObjectId.isValid(idOrSlug)) {
      const doc = await db
        .collection("members")
        .findOne(
          { _id: new ObjectId(idOrSlug), status: "approved" },
          { projection: PUBLIC_MEMBER_PROJECTION }
        );
      if (doc) {
        return {
          ...(doc as unknown as ClubMember),
          _id: doc._id.toString(),
        };
      }
    }

    const allDocs = await db
      .collection("members")
      .find({ status: "approved" }, { projection: PUBLIC_MEMBER_PROJECTION })
      .toArray();
    const slugMatch = allDocs.find((d) => {
      const m = d as unknown as ClubMember;
      return getMemberSlug(m.fullName, d._id.toString()) === normalized;
    });
    if (slugMatch) {
      return {
        ...(slugMatch as unknown as ClubMember),
        _id: slugMatch._id.toString(),
      };
    }

    return null;
  } catch (err) {
    console.error("getMemberById fallback:", err);
    return null;
  }
}

export async function getAllMembersAdmin(): Promise<ClubMember[]> {
  try {
    await ensureSeedData();
    const db = await getDb();
    const docs = await db
      .collection("members")
      .find({})
      .sort({ status: -1, createdAt: -1 })
      .toArray();
    const mapped = docs.map((d) => ({
      ...(d as unknown as ClubMember),
      _id: d._id.toString(),
    }));
    return mapped.sort((a, b) =>
      (a.serialNo || "").localeCompare(b.serialNo || "", undefined, {
        numeric: true,
      })
    );
  } catch (err) {
    console.error("getAllMembersAdmin fallback:", err);
    return FALLBACK_MEMBERS;
  }
}

const FALLBACK_FIELDS: ClubField[] = [
  {
    _id: "seed-f1",
    name: "Bauria Golam Khalek Academy Field",
    tag: "Field 01 • Academy Ground",
    location: "Bauria, P.O. Moulovi Bazar, Sandwip-4300, Chattogram",
    mapUrl: "https://share.google/46P8P0aVz0vy5kHEM",
    sports: "Cricket, Football, Badminton & Seniors Walk",
    schedule: "06:00 AM – 10:00 PM Daily",
    ageTracks: "Kids (6–12) • Youth (13–19) • Adults (20–49) • Seniors (50+)",
    highlights:
      "Our primary home ground at Bauria Golam Khalek Academy hosting weekend matches, evening training, and community tournaments.",
    photos: [
      {
        url: "/images/hero-club-squad.jpg",
        caption: "Pragati Jubo Gosthi squad training on our home field",
        uploadedAt: FALLBACK_NOW.toISOString(),
      },
    ],
    createdAt: FALLBACK_NOW.toISOString(),
  },
  {
    _id: "seed-f2",
    name: "Mustafizur Rahman Degree College Field",
    tag: "Field 02 • College Ground",
    location:
      "Kuchiamora, Bauria Union, Sandwip-4300, Chattogram (P.O. Moulvi Bazar)",
    mapUrl: "https://maps.google.com/?q=Mustafizur+Rahman+Degree+College+Sandwip+Chattogram",
    sports: "Football, Cricket & Inter-Society Tournaments",
    schedule: "03:30 PM – 06:30 PM & Weekend Matches",
    ageTracks: "Youth (13–19) • Adults (20–49)",
    highlights:
      "Open college ground at Mustafizur Rahman Degree College (Est. 1988, EIIN: 104982) for full-field football, cricket, and athletic training.",
    photos: [
      {
        url: "/images/gallery/image_3.png",
        caption: "Full-field football & training sessions",
        uploadedAt: FALLBACK_NOW.toISOString(),
      },
    ],
    createdAt: FALLBACK_NOW.toISOString(),
  },
  {
    _id: "seed-f3",
    name: "Pragati Jubo Gosthi Club Room",
    nameBn: "প্রগতি যুব গোষ্ঠী ক্লাব রুম",
    tag: "Club Room • Clubhouse",
    tagBn: "ক্লাব রুম • ক্লাবহাউস",
    location: "Moulovi Bazar, Kuchiamora, Bauria, Sandwip, Chattogram",
    locationBn: "মৌলভী বাজার, কুচিয়ামোড়া, বাউরিয়া, সন্দ্বীপ, চট্টগ্রাম",
    mapUrl: "https://share.google/46P8P0aVz0vy5kHEM",
    sports: "Trophy Showcase, Indoor Games & Committee Meetings",
    sportsBn: "ট্রফি প্রদর্শনী, ইনডোর গেমস ও কমিটি মিটিং",
    schedule: "04:00 PM – 10:00 PM Daily",
    scheduleBn: "প্রতিদিন বিকাল ৪:০০ – রাত ১০:০০",
    ageTracks: "All Club Members, Players & Committee",
    ageTracksBn: "সকল ক্লাব সদস্য, খেলোয়াড় ও কমিটি",
    highlights:
      "Our official club room in Bauria — home to our trophy cabinet, indoor games, squad briefings, and community gatherings.",
    highlightsBn:
      "বাউরিয়ায় অবস্থিত আমাদের অফিসিয়াল ক্লাব রুম — ট্রফি সংগ্রহশালা, ইনডোর গেমস, স্কোয়াড মিটিং এবং সামাজিক আড্ডার কেন্দ্র।",
    photos: [
      {
        url: "/images/hero-club-squad.jpg",
        caption: "Pragati Jubo Gosthi Club Room & Members",
        uploadedAt: FALLBACK_NOW.toISOString(),
      },
    ],
    createdAt: FALLBACK_NOW.toISOString(),
  },
];

function fieldDisplayRank(f: ClubField): number {
  const label = `${f.tag || ""} ${f.name || ""}`.toLowerCase();
  if (label.includes("club room") || label.includes("clubhouse")) return 0;
  if (label.includes("field 01") || label.includes("golam khalek")) return 1;
  if (label.includes("field 02") || label.includes("mustafizur")) return 2;
  return 3;
}

export async function getFields(): Promise<ClubField[]> {
  try {
    await ensureSeedData();
    const db = await getDb();
    const docs = await db
      .collection("fields")
      .find({})
      .sort({ createdAt: 1 })
      .toArray();
    const mapped = docs.map((d) => ({
      ...(d as unknown as ClubField),
      _id: d._id.toString(),
    }));
    return mapped.sort((a, b) => fieldDisplayRank(a) - fieldDisplayRank(b));
  } catch (err) {
    console.error("getFields fallback:", err);
    return [...FALLBACK_FIELDS].sort(
      (a, b) => fieldDisplayRank(a) - fieldDisplayRank(b)
    );
  }
}

export async function getFacebookPosts(): Promise<FacebookPost[]> {
  try {
    await ensureSeedData();
    const db = await getDb();
    const docs = await db
      .collection("facebook_posts")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();
    return docs.map((d) => ({
      ...(d as unknown as FacebookPost),
      _id: d._id.toString(),
    }));
  } catch (err) {
    console.error("getFacebookPosts fallback:", err);
    return [];
  }
}

export async function getSquadBanner(): Promise<SquadBanner> {
  const fallback: SquadBanner = {
    imageUrl: "/images/hero-club-squad.jpg",
    caption: "Pragati Jubo Gosthi • Official Club Squad",
    captionBn: "প্রগতি যুব গোষ্ঠী • অফিসিয়াল ক্লাব স্কোয়াড",
  };
  try {
    await ensureSeedData();
    const db = await getDb();
    const doc = await db
      .collection("site_settings")
      .findOne({ key: "squad_banner" });
    if (!doc || !doc.imageUrl) return fallback;
    return {
      imageUrl: String(doc.imageUrl),
      caption: doc.caption ? String(doc.caption) : fallback.caption,
      captionBn: doc.captionBn ? String(doc.captionBn) : fallback.captionBn,
      updatedAt: doc.updatedAt ? String(doc.updatedAt) : undefined,
    };
  } catch (err) {
    console.error("getSquadBanner fallback:", err);
    return fallback;
  }
}
