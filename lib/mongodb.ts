import { MongoClient, Db } from "mongodb";
import type {
  Player,
  Match,
  GalleryImage,
  ClubMember,
  ClubField,
} from "./types";

const globalForMongo = globalThis as unknown as {
  _mongoClientPromise?: Promise<MongoClient>;
  _pjgSeeded?: boolean;
  _pjgSeedPromise?: Promise<void>;
};

function getClientPromise(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Please define MONGODB_URI in your environment variables.");
  }

  if (!globalForMongo._mongoClientPromise) {
    const client = new MongoClient(uri);
    globalForMongo._mongoClientPromise = client.connect();
  }
  return globalForMongo._mongoClientPromise;
}

export async function getDb(): Promise<Db> {
  const client = await getClientPromise();
  return client.db("pragati_jubo_gosthi");
}

export async function ensureSeedData(): Promise<void> {
  if (globalForMongo._pjgSeeded) return;
  if (!globalForMongo._pjgSeedPromise) {
    globalForMongo._pjgSeedPromise = runSeedOnce().finally(() => {
      globalForMongo._pjgSeedPromise = undefined;
    });
  }
  return globalForMongo._pjgSeedPromise;
}

async function runSeedOnce(): Promise<void> {
  if (globalForMongo._pjgSeeded) return;

  const db = await getDb();
  const playersCol = db.collection<Player>("players");
  const matchesCol = db.collection<Match>("matches");
  const galleryCol = db.collection<GalleryImage>("gallery");
  const membersCol = db.collection<ClubMember>("members");
  const fieldsCol = db.collection<ClubField>("fields");

  // Clean up any accidental duplicate seeded members from concurrent cold-starts
  for (const serial of ["PJG-001", "PJG-002", "PJG-003", "PJG-004"]) {
    const dupes = await membersCol
      .find({ serialNo: serial })
      .sort({ createdAt: 1 })
      .toArray();
    if (dupes.length > 1) {
      const idsToDelete = dupes.slice(1).map((d) => d._id);
      await membersCol.deleteMany({ _id: { $in: idsToDelete } });
    }
  }

  const [playerCount, matchCount, galleryCount, memberCount, fieldCount] =
    await Promise.all([
      playersCol.countDocuments(),
      matchesCol.countDocuments(),
      galleryCol.countDocuments(),
      membersCol.countDocuments(),
      fieldsCol.countDocuments(),
    ]);

  const now = new Date();
  const addDays = (days: number, hours = 16) => {
    const d = new Date(now);
    d.setDate(d.getDate() + days);
    d.setHours(hours, 0, 0, 0);
    return d.toISOString();
  };

  if (playerCount === 0) {
    await playersCol.insertMany([
      {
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
        createdAt: now.toISOString(),
      },
      {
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
        createdAt: now.toISOString(),
      },
      {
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
        createdAt: now.toISOString(),
      },
      {
        name: "Mehedi Hasan",
        jerseyNumber: 1,
        sport: "Cricket",
        role: "Wicketkeeper • Opening Batter",
        ageTrack: "Adults (20–49)",
        isCaptain: false,
        matchesPlayed: 71,
        highlights: "1,680 Runs • 52 Dismissals",
        bio: "Aggressive powerplay hitter and safe hands behind the stumps for Pragati XI.",
        photoUrl: "/images/gallery/image_5.png",
        createdAt: now.toISOString(),
      },
      {
        name: "Rafiul Karim",
        jerseyNumber: 23,
        sport: "Volleyball",
        role: "Outside Hitter",
        ageTrack: "Youth (13–19)",
        isCaptain: false,
        matchesPlayed: 29,
        highlights: "Best Spiker 2025",
        bio: "High-flying attacker anchoring our floodlit evening volleyball squad.",
        photoUrl: "/images/gallery/image_6.png",
        createdAt: now.toISOString(),
      },
      {
        name: "Anwar Hossain",
        jerseyNumber: 93,
        sport: "Hadudu",
        role: "Senior Heritage Anchor",
        ageTrack: "Seniors (50+)",
        isCaptain: true,
        matchesPlayed: 140,
        highlights: "Founding Squad Member • Est. 1993",
        bio: "Playing on Pragati grounds since the club's founding year in 1993. Leads our Seniors morning walking & traditional games club.",
        photoUrl: "/images/gallery/image_7.png",
        createdAt: now.toISOString(),
      },
    ]);
  }

  if (matchCount === 0) {
    await matchesCol.insertMany([
      {
        title: "Society Super Cup Quarterfinal",
        sport: "Cricket",
        opponent: "Town Strikers XI",
        venue: "Pragati Central Turf Ground",
        matchDate: addDays(5, 15),
        deadlineDate: addDays(3, 20),
        status: "upcoming",
        notes: "20-over floodlight fixture. Squad confirmation & jersey check closes on deadline.",
        createdAt: now.toISOString(),
      },
      {
        title: "Neighborhood 7-a-Side Derby",
        sport: "Football",
        opponent: "Greenfield United",
        venue: "Pragati North Pitch",
        matchDate: addDays(9, 17),
        deadlineDate: addDays(6, 18),
        status: "upcoming",
        notes: "Open for Youth & Adults squads. Report 45 minutes before kickoff.",
        createdAt: now.toISOString(),
      },
      {
        title: "Winter Floodlight Doubles",
        sport: "Badminton",
        opponent: "Shantinagar Shuttlers",
        venue: "Pragati Court B (Covered)",
        matchDate: addDays(14, 19),
        deadlineDate: addDays(10, 21),
        status: "upcoming",
        notes: "Pairs registration closes on deadline. Feather shuttles provided by club.",
        createdAt: now.toISOString(),
      },
      {
        title: "District Cricket Championship Final",
        sport: "Cricket",
        opponent: "Metro Challengers",
        venue: "Pragati Central Turf Ground",
        matchDate: addDays(-12, 14),
        deadlineDate: addDays(-15, 18),
        status: "completed",
        scoreSummary: "Pragati XI 178/4 (19.2) def. Metro Challengers 174/8 (20)",
        resultBadge: "Won by 6 Wickets",
        notes: "Tariqul Islam scored 68* off 41 balls.",
        createdAt: now.toISOString(),
      },
      {
        title: "Victory Day Football Friendly",
        sport: "Football",
        opponent: "East End Rovers",
        venue: "Pragati North Pitch",
        matchDate: addDays(-25, 16),
        deadlineDate: addDays(-28, 18),
        status: "completed",
        scoreSummary: "Pragati FC 3 – 1 East End Rovers",
        resultBadge: "Won 3–1",
        notes: "Brace by Nafis Rahman in front of 300+ society spectators.",
        createdAt: now.toISOString(),
      },
    ]);
  }

  // Ensure the 2 Rahamatpur T10 Tournament matches are scheduled idempotently
  const t10Fixtures: Omit<Match, "_id">[] = [
    {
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
      createdAt: now.toISOString(),
    },
    {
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
      createdAt: now.toISOString(),
    },
  ];
  for (const fixture of t10Fixtures) {
    const existing = await matchesCol.findOne({
      opponent: fixture.opponent,
      venue: fixture.venue,
    });
    if (!existing) {
      await matchesCol.insertOne(fixture);
    }
  }

  if (galleryCount === 0) {
    await galleryCol.insertMany([
      {
        title: "District Cricket Championship Trophy Lift",
        caption: "Pragati XI celebrating the 2025 District Cricket Championship under the home pavilion.",
        event: "District Championship",
        year: 2025,
        sport: "Cricket",
        imageUrl: "/images/gallery/image_1.png",
        createdAt: now.toISOString(),
      },
      {
        title: "Saturday Morning Turf Session",
        caption: "All-ages cricket net practice with Kids (6–12) and Senior mentors side by side.",
        event: "Weekend Open Play",
        year: 2025,
        sport: "Cricket",
        imageUrl: "/images/gallery/image_2.png",
        createdAt: now.toISOString(),
      },
      {
        title: "Monsoon Cup Kickoff",
        caption: "Floodlit 7-a-side action on the North Pitch during the annual society derby.",
        event: "Monsoon Cup",
        year: 2024,
        sport: "Football",
        imageUrl: "/images/gallery/image_3.png",
        createdAt: now.toISOString(),
      },
      {
        title: "Winter Badminton Knockout",
        caption: "Packed sidelines cheering on our Youth doubles pair at Court B.",
        event: "Winter Floodlight",
        year: 2024,
        sport: "Badminton",
        imageUrl: "/images/gallery/image_4.png",
        createdAt: now.toISOString(),
      },
      {
        title: "Club Heritage Reunion",
        caption: "Founding members from 1993 sharing stories with the current Youth squad.",
        event: "Founders Day",
        year: 2023,
        sport: "Multi-Sport",
        imageUrl: "/images/gallery/image_5.png",
        createdAt: now.toISOString(),
      },
      {
        title: "Evening Volleyball Finals",
        caption: "Match point spike during the neighborhood volleyball tournament.",
        event: "Neighborhood Cup",
        year: 2023,
        sport: "Volleyball",
        imageUrl: "/images/gallery/image_6.png",
        createdAt: now.toISOString(),
      },
      {
        title: "Traditional Hadudu Showcase",
        caption: "Keeping neighborhood heritage alive during the annual club festival.",
        event: "Heritage Mela",
        year: 2022,
        sport: "Hadudu",
        imageUrl: "/images/gallery/image_7.png",
        createdAt: now.toISOString(),
      },
    ]);
  }

  if (memberCount === 0) {
    await membersCol.insertMany([
      {
        serialNo: "PJG-001",
        fullName: "Md. Nurul Alam",
        membershipType: "Lifetime Member (আজীবন সদস্য)",
        feeAmount: "500",
        tier: "president",
        designation: "President (সভাপতি)",
        status: "approved",
        photoUrl: "/images/gallery/image_5.png",
        createdAt: now.toISOString(),
      },
      {
        serialNo: "PJG-002",
        fullName: "Kamrul Hasan",
        membershipType: "Lifetime Member (আজীবন সদস্য)",
        feeAmount: "500",
        tier: "committee",
        designation: "General Secretary (সাধারণ সম্পাদক)",
        status: "approved",
        photoUrl: "/images/gallery/image_2.png",
        createdAt: now.toISOString(),
      },
      {
        serialNo: "PJG-003",
        fullName: "Saiful Islam",
        membershipType: "Lifetime Member (আজীবন সদস্য)",
        feeAmount: "500",
        tier: "committee",
        designation: "Sports Secretary (ক্রীড়া সম্পাদক)",
        status: "approved",
        photoUrl: "/images/gallery/image_3.png",
        createdAt: now.toISOString(),
      },
      {
        serialNo: "PJG-004",
        fullName: "Ahsanun Nabi Robin",
        membershipType: "Lifetime Member (আজীবন সদস্য)",
        feeAmount: "500",
        tier: "member",
        designation: "Lifetime Member (আজীবন সদস্য)",
        status: "approved",
        photoUrl: "/images/gallery/image_4.png",
        createdAt: now.toISOString(),
      },
    ]);
  }

  // Update legacy Field 01 & add Bangla translations to seeded fields
  await fieldsCol.updateMany(
    {
      $or: [
        { name: "Pragati Home Turf Ground" },
        { name: "Bauria Golam Khalek Academy Field" },
      ],
    },
    {
      $set: {
        name: "Bauria Golam Khalek Academy Field",
        nameBn: "বাউরিয়া গোলাম খালেক একাডেমি মাঠ",
        tag: "Field 01 • Academy Ground",
        tagBn: "মাঠ ০১ • একাডেমি মাঠ",
        location: "Bauria, P.O. Moulovi Bazar, Sandwip-4300, Chattogram",
        locationBn: "বাউরিয়া, ডাকঘর: মৌলভী বাজার, সন্দ্বীপ-৪৩০০, চট্টগ্রাম",
        sports: "Cricket, Football, Badminton & Seniors Walk",
        sportsBn: "ক্রিকেট, ফুটবল, ব্যাডমিন্টন ও প্রবীণদের হাঁটা",
        schedule: "06:00 AM – 10:00 PM Daily",
        scheduleBn: "প্রতিদিন সকাল ৬:০০ – রাত ১০:০০",
        ageTracks:
          "Kids (6–12) • Youth (13–19) • Adults (20–49) • Seniors (50+)",
        ageTracksBn:
          "শিশু (৬–১২) • যুব (১৩–১৯) • প্রাপ্তবয়স্ক (২০–৪৯) • প্রবীণ (৫০+)",
        highlights:
          "Our primary home ground at Bauria Golam Khalek Academy hosting weekend matches, evening training, and community tournaments.",
        highlightsBn:
          "বাউরিয়া গোলাম খালেক একাডেমিতে আমাদের প্রধান মাঠ — সাপ্তাহিক খেলা, সন্ধ্যার অনুশীলন এবং সামাজিক টুর্নামেন্টের কেন্দ্র।",
      },
    }
  );

  await fieldsCol.updateMany(
    { name: "Mustafizur Rahman Degree College Field" },
    {
      $set: {
        nameBn: "মুস্তাফিজুর রহমান ডিগ্রি কলেজ মাঠ",
        tagBn: "মাঠ ০২ • কলেজ মাঠ",
        locationBn:
          "কুচিয়ামোড়া, বাউরিয়া ইউনিয়ন, সন্দ্বীপ-৪৩০০, চট্টগ্রাম (ডাকঘর: মৌলভী বাজার)",
        sportsBn: "ফুটবল, ক্রিকেট ও আন্তঃসমাজ টুর্নামেন্ট",
        scheduleBn: "বিকাল ৩:৩০ – সন্ধ্যা ৬:৩০ ও সাপ্তাহিক খেলা",
        ageTracksBn: "যুব (১৩–১৯) • প্রাপ্তবয়স্ক (২০–৪৯)",
        highlightsBn:
          "মুস্তাফিজুর রহমান ডিগ্রি কলেজ (স্থাপিত ১৯৮৮, EIIN: 104982)-এর উন্মুক্ত মাঠ — পূর্ণ মাঠের ফুটবল, ক্রিকেট ও অ্যাথলেটিক অনুশীলনের জন্য।",
      },
    }
  );

  for (const fieldTag of [
    "Field 01 • Academy Ground",
    "Field 02 • College Ground",
    "Club Room • Clubhouse",
  ]) {
    const dupes = await fieldsCol
      .find({ tag: fieldTag })
      .sort({ createdAt: 1 })
      .toArray();
    if (dupes.length > 1) {
      const idsToDelete = dupes.slice(1).map((d) => d._id);
      await fieldsCol.deleteMany({ _id: { $in: idsToDelete } });
    }
  }

  const clubRoomExists = await fieldsCol.findOne({
    tag: "Club Room • Clubhouse",
  });
  if (!clubRoomExists) {
    await fieldsCol.insertOne({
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
          uploadedAt: now.toISOString(),
        },
      ],
      createdAt: new Date(now.getTime() + 1000).toISOString(),
    });
  }

  if (fieldCount === 0) {
    await fieldsCol.insertMany([
      {
        name: "Bauria Golam Khalek Academy Field",
        tag: "Field 01 • Academy Ground",
        location: "Bauria, P.O. Moulovi Bazar, Sandwip-4300, Chattogram",
        mapUrl: "https://share.google/46P8P0aVz0vy5kHEM",
        sports: "Cricket, Football, Badminton & Seniors Walk",
        schedule: "06:00 AM – 10:00 PM Daily",
        ageTracks:
          "Kids (6–12) • Youth (13–19) • Adults (20–49) • Seniors (50+)",
        highlights:
          "Our primary home ground at Bauria Golam Khalek Academy hosting weekend matches, evening training, and community tournaments.",
        photos: [
          {
            url: "/images/hero-club-squad.jpg",
            caption: "Pragati Jubo Gosthi squad training on our home field",
            uploadedAt: now.toISOString(),
          },
        ],
        createdAt: now.toISOString(),
      },
      {
        name: "Mustafizur Rahman Degree College Field",
        tag: "Field 02 • College Ground",
        location:
          "Kuchiamora, Bauria Union, Sandwip-4300, Chattogram (P.O. Moulvi Bazar)",
        mapUrl:
          "https://maps.google.com/?q=Mustafizur+Rahman+Degree+College+Sandwip+Chattogram",
        sports: "Football, Cricket & Inter-Society Tournaments",
        schedule: "03:30 PM – 06:30 PM & Weekend Matches",
        ageTracks: "Youth (13–19) • Adults (20–49)",
        highlights:
          "Open college ground at Mustafizur Rahman Degree College (Est. 1988, EIIN: 104982) for full-field football, cricket, and athletic training.",
        photos: [
          {
            url: "/images/gallery/image_3.png",
            caption: "Full-field football & training sessions",
            uploadedAt: now.toISOString(),
          },
        ],
        createdAt: now.toISOString(),
      },
    ]);
  }

  globalForMongo._pjgSeeded = true;
}
