"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  CalendarPlus,
  CheckCircle2,
  Crown,
  Globe,
  ImagePlus,
  Lock,
  LogOut,
  MapPin,
  Pencil,
  Trash2,
  Trophy,
  UserPlus,
  Users,
} from "lucide-react";
import { compressImageFile, formatBytes } from "@/lib/compressImage";
import {
  computeChaseSummary,
  computeManOfTheMatch,
  computeMatchOutcome,
  groupBallsIntoOvers,
  isFreeHitNext,
} from "@/lib/overUtils";
import {
  computePlayerAnalysis,
  computeTeamAnalysis,
} from "@/lib/matchAnalysis";
import { useLanguage } from "./LanguageProvider";
import type {
  AgeTrack,
  ClubField,
  ClubMember,
  FacebookPost,
  FacebookPostType,
  GalleryImage,
  Match,
  MatchPlayerStat,
  MemberTier,
  OpponentClub,
  Player,
  SportCategory,
  SquadBanner,
} from "@/lib/types";

const SPORTS: SportCategory[] = [
  "Cricket",
  "Football",
  "Badminton",
  "Volleyball",
  "Hadudu",
  "Multi-Sport",
];

const AGE_TRACKS: AgeTrack[] = [
  "Kids (6–12)",
  "Youth (13–19)",
  "Adults (20–49)",
  "Seniors (50+)",
];

const ROLE_PRESETS: Record<
  SportCategory,
  { en: string; bn: string }[]
> = {
  Cricket: [
    { en: "All-Rounder", bn: "অল-রাউন্ডার" },
    { en: "Batsman", bn: "ব্যাটসম্যান" },
    { en: "Bowler", bn: "বোলার" },
    { en: "Wicketkeeper", bn: "উইকেটরক্ষক" },
    { en: "Opening Batter", bn: "ওপেনিং ব্যাটার" },
    { en: "Fast Bowler", bn: "ফাস্ট বোলার" },
    { en: "Spin Bowler", bn: "স্পিন বোলার" },
  ],
  Football: [
    { en: "Striker", bn: "স্ট্রাইকার" },
    { en: "Midfielder", bn: "মিডফিল্ডার" },
    { en: "Defender", bn: "ডিফেন্ডার" },
    { en: "Goalkeeper", bn: "গোলরক্ষক" },
    { en: "Winger", bn: "উইঙ্গার" },
  ],
  Badminton: [
    { en: "Singles Specialist", bn: "সিঙ্গেলস স্পেশালিস্ট" },
    { en: "Doubles Specialist", bn: "ডাবলস স্পেশালিস্ট" },
    { en: "All-Round Player", bn: "অল-রাউন্ড খেলোয়াড়" },
  ],
  Volleyball: [
    { en: "Outside Hitter", bn: "আউটসাইড হিটার" },
    { en: "Setter", bn: "সেটার" },
    { en: "Middle Blocker", bn: "মিডল ব্লকার" },
    { en: "Libero", bn: "লিবেরো" },
  ],
  Hadudu: [
    { en: "Raider", bn: "রেইডার" },
    { en: "Defender", bn: "ডিফেন্ডার" },
    { en: "All-Rounder", bn: "অল-রাউন্ডার" },
  ],
  "Multi-Sport": [
    { en: "All-Rounder", bn: "অল-রাউন্ডার" },
    { en: "Team Captain", bn: "দলের অধিনায়ক" },
    { en: "Utility Player", bn: "ইউটিলিটি খেলোয়াড়" },
  ],
};

interface AdminDashboardClientProps {
  initialAuthenticated: boolean;
  initialPlayers: Player[];
  initialMatches: Match[];
  initialGallery: GalleryImage[];
  initialMembers: ClubMember[];
  initialFields: ClubField[];
  initialFacebookPosts: FacebookPost[];
  initialSquadBanner?: SquadBanner;
}

export default function AdminDashboardClient({
  initialAuthenticated,
  initialPlayers,
  initialMatches,
  initialGallery,
  initialMembers,
  initialFields,
  initialFacebookPosts,
  initialSquadBanner,
}: AdminDashboardClientProps) {
  const { t } = useLanguage();
  const [authed, setAuthed] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState<
    "gallery" | "matches" | "players" | "members" | "fields" | "facebook"
  >("gallery");

  // Full Squad Banner state
  const [squadBanner, setSquadBanner] = useState<SquadBanner>(
    initialSquadBanner || {
      imageUrl: "/images/hero-club-squad.jpg",
      caption: "Pragati Jubo Gosthi • Official Club Squad",
      captionBn: "প্রগতি যুব গোষ্ঠী • অফিসিয়াল ক্লাব স্কোয়াড",
    }
  );
  const [squadCaption, setSquadCaption] = useState(
    initialSquadBanner?.caption || "Pragati Jubo Gosthi • Official Club Squad"
  );
  const [squadCaptionBn, setSquadCaptionBn] = useState(
    initialSquadBanner?.captionBn || "প্রগতি যুব গোষ্ঠী • অফিসিয়াল ক্লাব স্কোয়াড"
  );
  const [squadFile, setSquadFile] = useState<File | null>(null);
  const [squadCompressInfo, setSquadCompressInfo] = useState("");
  const [squadSaving, setSquadSaving] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tParam = params.get("tab");
    if (
      tParam === "gallery" ||
      tParam === "matches" ||
      tParam === "players" ||
      tParam === "members" ||
      tParam === "fields" ||
      tParam === "facebook"
    ) {
      queueMicrotask(() => setTab(tParam));
    }
  }, []);
  const [statusMsg, setStatusMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const [players, setPlayers] = useState<Player[]>(initialPlayers);
  const [matches, setMatches] = useState<Match[]>(initialMatches);
  const [gallery, setGallery] = useState<GalleryImage[]>(initialGallery);
  const [members, setMembers] = useState<ClubMember[]>(initialMembers);
  const [fields, setFields] = useState<ClubField[]>(initialFields);
  const [facebookPosts, setFacebookPosts] =
    useState<FacebookPost[]>(initialFacebookPosts);

  // Featured Facebook post form state
  const [fbUrl, setFbUrl] = useState("");
  const [fbTitle, setFbTitle] = useState("");
  const [fbTitleBn, setFbTitleBn] = useState("");
  const [fbType, setFbType] = useState<FacebookPostType>("post");
  const [fbDateLabel, setFbDateLabel] = useState("");
  const [fbSaving, setFbSaving] = useState(false);
  const [editingFbId, setEditingFbId] = useState<string | null>(null);

  // Field photo upload state
  const [selectedFieldId, setSelectedFieldId] = useState<string>(
    initialFields[0]?._id || ""
  );
  const [fieldPhotoCaption, setFieldPhotoCaption] = useState("");
  const [fieldPhotoFiles, setFieldPhotoFiles] = useState<File[]>([]);
  const [fieldCompressInfo, setFieldCompressInfo] = useState("");
  const [fieldUploading, setFieldUploading] = useState(false);

  // Member / Committee form state
  const [memName, setMemName] = useState("");
  const [memNameBn, setMemNameBn] = useState("");
  const [memTier, setMemTier] = useState<MemberTier>("committee");
  const [memDesignation, setMemDesignation] = useState("");
  const [memDesignationBn, setMemDesignationBn] = useState("");
  const [memType, setMemType] = useState<
    "Lifetime Member (আজীবন সদস্য)" | "General Member (সাধারণ সদস্য)"
  >("Lifetime Member (আজীবন সদস্য)");
  const [memBio, setMemBio] = useState("");
  const [memFacebookUrl, setMemFacebookUrl] = useState("");
  const [memWhatsappUrl, setMemWhatsappUrl] = useState("");
  const [memFile, setMemFile] = useState<File | null>(null);
  const [memCompressInfo, setMemCompressInfo] = useState("");
  const [memSubmitting, setMemSubmitting] = useState(false);
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);

  // Gallery upload state
  const [gTitle, setGTitle] = useState("");
  const [gTitleBn, setGTitleBn] = useState("");
  const [gEvent, setGEvent] = useState("");
  const [gYear, setGYear] = useState(String(new Date().getFullYear()));
  const [gSport, setGSport] = useState<SportCategory>("Cricket");
  const [gCaption, setGCaption] = useState("");
  const [gFiles, setGFiles] = useState<File[]>([]);
  const [gCompressInfo, setGCompressInfo] = useState<string>("");
  const [gExistingUrls, setGExistingUrls] = useState<string[]>([]);
  const [gSubmitting, setGSubmitting] = useState(false);
  const [editingGalleryId, setEditingGalleryId] = useState<string | null>(null);

  // Match form state
  const [mTitle, setMTitle] = useState("");
  const [mTitleBn, setMTitleBn] = useState("");
  const [mSport, setMSport] = useState<SportCategory>("Cricket");
  const [mOpponent, setMOpponent] = useState("");
  const [mOpponentBn, setMOpponentBn] = useState("");
  const [mOpponentLogoUrl, setMOpponentLogoUrl] = useState("");
  const [mOpponentLogoFile, setMOpponentLogoFile] = useState<File | null>(null);
  const [mVenue, setMVenue] = useState("Bauria Golam Khalek Academy Field");
  const [mDate, setMDate] = useState("");
  const [mTotalOvers, setMTotalOvers] = useState("10");
  const [mNotes, setMNotes] = useState("");
  const [mPlayingSquad, setMPlayingSquad] = useState<MatchPlayerStat[]>([]);
  const [mOppSquad, setMOppSquad] = useState<MatchPlayerStat[]>([]);
  const [mOppPlayerInput, setMOppPlayerInput] = useState("");
  const [opponentClubs, setOpponentClubs] = useState<OpponentClub[]>([]);
  const [selectedSavedClubId, setSelectedSavedClubId] = useState("");
  const [mSubmitting, setMSubmitting] = useState(false);
  const [editingMatchId, setEditingMatchId] = useState<string | null>(null);

  // Complete / Live match Scorecard inline state
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [scoreSummary, setScoreSummary] = useState("");
  const [resultBadge, setResultBadge] = useState("");
  const [liveTeamScore, setLiveTeamScore] = useState("");
  const [liveTeamOvers, setLiveTeamOvers] = useState("");
  const [liveTeamExtras, setLiveTeamExtras] = useState("0");
  const [liveOppScore, setLiveOppScore] = useState("");
  const [liveOppOvers, setLiveOppOvers] = useState("");
  const [liveOppExtras, setLiveOppExtras] = useState("0");
  const [liveTossInfo, setLiveTossInfo] = useState("");
  const [liveNote, setLiveNote] = useState("");
  const [liveStreamUrl, setLiveStreamUrl] = useState("");
  const [liveTotalOvers, setLiveTotalOvers] = useState("");
  const [liveBattingTeam, setLiveBattingTeam] = useState<"pragati" | "opponent">("pragati");
  const [liveStrikerId, setLiveStrikerId] = useState("");
  const [liveNonStrikerId, setLiveNonStrikerId] = useState("");
  const [liveBowlerId, setLiveBowlerId] = useState("");
  const [liveRecentBalls, setLiveRecentBalls] = useState<string[]>([]);
  const [liveSyncState, setLiveSyncState] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const [overJustEnded, setOverJustEnded] = useState(false);
  const [lastOverBowlerId, setLastOverBowlerId] = useState("");
  const [extraDrawer, setExtraDrawer] = useState<
    null | "wd" | "nb" | "bye" | "out" | "wicket"
  >(null);
  const [wicketFielderId, setWicketFielderId] = useState("");
  const [roFielderId, setRoFielderId] = useState("");
  const [scorerSubTab, setScorerSubTab] = useState<
    "scorer" | "squad" | "analysis" | "info"
  >("scorer");
  const [liveUndoStack, setLiveUndoStack] = useState<
    Array<{
      teamScore: string;
      teamOvers: string;
      teamExtras: string;
      oppScore: string;
      oppOvers: string;
      oppExtras: string;
      strikerId: string;
      nonStrikerId: string;
      bowlerId: string;
      recentBalls: string[];
      squad: MatchPlayerStat[];
      oppSquad: MatchPlayerStat[];
    }>
  >([]);
  const [completingSquad, setCompletingSquad] = useState<MatchPlayerStat[]>([]);
  const [completingOppSquad, setCompletingOppSquad] = useState<MatchPlayerStat[]>([]);
  const [newOppPlayerName, setNewOppPlayerName] = useState("");

  // Player form state
  const [pName, setPName] = useState("");
  const [pNameBn, setPNameBn] = useState("");
  const [pJersey, setPJersey] = useState("");
  const [pSport, setPSport] = useState<SportCategory>("Cricket");
  const [pRole, setPRole] = useState("");
  const [pRoleBn, setPRoleBn] = useState("");
  const [pAgeTrack, setPAgeTrack] = useState<AgeTrack>("Adults (20–49)");
  const [pIsCaptain, setPIsCaptain] = useState(false);
  const [pIsLegend, setPIsLegend] = useState(false);
  const [pMatches, setPMatches] = useState("0");
  const [pBaseRuns, setPBaseRuns] = useState("0");
  const [pBaseWickets, setPBaseWickets] = useState("0");
  const [pBaseCatches, setPBaseCatches] = useState("0");
  const [pBaseRunOuts, setPBaseRunOuts] = useState("0");
  const [pBaseGoals, setPBaseGoals] = useState("0");
  const [pBaseAssists, setPBaseAssists] = useState("0");
  const [pBaseMotm, setPBaseMotm] = useState("0");
  const [pJoinedYear, setPJoinedYear] = useState(
    String(new Date().getFullYear())
  );
  const [pHighlights, setPHighlights] = useState("");
  const [pBio, setPBio] = useState("");
  const [pFacebookUrl, setPFacebookUrl] = useState("");
  const [pWhatsappUrl, setPWhatsappUrl] = useState("");
  const [pFile, setPFile] = useState<File | null>(null);
  const [pCompressInfo, setPCompressInfo] = useState<string>("");
  const [pSubmitting, setPSubmitting] = useState(false);
  const [editingPlayerId, setEditingPlayerId] = useState<string | null>(null);

  useEffect(() => {
    if (!authed) return;
    fetch("/api/opponent-clubs")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.clubs) setOpponentClubs(data.clubs);
      })
      .catch(() => {});
  }, [authed]);

  const saveOpponentClubProfile = async (
    name: string,
    nameBn?: string,
    logoUrl?: string,
    squadList: MatchPlayerStat[] = []
  ) => {
    if (!name.trim()) return;
    try {
      const res = await fetch("/api/opponent-clubs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          nameBn: nameBn?.trim() || undefined,
          logoUrl: logoUrl?.trim() || undefined,
          players: squadList.map((p) => ({
            name: p.playerName,
            jerseyNumber: p.jerseyNumber,
          })),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.club) {
          setOpponentClubs((prev) => {
            const exists = prev.some((c) => c._id === data.club._id);
            const next = exists
              ? prev.map((c) => (c._id === data.club._id ? data.club : c))
              : [...prev, data.club];
            return next.sort((a, b) => a.name.localeCompare(b.name));
          });
        }
      }
    } catch {
      // Non-blocking
    }
  };

  const notify = (type: "ok" | "err", text: string) => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg(null), 5000);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = await res.json();
        setAuthError(data.error || "Invalid password.");
        return;
      }
      setAuthed(true);
      setPassword("");
      const [pRes, mRes, gRes, memRes, fRes] = await Promise.all([
        fetch("/api/players"),
        fetch("/api/matches"),
        fetch("/api/gallery"),
        fetch("/api/members"),
        fetch("/api/fields"),
      ]);
      if (pRes.ok) setPlayers((await pRes.json()).players || []);
      if (mRes.ok) setMatches((await mRes.json()).matches || []);
      if (gRes.ok) setGallery((await gRes.json()).images || []);
      if (memRes.ok) setMembers((await memRes.json()).members || []);
      if (fRes.ok) {
        const loadedFields = (await fRes.json()).fields || [];
        setFields(loadedFields);
        if (loadedFields[0]?._id) setSelectedFieldId(loadedFields[0]._id);
      }
    } catch {
      setAuthError("Network error while logging in.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAuthed(false);
  };

  const uploadFile = async (file: File, folder: string) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", folder);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Image upload failed");
    }
    return (await res.json()) as { url: string; publicId: string };
  };

  const handleSelectGalleryFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) {
      setGFiles([]);
      setGCompressInfo("");
      return;
    }
    const picked = Array.from(fileList).slice(0, 15);
    const results = await Promise.all(
      picked.map((f) =>
        compressImageFile(f, { maxDimension: 1280, quality: 0.78 })
      )
    );
    const origTotal = results.reduce((s, r) => s + r.originalBytes, 0);
    const compTotal = results.reduce((s, r) => s + r.compressedBytes, 0);
    setGFiles(results.map((r) => r.file));
    setGCompressInfo(
      `${results.length} image(s) ready: ${formatBytes(origTotal)} → ${formatBytes(compTotal)}`
    );
  };

  const handleSelectPlayerFile = async (file: File | null) => {
    if (!file) {
      setPFile(null);
      setPCompressInfo("");
      return;
    }
    const res = await compressImageFile(file, {
      maxDimension: 900,
      quality: 0.8,
    });
    setPFile(res.file);
    setPCompressInfo(
      `Compressed: ${formatBytes(res.originalBytes)} → ${formatBytes(res.compressedBytes)}`
    );
  };

  const startEditGallery = (item: GalleryImage) => {
    setEditingGalleryId(item._id || null);
    setGTitle(item.title || "");
    setGTitleBn(item.titleBn || "");
    setGEvent(item.event || "");
    setGYear(String(item.year || new Date().getFullYear()));
    setGSport(item.sport || "Cricket");
    setGCaption(item.caption || "");
    setGExistingUrls(
      item.imageUrls && item.imageUrls.length > 0
        ? item.imageUrls
        : item.imageUrl
        ? [item.imageUrl]
        : []
    );
    setGFiles([]);
    setGCompressInfo("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEditGallery = () => {
    setEditingGalleryId(null);
    setGTitle("");
    setGTitleBn("");
    setGEvent("");
    setGCaption("");
    setGExistingUrls([]);
    setGFiles([]);
    setGCompressInfo("");
  };

  const handleGallerySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGalleryId && gFiles.length === 0) {
      notify("err", "Please select 1 to 15 image files to upload.");
      return;
    }
    if (editingGalleryId && gExistingUrls.length === 0 && gFiles.length === 0) {
      notify("err", "Keep at least 1 photo or upload a new one.");
      return;
    }
    setGSubmitting(true);
    try {
      if (editingGalleryId) {
        const uploadedUrls: string[] = [];
        if (gFiles.length > 0) {
          for (const f of gFiles) {
            const uploaded = await uploadFile(f, "gallery");
            uploadedUrls.push(uploaded.url);
          }
        }
        const finalUrls = [...gExistingUrls, ...uploadedUrls];
        const res = await fetch(`/api/gallery/${editingGalleryId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: gTitle,
            titleBn: gTitleBn,
            event: gEvent || "Club Archive",
            year: Number(gYear) || new Date().getFullYear(),
            sport: gSport,
            caption: gCaption,
            imageUrls: finalUrls,
          }),
        });
        if (!res.ok) throw new Error("Failed to update gallery entry.");
        const data = await res.json();
        setGallery((prev) =>
          prev.map((item) =>
            item._id === editingGalleryId ? data.image : item
          )
        );
        cancelEditGallery();
        notify("ok", "Gallery item updated!");
        return;
      }

      const uploadedItems: { url: string; publicId?: string }[] = [];
      for (const f of gFiles) {
        const uploaded = await uploadFile(f, "gallery");
        uploadedItems.push(uploaded);
      }

      const res = await fetch("/api/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: gTitle,
          titleBn: gTitleBn || "",
          event: gEvent || "Club Archive",
          year: Number(gYear) || new Date().getFullYear(),
          sport: gSport,
          caption: gCaption,
          imageUrl: uploadedItems[0].url,
          imageUrls: uploadedItems.map((u) => u.url),
          publicId: uploadedItems[0].publicId,
        }),
      });
      if (!res.ok) throw new Error("Failed to save gallery entry.");
      const data = await res.json();
      setGallery((prev) => [data.image, ...prev]);
      setGTitle("");
      setGTitleBn("");
      setGEvent("");
      setGCaption("");
      setGFiles([]);
      setGCompressInfo("");
      notify(
        "ok",
        `Saved 1 memory post with ${uploadedItems.length} photo(s)!`
      );
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setGSubmitting(false);
    }
  };

  const handleDeleteGallery = async (id: string) => {
    const res = await fetch(`/api/gallery/${id}`, { method: "DELETE" });
    if (res.ok) {
      setGallery((prev) => prev.filter((item) => item._id !== id));
      notify("ok", "Gallery image removed.");
    } else {
      notify("err", "Failed to delete gallery image.");
    }
  };

  const toLocalDateTimeInput = (iso?: string) => {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
      d.getHours()
    )}:${pad(d.getMinutes())}`;
  };

  const startEditMatch = (m: Match) => {
    setEditingMatchId(m._id || null);
    setMTitle(m.title || "");
    setMTitleBn(m.titleBn || "");
    setMSport(m.sport || "Cricket");
    setMOpponent(m.opponent || "");
    setMOpponentBn(m.opponentBn || "");
    setMOpponentLogoUrl(m.opponentLogoUrl || "");
    setMOpponentLogoFile(null);
    setMVenue(m.venue || "Bauria Golam Khalek Academy Field");
    setMDate(toLocalDateTimeInput(m.matchDate));
    setMTotalOvers(m.totalOvers ? String(m.totalOvers) : "10");
    setMNotes(m.notes || "");
    setMPlayingSquad(m.playingSquad || []);
    setMOppSquad(m.opponentSquad || []);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEditMatch = () => {
    setEditingMatchId(null);
    setMTitle("");
    setMTitleBn("");
    setMOpponent("");
    setMOpponentBn("");
    setMOpponentLogoUrl("");
    setMOpponentLogoFile(null);
    setMDate("");
    setMTotalOvers("10");
    setMNotes("");
    setMPlayingSquad([]);
  };

  const togglePlayerInMatchSquad = (p: Player) => {
    if (!p._id) return;
    setMPlayingSquad((prev) => {
      const exists = prev.some((item) => item.playerId === p._id);
      if (exists) {
        return prev.filter((item) => item.playerId !== p._id);
      }
      return [
        ...prev,
        {
          playerId: p._id!,
          playerName: p.name,
          jerseyNumber: p.jerseyNumber,
          runs: 0,
          wickets: 0,
          catches: 0,
          goals: 0,
          assists: 0,
          isMotm: false,
        },
      ];
    });
  };

  const handleMatchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMSubmitting(true);
    try {
      let opponentLogoUrl = mOpponentLogoUrl;
      if (mOpponentLogoFile) {
        const compressed = await compressImageFile(mOpponentLogoFile, {
          maxDimension: 400,
          quality: 0.8,
        });
        const uploaded = await uploadFile(compressed.file, "matches");
        opponentLogoUrl = uploaded.url;
      }

      if (editingMatchId) {
        const res = await fetch(`/api/matches/${editingMatchId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: mTitle,
            titleBn: mTitleBn,
            sport: mSport,
            opponent: mOpponent,
            opponentBn: mOpponentBn,
            opponentLogoUrl,
            venue: mVenue,
            matchDate: mDate,
            deadlineDate: mDate,
            totalOvers:
              mSport === "Cricket" && Number(mTotalOvers) > 0
                ? Number(mTotalOvers)
                : undefined,
            notes: mNotes,
            playingSquad: mPlayingSquad,
            opponentSquad: mOppSquad,
          }),
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || "Failed to update match.");
        }
        const data = await res.json();
        setMatches((prev) =>
          prev.map((m) => (m._id === editingMatchId ? data.match || m : m))
        );
        void saveOpponentClubProfile(
          mOpponent,
          mOpponentBn,
          opponentLogoUrl,
          mOppSquad
        );
        cancelEditMatch();
        notify("ok", "Match updated!");
        return;
      }

      const res = await fetch("/api/matches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: mTitle,
          titleBn: mTitleBn,
          sport: mSport,
          opponent: mOpponent,
          opponentBn: mOpponentBn,
          opponentLogoUrl,
          venue: mVenue,
          matchDate: mDate,
          deadlineDate: mDate,
          totalOvers:
            mSport === "Cricket" && Number(mTotalOvers) > 0
              ? Number(mTotalOvers)
              : undefined,
          notes: mNotes,
          playingSquad: mPlayingSquad,
          opponentSquad: mOppSquad,
          status: "upcoming",
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to post match.");
      }
      const data = await res.json();
      setMatches((prev) => [...prev, data.match]);
      void saveOpponentClubProfile(
        mOpponent,
        mOpponentBn,
        opponentLogoUrl,
        mOppSquad
      );
      setMTitle("");
      setMTitleBn("");
      setMOpponent("");
      setMOpponentBn("");
      setMOpponentLogoUrl("");
      setMOpponentLogoFile(null);
      setMDate("");
      setMNotes("");
      setMPlayingSquad([]);
      setMOppSquad([]);
      setMOppPlayerInput("");
      setSelectedSavedClubId("");
      notify("ok", "Upcoming match & club saved!");
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Failed to post match.");
    } finally {
      setMSubmitting(false);
    }
  };

  const openScorecardEditor = (m: Match) => {
    setCompletingId(m._id || null);
    setScoreSummary(m.scoreSummary || "");
    setResultBadge(m.resultBadge || "");
    setLiveTeamScore(m.teamScore || "");
    setLiveTeamOvers(m.teamOvers || "");
    setLiveTeamExtras(String(m.teamExtras ?? 0));
    setLiveOppScore(m.opponentScore || "");
    setLiveOppOvers(m.opponentOvers || "");
    setLiveOppExtras(String(m.opponentExtras ?? 0));
    setLiveTossInfo(m.tossInfo || "");
    setLiveNote(m.liveNote || "");
    setLiveStreamUrl(m.liveStreamUrl || "");
    setLiveTotalOvers(m.totalOvers ? String(m.totalOvers) : "");
    setLiveBattingTeam(m.battingTeam || "pragati");
    setLiveRecentBalls(m.recentBalls || []);
    setLiveSyncState("idle");
    setLiveUndoStack([]);
    setOverJustEnded(false);
    setLastOverBowlerId("");
    setExtraDrawer(null);
    setWicketFielderId("");
    setRoFielderId("");
    setScorerSubTab("scorer");
    setCompletingSquad(m.playingSquad || []);
    setCompletingOppSquad(m.opponentSquad || []);
    setLiveStrikerId(m.playingSquad?.[0]?.playerId || "");
    setLiveNonStrikerId(m.playingSquad?.[1]?.playerId || "");
    setLiveBowlerId(m.opponentSquad?.[0]?.playerId || "");
    setNewOppPlayerName("");
  };

  const parseScorePair = (scoreStr: string) => {
    const [r, w] = (scoreStr || "0/0").split("/");
    return {
      runs: Math.max(0, Number.parseInt(r || "0", 10) || 0),
      wickets: Math.max(0, Number.parseInt(w || "0", 10) || 0),
    };
  };

  const incrementOvers = (oversStr: string) => {
    const clean = (oversStr || "0.0").replace(/[^\d.]/g, "");
    const parts = clean.split(".");
    let whole = Number.parseInt(parts[0] || "0", 10) || 0;
    let balls = Number.parseInt(parts[1] || "0", 10) || 0;
    balls += 1;
    if (balls >= 6) {
      whole += 1;
      balls = 0;
    }
    return `${whole}.${balls}`;
  };

  const persistLiveSnapshot = async (
    id: string,
    payload: {
      teamScore: string;
      teamOvers: string;
      teamExtras: string;
      oppScore: string;
      oppOvers: string;
      oppExtras: string;
      battingTeam: "pragati" | "opponent";
      strikerId: string;
      nonStrikerId: string;
      bowlerId: string;
      recentBalls: string[];
      squad: MatchPlayerStat[];
      oppSquad: MatchPlayerStat[];
    }
  ) => {
    setLiveSyncState("saving");
    const batList =
      payload.battingTeam === "pragati" ? payload.squad : payload.oppSquad;
    const bowlList =
      payload.battingTeam === "pragati" ? payload.oppSquad : payload.squad;
    const strikerName =
      batList.find((p) => p.playerId === payload.strikerId)?.playerName || "";
    const nonStrikerName =
      batList.find((p) => p.playerId === payload.nonStrikerId)?.playerName || "";
    const bowlerName =
      bowlList.find((p) => p.playerId === payload.bowlerId)?.playerName || "";

    try {
      const res = await fetch(`/api/matches/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "live",
          teamScore: payload.teamScore,
          teamOvers: payload.teamOvers,
          teamExtras: Number(payload.teamExtras) || 0,
          opponentScore: payload.oppScore,
          opponentOvers: payload.oppOvers,
          opponentExtras: Number(payload.oppExtras) || 0,
          tossInfo: liveTossInfo,
          liveNote,
          liveStreamUrl,
          totalOvers:
            Number(liveTotalOvers) > 0 ? Number(liveTotalOvers) : undefined,
          battingTeam: payload.battingTeam,
          strikerName,
          nonStrikerName,
          bowlerName,
          recentBalls: payload.recentBalls,
          scoreSummary,
          resultBadge,
          playingSquad: payload.squad,
          opponentSquad: payload.oppSquad,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.match) {
          setMatches((prev) =>
            prev.map((m) => (m._id === id ? data.match : m))
          );
        }
        setLiveSyncState("saved");
      } else {
        setLiveSyncState("error");
      }
    } catch {
      setLiveSyncState("error");
    }
  };

  const recordLiveBall = (
    matchId: string,
    ballType: string,
    options?: {
      outTarget?: "striker" | "nonStriker";
      dismissalKind?:
        | "bowled"
        | "caught"
        | "lbw"
        | "stumped"
        | "hitwicket"
        | "runout"
        | "retired";
      fielderId?: string;
    }
  ) => {
    setLiveUndoStack((prev) => [
      ...prev.slice(-19),
      {
        teamScore: liveTeamScore,
        teamOvers: liveTeamOvers,
        teamExtras: liveTeamExtras,
        oppScore: liveOppScore,
        oppOvers: liveOppOvers,
        oppExtras: liveOppExtras,
        strikerId: liveStrikerId,
        nonStrikerId: liveNonStrikerId,
        bowlerId: liveBowlerId,
        recentBalls: liveRecentBalls,
        squad: completingSquad,
        oppSquad: completingOppSquad,
      },
    ]);

    const isWide = ballType.startsWith("WD");
    const isNoBall = ballType.startsWith("NB");
    const isBye = ballType.startsWith("B+");
    const isRunOut = ballType.startsWith("RO");
    const isRetireOut = ballType === "RET";
    const isRetireHurt = ballType === "RETH";
    const isBowlerWicket = ballType === "W";
    const isTeamWicket = isBowlerWicket || isRunOut || isRetireOut;
    const isLegal = !isWide && !isNoBall && !isRetireOut && !isRetireHurt;

    const extraPart = ballType.includes("+")
      ? Number.parseInt(ballType.split("+")[1] || "0", 10) || 0
      : 0;

    // Total runs added to team score
    const runsToAdd =
      ballType === "W" || ballType === "0" || isRetireOut || isRetireHurt
        ? 0
        : isWide || isNoBall
        ? 1 + extraPart
        : isBye || isRunOut
        ? extraPart
        : Number(ballType) || 0;

    // Runs credited to striker (0 on WD, W, 0, Bye, Retire; extraPart on NB+runs / RO+runs; ballType on normal)
    const batRuns =
      isWide || isBye || isBowlerWicket || ballType === "0" || isRetireOut || isRetireHurt
        ? 0
        : isNoBall || isRunOut
        ? extraPart
        : Number(ballType) || 0;

    // Extras added to team extras (1+extraPart on WD; 1 on NB; extraPart on Bye)
    const extrasToAdd = isWide
      ? 1 + extraPart
      : isNoBall
      ? 1
      : isBye
      ? extraPart
      : 0;

    const isFour = batRuns === 4;
    const isSix = batRuns === 6;
    const outTarget = options?.outTarget || "striker";
    const outPlayerId =
      outTarget === "nonStriker" ? liveNonStrikerId : liveStrikerId;
    const crossedRuns = isWide || isBye ? extraPart : batRuns;
    const oddRun = crossedRuns % 2 === 1;

    let nextTeamScore = liveTeamScore;
    let nextTeamOvers = liveTeamOvers;
    let nextTeamExtras = liveTeamExtras;
    let nextOppScore = liveOppScore;
    let nextOppOvers = liveOppOvers;
    let nextOppExtras = liveOppExtras;
    let nextSquad = completingSquad;
    let nextOppSquad = completingOppSquad;

    const fieldingRoster =
      liveBattingTeam === "pragati" ? completingOppSquad : completingSquad;
    const bowlerName =
      fieldingRoster.find((p) => p.playerId === liveBowlerId)?.playerName || "";
    const fielderName = options?.fielderId
      ? fieldingRoster.find((p) => p.playerId === options.fielderId)?.playerName || ""
      : "";

    let dismissalText = "";
    if (isTeamWicket) {
      const kind = options?.dismissalKind || (isRunOut ? "runout" : isRetireOut ? "retired" : "bowled");
      if (kind === "caught") {
        if (options?.fielderId && options.fielderId === liveBowlerId && bowlerName) {
          dismissalText = `c & b ${bowlerName}`;
        } else if (fielderName) {
          dismissalText = `c ${fielderName} b ${bowlerName || "Bowler"}`;
        } else {
          dismissalText = `c b ${bowlerName || "Bowler"}`;
        }
      } else if (kind === "stumped") {
        dismissalText = fielderName
          ? `st ${fielderName} b ${bowlerName || "Bowler"}`
          : `st b ${bowlerName || "Bowler"}`;
      } else if (kind === "lbw") {
        dismissalText = bowlerName ? `lbw b ${bowlerName}` : "lbw";
      } else if (kind === "hitwicket") {
        dismissalText = bowlerName ? `hit wicket b ${bowlerName}` : "hit wicket";
      } else if (kind === "runout" || isRunOut) {
        dismissalText = fielderName ? `run out (${fielderName})` : "run out";
      } else if (kind === "retired" || isRetireOut) {
        dismissalText = "retired out";
      } else {
        dismissalText = bowlerName ? `b ${bowlerName}` : "bowled";
      }
    }

    const updateBatRoster = (roster: MatchPlayerStat[]) =>
      roster.map((p) => {
        let next = p;
        if (p.playerId === liveStrikerId && (batRuns > 0 || isLegal)) {
          next = {
            ...next,
            runs: (next.runs || 0) + batRuns,
            ballsFaced: (next.ballsFaced || 0) + (isLegal ? 1 : 0),
            dots: (next.dots || 0) + (isLegal && batRuns === 0 ? 1 : 0),
            ones: (next.ones || 0) + (batRuns === 1 ? 1 : 0),
            twos: (next.twos || 0) + (batRuns === 2 ? 1 : 0),
            threes: (next.threes || 0) + (batRuns === 3 ? 1 : 0),
            fours: (next.fours || 0) + (isFour ? 1 : 0),
            sixes: (next.sixes || 0) + (isSix ? 1 : 0),
          };
        }
        if (isTeamWicket && p.playerId === outPlayerId) {
          next = {
            ...next,
            isOut: true,
            ...(dismissalText ? { dismissalText } : {}),
          };
        }
        return next;
      });

    const updateBowlRoster = (roster: MatchPlayerStat[]) =>
      roster.map((p) => {
        let next = p;
        if (liveBowlerId && p.playerId === liveBowlerId) {
          next = {
            ...next,
            oversBowled: isLegal
              ? incrementOvers(next.oversBowled || "0.0")
              : next.oversBowled || "0.0",
            runsConceded: (next.runsConceded || 0) + (isBye ? 0 : runsToAdd),
            wickets: (next.wickets || 0) + (isBowlerWicket ? 1 : 0),
          };
        }
        if (options?.fielderId && p.playerId === options.fielderId) {
          if (options.dismissalKind === "caught") {
            next = { ...next, catches: (next.catches || 0) + 1 };
          } else if (options.dismissalKind === "stumped") {
            next = { ...next, stumpings: (next.stumpings || 0) + 1 };
          } else if (options.dismissalKind === "runout" || isRunOut) {
            next = { ...next, runOuts: (next.runOuts || 0) + 1 };
          }
        }
        return next;
      });

    if (liveBattingTeam === "pragati") {
      const cur = parseScorePair(liveTeamScore);
      nextTeamScore = `${cur.runs + runsToAdd}/${cur.wickets + (isTeamWicket ? 1 : 0)}`;
      if (isLegal) {
        nextTeamOvers = `${incrementOvers(liveTeamOvers)} Ov`;
      }
      if (extrasToAdd > 0) {
        nextTeamExtras = String((Number(liveTeamExtras) || 0) + extrasToAdd);
      }
      nextSquad = updateBatRoster(completingSquad);
      if ((liveBowlerId || options?.fielderId) && !isRetireOut && !isRetireHurt) {
        nextOppSquad = updateBowlRoster(completingOppSquad);
      }
    } else {
      const cur = parseScorePair(liveOppScore);
      nextOppScore = `${cur.runs + runsToAdd}/${cur.wickets + (isTeamWicket ? 1 : 0)}`;
      if (isLegal) {
        nextOppOvers = `${incrementOvers(liveOppOvers)} Ov`;
      }
      if (extrasToAdd > 0) {
        nextOppExtras = String((Number(liveOppExtras) || 0) + extrasToAdd);
      }
      nextOppSquad = updateBatRoster(completingOppSquad);
      if ((liveBowlerId || options?.fielderId) && !isRetireOut && !isRetireHurt) {
        nextSquad = updateBowlRoster(completingSquad);
      }
    }

    let nextStrikerId = liveStrikerId;
    let nextNonStrikerId = liveNonStrikerId;

    // Check if this legal delivery completes an over (e.g. 1.0, 2.0, 3.0)
    const activeOversStr =
      liveBattingTeam === "pragati" ? nextTeamOvers : nextOppOvers;
    const endedOver = isLegal && /\.0(\s|$)/.test(activeOversStr.trim());

    if (isTeamWicket || isRetireHurt) {
      if (outTarget === "nonStriker") {
        nextNonStrikerId = "";
      } else {
        nextStrikerId = "";
      }
      if (endedOver && nextStrikerId && nextNonStrikerId) {
        const tmp = nextStrikerId;
        nextStrikerId = nextNonStrikerId;
        nextNonStrikerId = tmp;
      }
    } else {
      // Swap on odd run; at end of over, swap again (so odd run on 6th ball keeps strike, even/dot swaps)
      const shouldSwap = oddRun !== endedOver;
      if (shouldSwap && nextStrikerId && nextNonStrikerId) {
        const tmp = nextStrikerId;
        nextStrikerId = nextNonStrikerId;
        nextNonStrikerId = tmp;
      }
    }

    let nextBowlerId = liveBowlerId;
    if (endedOver) {
      setLastOverBowlerId(liveBowlerId);
      nextBowlerId = "";
    }

    setExtraDrawer(null);
    setWicketFielderId("");
    setRoFielderId("");
    setOverJustEnded(endedOver);
    const nextRecentBalls = [...liveRecentBalls.slice(-119), ballType];

    setLiveTeamScore(nextTeamScore);
    setLiveTeamOvers(nextTeamOvers);
    setLiveTeamExtras(nextTeamExtras);
    setLiveOppScore(nextOppScore);
    setLiveOppOvers(nextOppOvers);
    setLiveOppExtras(nextOppExtras);
    setCompletingSquad(nextSquad);
    setCompletingOppSquad(nextOppSquad);
    setLiveStrikerId(nextStrikerId);
    setLiveNonStrikerId(nextNonStrikerId);
    setLiveBowlerId(nextBowlerId);
    setLiveRecentBalls(nextRecentBalls);

    void persistLiveSnapshot(matchId, {
      teamScore: nextTeamScore,
      teamOvers: nextTeamOvers,
      teamExtras: nextTeamExtras,
      oppScore: nextOppScore,
      oppOvers: nextOppOvers,
      oppExtras: nextOppExtras,
      battingTeam: liveBattingTeam,
      strikerId: nextStrikerId,
      nonStrikerId: nextNonStrikerId,
      bowlerId: nextBowlerId,
      recentBalls: nextRecentBalls,
      squad: nextSquad,
      oppSquad: nextOppSquad,
    });
  };

  const undoLastLiveBall = (matchId: string) => {
    const prevSnap = liveUndoStack[liveUndoStack.length - 1];
    if (!prevSnap) return;
    setLiveUndoStack((prev) => prev.slice(0, -1));
    setLiveTeamScore(prevSnap.teamScore);
    setLiveTeamOvers(prevSnap.teamOvers);
    setLiveTeamExtras(prevSnap.teamExtras);
    setLiveOppScore(prevSnap.oppScore);
    setLiveOppOvers(prevSnap.oppOvers);
    setLiveOppExtras(prevSnap.oppExtras);
    setLiveStrikerId(prevSnap.strikerId);
    setLiveNonStrikerId(prevSnap.nonStrikerId);
    setLiveBowlerId(prevSnap.bowlerId);
    setLiveRecentBalls(prevSnap.recentBalls);
    setCompletingSquad(prevSnap.squad);
    setCompletingOppSquad(prevSnap.oppSquad);

    void persistLiveSnapshot(matchId, {
      ...prevSnap,
      battingTeam: liveBattingTeam,
    });
  };

  const handleSaveMatchScore = async (
    id: string,
    targetStatus: "live" | "completed",
    overrides?: {
      totalOvers?: number;
      resultBadge?: string;
      scoreSummary?: string;
    }
  ) => {
    const batList =
      liveBattingTeam === "pragati" ? completingSquad : completingOppSquad;
    const bowlList =
      liveBattingTeam === "pragati" ? completingOppSquad : completingSquad;
    const strikerName =
      batList.find((p) => p.playerId === liveStrikerId)?.playerName || "";
    const nonStrikerName =
      batList.find((p) => p.playerId === liveNonStrikerId)?.playerName || "";
    const bowlerName =
      bowlList.find((p) => p.playerId === liveBowlerId)?.playerName || "";

    const finalTotalOvers =
      overrides?.totalOvers !== undefined
        ? overrides.totalOvers
        : Number(liveTotalOvers) > 0
        ? Number(liveTotalOvers)
        : undefined;

    const currentMatch = matches.find((item) => item._id === id);
    const chase = computeChaseSummary({
      ...(currentMatch || {}),
      teamScore: liveTeamScore,
      teamOvers: liveTeamOvers,
      opponentScore: liveOppScore,
      opponentOvers: liveOppOvers,
      battingTeam: liveBattingTeam,
      totalOvers: finalTotalOvers,
      playingSquad: completingSquad,
      opponentSquad: completingOppSquad,
    });

    const autoOutcome = computeMatchOutcome({
      ...(currentMatch || {}),
      teamScore: liveTeamScore,
      teamOvers: liveTeamOvers,
      opponentScore: liveOppScore,
      opponentOvers: liveOppOvers,
      battingTeam: liveBattingTeam,
      playingSquad: completingSquad,
      opponentSquad: completingOppSquad,
      resultBadge: "",
    });

    const finalResultBadge =
      overrides?.resultBadge ??
      (resultBadge.trim() ||
        (targetStatus === "completed"
          ? chase?.autoResultBadge || autoOutcome.badge
          : ""));

    const finalScoreSummary =
      overrides?.scoreSummary ??
      (scoreSummary.trim() ||
        (targetStatus === "completed"
          ? `Pragati ${liveTeamScore || "0/0"} (${liveTeamOvers || "0.0 Ov"}) • ${currentMatch?.opponent || "Opponent"} ${liveOppScore || "0/0"} (${liveOppOvers || "0.0 Ov"}) — ${chase?.headline || autoOutcome.badge}`
          : ""));

    let finalSquad = completingSquad;
    let finalOppSquad = completingOppSquad;
    if (targetStatus === "completed") {
      const hasManualMotm =
        completingSquad.some((p) => p.isMotm) ||
        completingOppSquad.some((p) => p.isMotm);
      if (!hasManualMotm) {
        const autoMotm = computeManOfTheMatch({
          ...(currentMatch || {}),
          teamScore: liveTeamScore,
          teamOvers: liveTeamOvers,
          opponentScore: liveOppScore,
          opponentOvers: liveOppOvers,
          battingTeam: liveBattingTeam,
          playingSquad: completingSquad,
          opponentSquad: completingOppSquad,
          resultBadge: finalResultBadge,
        });
        if (autoMotm) {
          if (autoMotm.team === "pragati") {
            finalSquad = completingSquad.map((p) =>
              p.playerId === autoMotm.playerId ? { ...p, isMotm: true } : p
            );
          } else {
            finalOppSquad = completingOppSquad.map((p) =>
              p.playerId === autoMotm.playerId ? { ...p, isMotm: true } : p
            );
          }
        }
      }
    }

    const res = await fetch(`/api/matches/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: targetStatus,
        teamScore: liveTeamScore,
        teamOvers: liveTeamOvers,
        teamExtras: Number(liveTeamExtras) || 0,
        opponentScore: liveOppScore,
        opponentOvers: liveOppOvers,
        opponentExtras: Number(liveOppExtras) || 0,
        tossInfo: liveTossInfo,
        liveNote,
        liveStreamUrl,
        totalOvers: finalTotalOvers,
        battingTeam: liveBattingTeam,
        strikerName,
        nonStrikerName,
        bowlerName,
        recentBalls: liveRecentBalls,
        scoreSummary: finalScoreSummary,
        resultBadge: finalResultBadge,
        playingSquad: finalSquad,
        opponentSquad: finalOppSquad,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setMatches((prev) =>
        prev.map((m) =>
          m._id === id
            ? data.match || {
                ...m,
                status: targetStatus,
                teamScore: liveTeamScore,
                teamOvers: liveTeamOvers,
                teamExtras: Number(liveTeamExtras) || 0,
                opponentScore: liveOppScore,
                opponentOvers: liveOppOvers,
                opponentExtras: Number(liveOppExtras) || 0,
                tossInfo: liveTossInfo,
                liveNote,
                scoreSummary,
                resultBadge,
                playingSquad: completingSquad,
                opponentSquad: completingOppSquad,
              }
            : m
        )
      );
      if (targetStatus === "completed") {
        setCompletingId(null);
        setScoreSummary("");
        setResultBadge("");
        setLiveTeamScore("");
        setLiveTeamOvers("");
        setLiveTeamExtras("0");
        setLiveOppScore("");
        setLiveOppOvers("");
        setLiveOppExtras("0");
        setLiveTossInfo("");
        setLiveNote("");
        setCompletingSquad([]);
        setCompletingOppSquad([]);
      }
      const currentMatch = matches.find((item) => item._id === id);
      if (currentMatch && completingOppSquad.length > 0) {
        void saveOpponentClubProfile(
          currentMatch.opponent,
          currentMatch.opponentBn,
          currentMatch.opponentLogoUrl,
          completingOppSquad
        );
      }
      notify(
        "ok",
        targetStatus === "live"
          ? t(
              "Live score published! Players & Match Center updated.",
              "লাইভ স্কোর প্রকাশিত হয়েছে! ম্যাচ সেন্টার ও খেলোয়াড়দের পরিসংখ্যান আপডেট হয়েছে।"
            )
          : t(
              "Match completed! Player career stats updated.",
              "ম্যাচ সম্পন্ন হয়েছে! খেলোয়াড়দের পরিসংখ্যান আপডেট হয়েছে।"
            )
      );
    } else {
      notify("err", "Failed to update match.");
    }
  };

  const handleResetMatchToUpcoming = async (id: string) => {
    const confirmed = window.confirm(
      t(
        "Turn OFF Live and reset this match back to Upcoming (0/0)? Selected Playing XI will be kept.",
        "লাইভ বন্ধ করে ম্যাচটি আবার আসন্ন (Upcoming) অবস্থায় ফিরিয়ে নিতে চান? নির্বাচিত একাদশ ঠিক থাকবে।"
      )
    );
    if (!confirmed) return;

    const resetRoster = (roster: MatchPlayerStat[]): MatchPlayerStat[] =>
      roster.map((p) => ({
        playerId: p.playerId,
        playerName: p.playerName,
        jerseyNumber: p.jerseyNumber,
        runs: 0,
        ballsFaced: 0,
        dots: 0,
        ones: 0,
        twos: 0,
        threes: 0,
        fours: 0,
        sixes: 0,
        isOut: false,
        dismissalText: "",
        oversBowled: "",
        runsConceded: 0,
        wickets: 0,
        catches: 0,
        runOuts: 0,
        stumpings: 0,
        goals: 0,
        assists: 0,
        isMotm: false,
      }));

    const resetHome = resetRoster(completingSquad);
    const resetOpp = resetRoster(completingOppSquad);

    const res = await fetch(`/api/matches/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: "upcoming",
        teamScore: "",
        teamOvers: "",
        teamExtras: 0,
        opponentScore: "",
        opponentOvers: "",
        opponentExtras: 0,
        battingTeam: "pragati",
        strikerName: "",
        nonStrikerName: "",
        bowlerName: "",
        recentBalls: [],
        tossInfo: "",
        liveNote: "",
        scoreSummary: "",
        resultBadge: "",
        playingSquad: resetHome,
        opponentSquad: resetOpp,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      setMatches((prev) =>
        prev.map((m) =>
          m._id === id
            ? data.match || {
                ...m,
                status: "upcoming",
                teamScore: "",
                teamOvers: "",
                teamExtras: 0,
                opponentScore: "",
                opponentOvers: "",
                opponentExtras: 0,
                recentBalls: [],
                playingSquad: resetHome,
                opponentSquad: resetOpp,
              }
            : m
        )
      );
      setCompletingId(null);
      setLiveTeamScore("");
      setLiveTeamOvers("");
      setLiveTeamExtras("0");
      setLiveOppScore("");
      setLiveOppOvers("");
      setLiveOppExtras("0");
      setLiveRecentBalls([]);
      setLiveStrikerId("");
      setLiveNonStrikerId("");
      setLiveBowlerId("");
      setLiveTossInfo("");
      setLiveNote("");
      setScoreSummary("");
      setResultBadge("");
      notify(
        "ok",
        t(
          "Live turned OFF. Match is back to Upcoming!",
          "লাইভ বন্ধ করা হয়েছে। ম্যাচটি আবার আসন্ন (Upcoming) তালিকায় গেছে!"
        )
      );
    } else {
      notify("err", "Failed to turn off live.");
    }
  };

  const handleDeleteMatch = async (id: string) => {
    const res = await fetch(`/api/matches/${id}`, { method: "DELETE" });
    if (res.ok) {
      setMatches((prev) => prev.filter((m) => m._id !== id));
      notify("ok", "Match deleted.");
    } else {
      notify("err", "Failed to delete match.");
    }
  };

  const startEditPlayer = (p: Player) => {
    setEditingPlayerId(p._id || null);
    setPName(p.name || "");
    setPNameBn(p.nameBn || "");
    setPJersey(String(p.jerseyNumber ?? ""));
    setPSport(p.sport || "Cricket");
    setPRole(p.role || "");
    setPRoleBn(p.roleBn || "");
    setPAgeTrack(p.ageTrack || "Adults (20–49)");
    setPIsCaptain(Boolean(p.isCaptain));
    setPIsLegend(Boolean(p.isLegend));
    setPMatches(String(p.baseMatchesPlayed ?? p.matchesPlayed ?? 0));
    setPBaseRuns(String(p.baseStats?.runs ?? 0));
    setPBaseWickets(String(p.baseStats?.wickets ?? 0));
    setPBaseCatches(String(p.baseStats?.catches ?? 0));
    setPBaseRunOuts(String(p.baseStats?.runOuts ?? 0));
    setPBaseGoals(String(p.baseStats?.goals ?? 0));
    setPBaseAssists(String(p.baseStats?.assists ?? 0));
    setPBaseMotm(String(p.baseStats?.motm ?? 0));
    setPJoinedYear(
      String(p.joinedYear || new Date(p.createdAt).getFullYear())
    );
    setPHighlights(p.highlights || "");
    setPBio(p.bio || "");
    setPFacebookUrl(p.facebookUrl || "");
    setPWhatsappUrl(p.whatsappUrl || "");
    setPFile(null);
    setPCompressInfo("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEditPlayer = () => {
    setEditingPlayerId(null);
    setPName("");
    setPNameBn("");
    setPJersey("");
    setPRole("");
    setPRoleBn("");
    setPMatches("0");
    setPBaseRuns("0");
    setPBaseWickets("0");
    setPBaseCatches("0");
    setPBaseRunOuts("0");
    setPBaseGoals("0");
    setPBaseAssists("0");
    setPBaseMotm("0");
    setPJoinedYear(String(new Date().getFullYear()));
    setPHighlights("");
    setPBio("");
    setPFacebookUrl("");
    setPWhatsappUrl("");
    setPFile(null);
    setPCompressInfo("");
    setPIsCaptain(false);
    setPIsLegend(false);
  };

  const handlePlayerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPSubmitting(true);
    try {
      let uploadedUrl: string | undefined;
      if (pFile) {
        const uploaded = await uploadFile(pFile, "players");
        uploadedUrl = uploaded.url;
      }

      if (editingPlayerId) {
        const res = await fetch(`/api/players/${editingPlayerId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: pName,
            nameBn: pNameBn,
            jerseyNumber: Number(pJersey) || 0,
            sport: pSport,
            role: pRole,
            roleBn: pRoleBn,
            ageTrack: pAgeTrack,
            isCaptain: pIsCaptain,
            isLegend: pIsLegend,
            matchesPlayed: Number(pMatches) || 0,
            baseStats: {
              runs: Number(pBaseRuns) || 0,
              wickets: Number(pBaseWickets) || 0,
              catches: Number(pBaseCatches) || 0,
              runOuts: Number(pBaseRunOuts) || 0,
              goals: Number(pBaseGoals) || 0,
              assists: Number(pBaseAssists) || 0,
              motm: Number(pBaseMotm) || 0,
            },
            joinedYear: Number(pJoinedYear) || new Date().getFullYear(),
            highlights: pHighlights,
            bio: pBio,
            facebookUrl: pFacebookUrl,
            whatsappUrl: pWhatsappUrl,
            ...(uploadedUrl ? { photoUrl: uploadedUrl } : {}),
          }),
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || "Failed to update player.");
        }
        const data = await res.json();
        setPlayers((prev) =>
          prev.map((p) => (p._id === editingPlayerId ? data.player || p : p))
        );
        cancelEditPlayer();
        notify("ok", "Player updated!");
        return;
      }

      const photoUrl = uploadedUrl || "/images/gallery/image_2.png";

      const res = await fetch("/api/players", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: pName,
          nameBn: pNameBn,
          jerseyNumber: Number(pJersey) || 0,
          sport: pSport,
          role: pRole,
          roleBn: pRoleBn,
          ageTrack: pAgeTrack,
          isCaptain: pIsCaptain,
          isLegend: pIsLegend,
          matchesPlayed: Number(pMatches) || 0,
          baseStats: {
            runs: Number(pBaseRuns) || 0,
            wickets: Number(pBaseWickets) || 0,
            catches: Number(pBaseCatches) || 0,
            runOuts: Number(pBaseRunOuts) || 0,
            goals: Number(pBaseGoals) || 0,
            assists: Number(pBaseAssists) || 0,
            motm: Number(pBaseMotm) || 0,
          },
          joinedYear: Number(pJoinedYear) || new Date().getFullYear(),
          highlights: pHighlights,
          bio: pBio,
          facebookUrl: pFacebookUrl,
          whatsappUrl: pWhatsappUrl,
          photoUrl,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to add player.");
      }
      const data = await res.json();
      setPlayers((prev) => [data.player, ...prev]);
      setPName("");
      setPNameBn("");
      setPJersey("");
      setPRole("");
      setPRoleBn("");
      setPHighlights("");
      setPBio("");
      setPFacebookUrl("");
      setPWhatsappUrl("");
      setPMatches("0");
      setPBaseRuns("0");
      setPBaseWickets("0");
      setPBaseCatches("0");
      setPBaseRunOuts("0");
      setPBaseGoals("0");
      setPBaseAssists("0");
      setPBaseMotm("0");
      setPJoinedYear(String(new Date().getFullYear()));
      setPFile(null);
      setPCompressInfo("");
      setPIsCaptain(false);
      setPIsLegend(false);
      notify("ok", "Player added to club squad!");
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Failed to add player.");
    } finally {
      setPSubmitting(false);
    }
  };

  const handleDeletePlayer = async (id: string) => {
    const res = await fetch(`/api/players/${id}`, { method: "DELETE" });
    if (res.ok) {
      setPlayers((prev) => prev.filter((p) => p._id !== id));
      notify("ok", "Player removed.");
    } else {
      notify("err", "Failed to delete player.");
    }
  };

  const handleSelectMemberFile = async (file: File | null) => {
    if (!file) {
      setMemFile(null);
      setMemCompressInfo("");
      return;
    }
    const res = await compressImageFile(file, {
      maxDimension: 800,
      quality: 0.78,
    });
    setMemFile(res.file);
    setMemCompressInfo(
      `Compressed: ${formatBytes(res.originalBytes)} → ${formatBytes(res.compressedBytes)}`
    );
  };

  const startEditMember = (m: ClubMember) => {
    setEditingMemberId(m._id || null);
    setMemName(m.fullName || "");
    setMemNameBn(m.fullNameBn || "");
    setMemTier(m.tier || "committee");
    setMemDesignation(m.designation || "");
    setMemDesignationBn(m.designationBn || "");
    setMemType(m.membershipType || "Lifetime Member (আজীবন সদস্য)");
    setMemBio(m.bio || "");
    setMemFacebookUrl(m.facebookUrl || "");
    setMemWhatsappUrl(m.whatsappUrl || "");
    setMemFile(null);
    setMemCompressInfo("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEditMember = () => {
    setEditingMemberId(null);
    setMemName("");
    setMemNameBn("");
    setMemDesignation("");
    setMemDesignationBn("");
    setMemBio("");
    setMemFacebookUrl("");
    setMemWhatsappUrl("");
    setMemFile(null);
    setMemCompressInfo("");
  };

  const handleMemberSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMemSubmitting(true);
    try {
      let uploadedUrl: string | undefined;
      if (memFile) {
        const uploaded = await uploadFile(memFile, "members");
        uploadedUrl = uploaded.url;
      }

      if (editingMemberId) {
        const res = await fetch(`/api/members/${editingMemberId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fullName: memName,
            fullNameBn: memNameBn,
            tier: memTier,
            designation:
              memDesignation ||
              (memTier === "president"
                ? "President"
                : memTier === "advisory"
                ? "Advisory Council"
                : memTier === "committee"
                ? "Committee Member"
                : memType),
            designationBn: memDesignationBn,
            membershipType: memType,
            bio: memBio,
            facebookUrl: memFacebookUrl,
            whatsappUrl: memWhatsappUrl,
            ...(uploadedUrl ? { photoUrl: uploadedUrl } : {}),
          }),
        });
        if (!res.ok) throw new Error("Failed to update member.");
        const data = await res.json();
        setMembers((prev) =>
          prev.map((m) => (m._id === editingMemberId ? data.member || m : m))
        );
        cancelEditMember();
        notify("ok", "Member updated!");
        return;
      }

      const photoUrl = uploadedUrl || "/images/gallery/image_5.png";
      const res = await fetch("/api/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: memName,
          fullNameBn: memNameBn,
          tier: memTier,
          designation:
            memDesignation ||
            (memTier === "president"
              ? "President"
              : memTier === "advisory"
              ? "Advisory Council"
              : memTier === "committee"
              ? "Committee Member"
              : memType),
          designationBn: memDesignationBn,
          membershipType: memType,
          bio: memBio,
          facebookUrl: memFacebookUrl,
          whatsappUrl: memWhatsappUrl,
          status: "approved",
          photoUrl,
        }),
      });
      if (!res.ok) throw new Error("Failed to add member.");
      const data = await res.json();
      setMembers((prev) => [data.member, ...prev]);
      setMemName("");
      setMemNameBn("");
      setMemDesignation("");
      setMemDesignationBn("");
      setMemBio("");
      setMemFacebookUrl("");
      setMemWhatsappUrl("");
      setMemFile(null);
      setMemCompressInfo("");
      notify("ok", "Member added & published!");
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Failed to add.");
    } finally {
      setMemSubmitting(false);
    }
  };

  const handleUpdateMember = async (
    id: string,
    patch: Partial<Pick<ClubMember, "status" | "tier" | "designation">>
  ) => {
    const res = await fetch(`/api/members/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      setMembers((prev) =>
        prev.map((m) => (m._id === id ? { ...m, ...patch } : m))
      );
      notify("ok", "Member updated!");
    } else {
      notify("err", "Failed to update member.");
    }
  };

  const handleDeleteMember = async (id: string) => {
    const res = await fetch(`/api/members/${id}`, { method: "DELETE" });
    if (res.ok) {
      setMembers((prev) => prev.filter((m) => m._id !== id));
      notify("ok", "Member removed.");
    } else {
      notify("err", "Failed to delete member.");
    }
  };

  const handleSelectFieldPhotos = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) {
      setFieldPhotoFiles([]);
      setFieldCompressInfo("");
      return;
    }
    const picked = Array.from(fileList).slice(0, 15);
    const results = await Promise.all(
      picked.map((f) =>
        compressImageFile(f, { maxDimension: 1280, quality: 0.78 })
      )
    );
    const origTotal = results.reduce((s, r) => s + r.originalBytes, 0);
    const compTotal = results.reduce((s, r) => s + r.compressedBytes, 0);
    setFieldPhotoFiles(results.map((r) => r.file));
    setFieldCompressInfo(
      `${results.length} image(s) ready: ${formatBytes(origTotal)} → ${formatBytes(compTotal)}`
    );
  };

  const handleUploadFieldPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = selectedFieldId || fields[0]?._id;
    if (!targetId || fieldPhotoFiles.length === 0) {
      notify("err", "Select a field and 1 to 15 image files.");
      return;
    }
    setFieldUploading(true);
    try {
      const addedPhotos: { url: string; caption: string; uploadedAt: string }[] = [];
      for (const file of fieldPhotoFiles) {
        const uploaded = await uploadFile(file, "fields");
        const res = await fetch(`/api/fields/${targetId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            addPhoto: { url: uploaded.url, caption: fieldPhotoCaption },
          }),
        });
        if (!res.ok) throw new Error("Failed to attach photo to field.");
        addedPhotos.push({
          url: uploaded.url,
          caption: fieldPhotoCaption,
          uploadedAt: new Date().toISOString(),
        });
      }
      setFields((prev) =>
        prev.map((f) =>
          f._id === targetId
            ? {
                ...f,
                photos: [...(f.photos || []), ...addedPhotos],
              }
            : f
        )
      );
      setFieldPhotoCaption("");
      setFieldPhotoFiles([]);
      setFieldCompressInfo("");
      notify("ok", `${addedPhotos.length} field / training photo(s) uploaded!`);
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setFieldUploading(false);
    }
  };

  const handleRemoveFieldPhoto = async (fieldId: string, photoUrl: string) => {
    const res = await fetch(`/api/fields/${fieldId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ removePhotoUrl: photoUrl }),
    });
    if (res.ok) {
      setFields((prev) =>
        prev.map((f) =>
          f._id === fieldId
            ? { ...f, photos: (f.photos || []).filter((p) => p.url !== photoUrl) }
            : f
        )
      );
      notify("ok", "Field photo removed.");
    } else {
      notify("err", "Failed to remove field photo.");
    }
  };

  if (!authed) {
    return (
      <div className="max-w-md mx-auto my-16 px-4">
        <form
          onSubmit={handleLogin}
          className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-8 shadow-xl flex flex-col gap-5"
        >
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-[#135604] text-[#ACF771]">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-[family-name:var(--font-radio-canada)] font-bold text-xl text-[var(--text-primary)]">
                {t("Admin Control Login", "অ্যাডমিন লগইন")}
              </h1>
              <p className="text-xs text-[var(--text-muted)]">
                {t("Pragati Jubo Gosthi • Est. 1993", "প্রগতি যুব গোষ্ঠী • প্রতিষ্ঠিত ১৯৯৩")}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-[var(--text-muted)]">
              {t("Admin Password", "অ্যাডমিন পাসওয়ার্ড")}
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t("Enter admin password", "অ্যাডমিন পাসওয়ার্ড লিখুন")}
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[#7AC143]"
            />
          </div>

          {authError && (
            <p className="text-xs font-semibold text-[#BA1A1A] bg-[#FFDAD6] px-3 py-2 rounded-xl">
              {authError}
            </p>
          )}

          <button
            type="submit"
            disabled={authLoading}
            className="w-full py-2.5 rounded-full text-sm font-semibold bg-[#135604] text-white hover:bg-[#2E6F1E] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {authLoading
              ? t("Signing in...", "লগইন হচ্ছে...")
              : t("Sign In to Admin Panel", "অ্যাডমিন প্যানেলে প্রবেশ করুন")}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-10 flex flex-col gap-6 sm:gap-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#B47B00] dark:text-[#FACC15]">
            {t("Club Management", "ক্লাব ব্যবস্থাপনা")}
          </span>
          <h1 className="font-[family-name:var(--font-radio-canada)] font-bold text-2xl sm:text-3xl text-[var(--text-primary)]">
            {t("Admin Control Panel", "অ্যাডমিন কন্ট্রোল প্যানেল")}
          </h1>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 self-start px-4 py-2.5 rounded-full text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[#BA1A1A] cursor-pointer min-h-[40px]"
        >
          <LogOut className="w-4 h-4" />
          {t("Sign Out", "লগআউট")}
        </button>
      </div>

      {statusMsg && (
        <div
          className={`px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2 ${
            statusMsg.type === "ok"
              ? "bg-[#ACF771] text-[#183800]"
              : "bg-[#FFDAD6] text-[#93000A]"
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {statusMsg.text}
        </div>
      )}

      {/* Tabs (1-row horizontal swipe on mobile, wrap on desktop) */}
      <div className="flex flex-nowrap sm:flex-wrap gap-2 overflow-x-auto pb-1.5 sm:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0">
        <button
          type="button"
          onClick={() => setTab("gallery")}
          className={`shrink-0 inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer min-h-[40px] ${
            tab === "gallery"
              ? "bg-[#135604] text-white dark:bg-[#91D87A] dark:text-[#063900]"
              : "bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)]"
          }`}
        >
          <ImagePlus className="w-4 h-4" />
          {t(`Old Images (${gallery.length})`, `পুরোনো ছবি (${gallery.length})`)}
        </button>
        <button
          type="button"
          onClick={() => setTab("matches")}
          className={`shrink-0 inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer min-h-[40px] ${
            tab === "matches"
              ? "bg-[#135604] text-white dark:bg-[#91D87A] dark:text-[#063900]"
              : "bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)]"
          }`}
        >
          <CalendarPlus className="w-4 h-4" />
          {t(`Matches (${matches.length})`, `খেলা ও সময়সীমা (${matches.length})`)}
        </button>
        <button
          type="button"
          onClick={() => setTab("players")}
          className={`shrink-0 inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer min-h-[40px] ${
            tab === "players"
              ? "bg-[#135604] text-white dark:bg-[#91D87A] dark:text-[#063900]"
              : "bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)]"
          }`}
        >
          <UserPlus className="w-4 h-4" />
          {t(`Players (${players.length})`, `খেলোয়াড় (${players.length})`)}
        </button>
        <button
          type="button"
          onClick={() => setTab("members")}
          className={`shrink-0 inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer min-h-[40px] ${
            tab === "members"
              ? "bg-[#135604] text-white dark:bg-[#91D87A] dark:text-[#063900]"
              : "bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)]"
          }`}
        >
          <Users className="w-4 h-4" />
          {t(`Members & Committee (${members.length})`, `সদস্য ও কমিটি (${members.length})`)}
        </button>
        <button
          type="button"
          onClick={() => setTab("fields")}
          className={`shrink-0 inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer min-h-[40px] ${
            tab === "fields"
              ? "bg-[#135604] text-white dark:bg-[#91D87A] dark:text-[#063900]"
              : "bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)]"
          }`}
        >
          <MapPin className="w-4 h-4" />
          {t(`Fields & Training (${fields.length})`, `মাঠ ও অনুশীলন (${fields.length})`)}
        </button>
      </div>

      {/* TAB 1: GALLERY UPLOAD */}
      {tab === "gallery" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleGallerySubmit}
            className="lg:col-span-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 sm:p-6 flex flex-col gap-3.5 sm:gap-4 self-start"
          >
            <h2 className="font-[family-name:var(--font-radio-canada)] font-bold text-xl text-[var(--text-primary)]">
              {t("Upload Club Photo", "ক্লাবের ছবি আপলোড করুন")}
            </h2>

            <input
              type="text"
              required
              placeholder={t(
                "Title (English) e.g. SPL 2025 Champion Trophy",
                "ছবির শিরোনাম (ইংরেজি) যেমন: SPL 2025 Champion Trophy"
              )}
              value={gTitle}
              onChange={(e) => setGTitle(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
            />
            <input
              type="text"
              placeholder={t(
                "Title (Bangla - optional) যেমন: এসপিএল ২০২৫ চ্যাম্পিয়ন",
                "ছবির শিরোনাম (বাংলা - ঐচ্ছিক) যেমন: এসপিএল ২০২৫ চ্যাম্পিয়ন"
              )}
              value={gTitleBn}
              onChange={(e) => setGTitleBn(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
            />

            {opponentClubs.length > 0 && (
              <div className="rounded-xl bg-[#7AC143]/10 border border-[#7AC143]/40 p-3 flex flex-col gap-1.5">
                <span className="text-[11px] font-bold text-[#135604] dark:text-[#ACF771]">
                  ⚡{" "}
                  {t(
                    "Quick Fill from Saved Club (Logo + Squad)",
                    "সেভ করা ক্লাব থেকে অটো-ফিল (লোগো ও খেলোয়াড়)"
                  )}
                </span>
                <select
                  value={selectedSavedClubId}
                  onChange={(e) => {
                    const cid = e.target.value;
                    setSelectedSavedClubId(cid);
                    const club = opponentClubs.find((c) => c._id === cid);
                    if (!club) return;
                    setMOpponent(club.name);
                    setMOpponentBn(club.nameBn || "");
                    setMOpponentLogoUrl(club.logoUrl || "");
                    setMOpponentLogoFile(null);
                    setMOppSquad(
                      (club.players || []).map((p, idx) => ({
                        playerId: `opp-${Date.now()}-${idx}`,
                        playerName: p.name,
                        jerseyNumber: p.jerseyNumber || idx + 1,
                        runs: 0,
                        ballsFaced: 0,
                        fours: 0,
                        sixes: 0,
                        oversBowled: "",
                        runsConceded: 0,
                        wickets: 0,
                        catches: 0,
                      }))
                    );
                  }}
                  className="px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-semibold"
                >
                  <option value="">
                    {t(
                      "-- Select Saved Opponent Club --",
                      "-- সেভ করা ক্লাব বেছে নিন --"
                    )}
                  </option>
                  {opponentClubs.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} ({c.players?.length || 0}{" "}
                      {t("players", "খেলোয়াড়")})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder={t(
                  "Event e.g. Sandwip Premier League",
                  "ইভেন্ট যেমন: সন্দ্বীপ প্রিমিয়ার লিগ"
                )}
                value={gEvent}
                onChange={(e) => setGEvent(e.target.value)}
                className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
              />
              <input
                type="number"
                required
                min={1993}
                max={2030}
                placeholder={t("Year e.g. 2025", "সাল যেমন: ২০২৫")}
                value={gYear}
                onChange={(e) => setGYear(e.target.value)}
                className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
              />
            </div>

            <select
              value={gSport}
              onChange={(e) => setGSport(e.target.value as SportCategory)}
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
            >
              {SPORTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <textarea
              rows={2}
              placeholder={t(
                "Short caption e.g. Winning moment at Bauria ground",
                "ছবির বর্ণনা (ঐচ্ছিক) যেমন: বাউরিয়া মাঠে জয়ের মুহূর্ত"
              )}
              value={gCaption}
              onChange={(e) => setGCaption(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
            />

            {editingGalleryId && gExistingUrls.length > 0 && (
              <div className="flex flex-col gap-2 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] p-3">
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  {t(
                    `Current Photos (${gExistingUrls.length}) — click 🗑 to remove wrong photo`,
                    `বর্তমান ছবি (${gExistingUrls.length}টি) — ভুল ছবি সরাতে 🗑 ক্লিক করুন`
                  )}
                </span>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {gExistingUrls.map((url, idx) => (
                    <div
                      key={`${url}-${idx}`}
                      className="relative aspect-[4/3] rounded-lg overflow-hidden border border-[var(--border-subtle)] bg-[#22272A]"
                    >
                      <Image
                        src={url}
                        alt={`Photo ${idx + 1}`}
                        fill
                        className="object-cover"
                        sizes="120px"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setGExistingUrls((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        aria-label="Remove photo from post"
                        className="absolute top-1 right-1 p-1 rounded-full bg-[#BA1A1A] text-white hover:bg-red-700 shadow cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <label className="flex flex-col gap-1.5 text-xs font-semibold text-[var(--text-muted)]">
              {t(
                "Choose up to 15 Images (auto-compressed)",
                "সর্বোচ্চ ১৫টি ছবি নির্বাচন করুন (অটো-কমপ্রেসড)"
              )}
              <input
                type="file"
                accept="image/*"
                multiple
                required={!editingGalleryId}
                onChange={(e) => handleSelectGalleryFiles(e.target.files)}
                className="text-sm file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-[#7AC143] file:text-[#183800]"
              />
              {gCompressInfo && (
                <span className="text-[11px] font-semibold text-[#135604] dark:text-[#91D87A]">
                  {gCompressInfo}
                </span>
              )}
            </label>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={gSubmitting}
                className="flex-1 py-2.5 rounded-full text-sm font-semibold bg-[#135604] text-white hover:bg-[#2E6F1E] disabled:opacity-60 cursor-pointer"
              >
                {gSubmitting
                  ? t("Saving...", "সংরক্ষণ হচ্ছে...")
                  : editingGalleryId
                  ? t("Save Changes", "পরিবর্তন সংরক্ষণ করুন")
                  : t(
                      `Upload & Publish (${gFiles.length || 1})`,
                      `ছবি আপলোড ও প্রকাশ করুন (${gFiles.length || 1})`
                    )}
              </button>
              {editingGalleryId && (
                <button
                  type="button"
                  onClick={cancelEditGallery}
                  className="px-4 py-2.5 rounded-full text-sm font-semibold bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-[var(--text-primary)] cursor-pointer"
                >
                  {t("Cancel", "বাতিল")}
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 self-start">
            {gallery.map((item) => (
              <div
                key={item._id}
                className="rounded-2xl overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col"
              >
                <div className="relative h-40 w-full bg-[#22272A]">
                  <Image
                    src={item.imageUrl}
                    alt={item.title}
                    fill
                    className="object-cover"
                    sizes="300px"
                  />
                  {item.imageUrls && item.imageUrls.length > 1 && (
                    <span className="absolute top-2 right-2 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-black/75 text-[#ACF771] border border-[#7AC143]/50">
                      {item.imageUrls.length} {t("Photos", "টি ছবি")}
                    </span>
                  )}
                </div>
                <div className="p-4 flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold text-[#387200] dark:text-[#91DA59]">
                      {item.year} • {item.sport}
                    </p>
                    <h3 className="font-semibold text-sm text-[var(--text-primary)]">
                      {item.title}
                    </h3>
                  </div>
                  {item._id && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditGallery(item)}
                        aria-label="Edit photo"
                        title={t("Edit", "এডিট")}
                        className="p-2 rounded-lg text-[#135604] dark:text-[#91D87A] hover:bg-[var(--bg-surface-low)] cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteGallery(item._id!)}
                        aria-label="Delete photo"
                        title={t("Delete", "মুছুন")}
                        className="p-2 rounded-lg text-[#BA1A1A] hover:bg-[#FFDAD6] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: MATCHES & DEADLINES */}
      {tab === "matches" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleMatchSubmit}
            className="lg:col-span-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 sm:p-6 flex flex-col gap-3.5 sm:gap-4 self-start"
          >
            <h2 className="font-[family-name:var(--font-radio-canada)] font-bold text-xl text-[var(--text-primary)]">
              {t("Post Match Schedule", "নতুন খেলার সূচি পোস্ট করুন")}
            </h2>

            <input
              type="text"
              required
              placeholder={t(
                "Match Title (English) e.g. Bauria Gold Cup Final",
                "খেলার শিরোনাম (ইংরেজি) যেমন: Bauria Gold Cup Final"
              )}
              value={mTitle}
              onChange={(e) => setMTitle(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
            />
            <input
              type="text"
              placeholder={t(
                "Match Title (Bangla - optional) যেমন: বাউরিয়া গোল্ড কাপ ফাইনাল",
                "খেলার শিরোনাম (বাংলা - ঐচ্ছিক) যেমন: বাউরিয়া গোল্ড কাপ ফাইনাল"
              )}
              value={mTitleBn}
              onChange={(e) => setMTitleBn(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
            />

            {opponentClubs.length > 0 && (
              <div className="rounded-xl bg-[#7AC143]/10 border border-[#7AC143]/40 p-3 flex flex-col gap-1.5">
                <span className="text-[11px] font-bold text-[#135604] dark:text-[#ACF771]">
                  ⚡{" "}
                  {t(
                    "Quick Fill from Saved Club (Logo + Squad)",
                    "সেভ করা ক্লাব থেকে অটো-ফিল (লোগো ও খেলোয়াড়)"
                  )}
                </span>
                <select
                  value={selectedSavedClubId}
                  onChange={(e) => {
                    const cid = e.target.value;
                    setSelectedSavedClubId(cid);
                    const club = opponentClubs.find((c) => c._id === cid);
                    if (!club) return;
                    setMOpponent(club.name);
                    setMOpponentBn(club.nameBn || "");
                    setMOpponentLogoUrl(club.logoUrl || "");
                    setMOpponentLogoFile(null);
                    setMOppSquad(
                      (club.players || []).map((p, idx) => ({
                        playerId: `opp-${Date.now()}-${idx}`,
                        playerName: p.name,
                        jerseyNumber: p.jerseyNumber || idx + 1,
                        runs: 0,
                        ballsFaced: 0,
                        fours: 0,
                        sixes: 0,
                        oversBowled: "",
                        runsConceded: 0,
                        wickets: 0,
                        catches: 0,
                      }))
                    );
                  }}
                  className="px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-semibold"
                >
                  <option value="">
                    {t(
                      "-- Select Saved Opponent Club --",
                      "-- সেভ করা ক্লাব বেছে নিন --"
                    )}
                  </option>
                  {opponentClubs.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} ({c.players?.length || 0}{" "}
                      {t("players", "খেলোয়াড়")})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={mSport}
                onChange={(e) => setMSport(e.target.value as SportCategory)}
                className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
              >
                {SPORTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>

              <input
                type="text"
                required
                placeholder={t(
                  "Opponent (English) e.g. Town Strikers",
                  "প্রতিপক্ষ (ইংরেজি) যেমন: Town Strikers"
                )}
                value={mOpponent}
                onChange={(e) => setMOpponent(e.target.value)}
                className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
              />
            </div>

            <input
              type="text"
              placeholder={t(
                "Opponent (Bangla - optional) যেমন: টাউন স্ট্রাইকার্স",
                "প্রতিপক্ষ দল (বাংলা - ঐচ্ছিক) যেমন: টাউন স্ট্রাইকার্স"
              )}
              value={mOpponentBn}
              onChange={(e) => setMOpponentBn(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
            />

            <label className="flex flex-col gap-1.5 text-xs font-semibold text-[var(--text-muted)]">
              {t(
                "Opponent Club Logo (optional)",
                "প্রতিপক্ষ ক্লাবের লোগো (ঐচ্ছিক)"
              )}
              <div className="flex items-center gap-2">
                {mOpponentLogoUrl && !mOpponentLogoFile && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={mOpponentLogoUrl}
                    alt="Opponent logo"
                    className="w-8 h-8 rounded-full object-cover border border-[var(--border-subtle)] shrink-0"
                  />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    setMOpponentLogoFile(e.target.files?.[0] || null)
                  }
                  className="text-xs file:mr-2.5 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-[#7AC143] file:text-[#183800]"
                />
              </div>
            </label>

            <div className="flex flex-col gap-2">
              <select
                value={
                  mVenue === "Bauria Golam Khalek Academy Field" ||
                  mVenue === "Mustafizur Rahman Degree College Field"
                    ? mVenue
                    : "__custom__"
                }
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "__custom__") {
                    if (
                      mVenue === "Bauria Golam Khalek Academy Field" ||
                      mVenue === "Mustafizur Rahman Degree College Field"
                    ) {
                      setMVenue("");
                    }
                  } else {
                    setMVenue(val);
                  }
                }}
                className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
              >
                <option value="Bauria Golam Khalek Academy Field">
                  {t(
                    "Home Field 01: Bauria Golam Khalek Academy Field",
                    "হোম মাঠ ০১: বাউরিয়া গোলাম খালেক একাডেমি মাঠ"
                  )}
                </option>
                <option value="Mustafizur Rahman Degree College Field">
                  {t(
                    "Home Field 02: Mustafizur Rahman Degree College Field",
                    "হোম মাঠ ০২: মুস্তাফিজুর রহমান ডিগ্রি কলেজ মাঠ"
                  )}
                </option>
                <option value="__custom__">
                  {t(
                    "Away / Custom Field (Type Below)",
                    "অ্যাওয়ে / অন্য মাঠ (নিচে লিখুন)"
                  )}
                </option>
              </select>
              <input
                type="text"
                required
                value={mVenue}
                onChange={(e) => setMVenue(e.target.value)}
                placeholder={t(
                  "Type Away / Custom Field Name (e.g. RPL Ground)",
                  "অ্যাওয়ে মাঠের নাম লিখুন (যেমন: RPL Ground)"
                )}
                className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
              />
            </div>

            <label className="flex flex-col gap-1 text-xs font-semibold text-[var(--text-muted)]">
              Match Date &amp; Kickoff Time
              <input
                type="datetime-local"
                required
                value={mDate}
                onChange={(e) => setMDate(e.target.value)}
                className="w-full min-w-0 px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)]"
              />
            </label>

            {mSport === "Cricket" && (
              <label className="flex flex-col gap-1 text-xs font-semibold text-[var(--text-muted)]">
                {t(
                  "Match Overs Limit (e.g. 10, 14, 20)",
                  "ম্যাচের ওভার সংখ্যা (যেমন: ১০, ১৪, ২০)"
                )}
                <input
                  type="number"
                  min={1}
                  max={50}
                  placeholder="10"
                  value={mTotalOvers}
                  onChange={(e) => setMTotalOvers(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)]"
                />
              </label>
            )}

            <textarea
              rows={2}
              placeholder={t(
                "Notes e.g. Report 30 mins before kickoff with club jersey",
                "নির্দেশনা যেমন: খেলার ৩০ মিনিট আগে জার্সি পরে মাঠে উপস্থিত থাকুন"
              )}
              value={mNotes}
              onChange={(e) => setMNotes(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
            />

            {/* Opponent Squad Builder (Saved with Club for Future Matches) */}
            <div className="rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] p-3.5 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[var(--text-primary)]">
                  {t(
                    `Opponent Club Squad (${mOppSquad.length})`,
                    `প্রতিপক্ষ ক্লাবের খেলোয়াড় (${mOppSquad.length}জন)`
                  )}
                </span>
                {mOppSquad.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setMOppSquad([])}
                    className="text-[11px] font-semibold text-[#BA1A1A] hover:underline cursor-pointer"
                  >
                    {t("Clear", "মুছুন")}
                  </button>
                )}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder={t(
                    "Add opponent player name...",
                    "প্রতিপক্ষ খেলোয়াড়ের নাম লিখুন..."
                  )}
                  value={mOppPlayerInput}
                  onChange={(e) => setMOppPlayerInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      const name = mOppPlayerInput.trim();
                      if (!name) return;
                      setMOppSquad((prev) => [
                        ...prev,
                        {
                          playerId: `opp-${Date.now()}-${prev.length}`,
                          playerName: name,
                          jerseyNumber: prev.length + 1,
                        },
                      ]);
                      setMOppPlayerInput("");
                    }
                  }}
                  className="flex-1 px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    const name = mOppPlayerInput.trim();
                    if (!name) return;
                    setMOppSquad((prev) => [
                      ...prev,
                      {
                        playerId: `opp-${Date.now()}-${prev.length}`,
                        playerName: name,
                        jerseyNumber: prev.length + 1,
                      },
                    ]);
                    setMOppPlayerInput("");
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#135604] text-white cursor-pointer"
                >
                  {t("+ Add", "+ যোগ")}
                </button>
              </div>
              {mOppSquad.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {mOppSquad.map((op, idx) => (
                    <span
                      key={op.playerId}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                    >
                      {op.playerName}
                      <button
                        type="button"
                        onClick={() =>
                          setMOppSquad((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        className="text-[#BA1A1A] font-bold cursor-pointer ml-0.5"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Playing 11 / Squad Selector */}
            {players.length > 0 && (
              <div className="rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] p-3.5 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[var(--text-primary)]">
                    {t(
                      `Select Playing 11 / Squad (${mPlayingSquad.length} selected)`,
                      `একাদশ / স্কোয়াড নির্বাচন করুন (${mPlayingSquad.length}জন)`
                    )}
                  </span>
                  {mPlayingSquad.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setMPlayingSquad([])}
                      className="text-[11px] font-semibold text-[#BA1A1A] hover:underline cursor-pointer"
                    >
                      {t("Clear", "মুছুন")}
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
                  {players.map((p) => {
                    const selected = mPlayingSquad.some(
                      (item) => item.playerId === p._id
                    );
                    return (
                      <button
                        key={p._id}
                        type="button"
                        onClick={() => togglePlayerInMatchSquad(p)}
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                          selected
                            ? "bg-[#135604] text-white border-[#7AC143]"
                            : "bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[#7AC143]"
                        }`}
                      >
                        #{p.jerseyNumber} {p.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={mSubmitting}
                className="flex-1 py-2.5 rounded-full text-sm font-semibold bg-[#135604] text-white hover:bg-[#2E6F1E] disabled:opacity-60 cursor-pointer"
              >
                {mSubmitting
                  ? t("Saving...", "সংরক্ষণ হচ্ছে...")
                  : editingMatchId
                  ? t("Save Changes", "পরিবর্তন সংরক্ষণ করুন")
                  : t("Post Match Schedule", "খেলার সূচি পোস্ট করুন")}
              </button>
              {editingMatchId && (
                <button
                  type="button"
                  onClick={cancelEditMatch}
                  className="px-4 py-2.5 rounded-full text-sm font-semibold bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-[var(--text-primary)] cursor-pointer"
                >
                  {t("Cancel", "বাতিল")}
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 flex flex-col gap-4">
            {matches.map((m) => (
              <div
                key={m._id}
                className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 flex flex-col gap-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-xs font-semibold text-[#387200] dark:text-[#91DA59]">
                      {m.sport} •{" "}
                      {m.status === "live"
                        ? "LIVE 🔴"
                        : m.status === "upcoming"
                        ? "Upcoming"
                        : "Completed"}
                    </span>
                    <h3 className="font-[family-name:var(--font-radio-canada)] font-bold text-lg text-[var(--text-primary)]">
                      {m.title} — vs. {m.opponent}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] font-[family-name:var(--font-source-code-pro)]">
                      Match: {new Date(m.matchDate).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    {m._id && (
                      <button
                        type="button"
                        onClick={() => openScorecardEditor(m)}
                        title={t(
                          "Update Live Score & Player Stats",
                          "লাইভ স্কোর ও খেলোয়াড়ের অবদান"
                        )}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#7AC143]/15 text-[#135604] dark:text-[#91D87A] hover:bg-[#7AC143]/30 cursor-pointer"
                      >
                        <Trophy className="w-3.5 h-3.5" />
                        <span>{t("Live / Score", "লাইভ / স্কোর")}</span>
                      </button>
                    )}
                    {m._id && (
                      <button
                        type="button"
                        onClick={() => startEditMatch(m)}
                        title={t("Edit match", "এডিট করুন")}
                        className="p-2 rounded-lg text-[#135604] dark:text-[#91D87A] hover:bg-[var(--bg-surface-low)] cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                    )}
                    {m._id && (
                      <button
                        type="button"
                        onClick={() => handleDeleteMatch(m._id!)}
                        title="Delete match"
                        className="p-2 rounded-lg text-[#BA1A1A] hover:bg-[#FFDAD6] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {completingId === m._id && (
                  <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-col gap-3">
                    {m.sport === "Cricket" && (
                      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)]">
                        {(
                          [
                            {
                              id: "scorer",
                              en: "🏏 Live Scorer",
                              bn: "🏏 লাইভ স্কোরার",
                            },
                            {
                              id: "squad",
                              en: "📋 Scorecard & Squad",
                              bn: "📋 স্কোরকার্ড ও দল",
                            },
                            {
                              id: "analysis",
                              en: "📊 Player & Team Analysis",
                              bn: "📊 খেলোয়াড় ও দল বিশ্লেষণ",
                            },
                            {
                              id: "info",
                              en: "⚙️ Manual & Result",
                              bn: "⚙️ ম্যানুয়াল ও ফলাফল",
                            },
                          ] as const
                        ).map((st) => (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => setScorerSubTab(st.id)}
                            className={`flex-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                              scorerSubTab === st.id
                                ? "bg-[#135604] text-white shadow-sm"
                                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                            }`}
                          >
                            {t(st.en, st.bn)}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Manual Scoreboard & Result Inputs */}
                    {(m.sport !== "Cricket" || scorerSubTab === "info") && (
                      <>
                        <div className="rounded-xl bg-[var(--bg-surface-low)] border border-[#7AC143]/40 p-3 flex flex-col gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#387200] dark:text-[#91DA59]">
                            {t(
                              "Manual Scoreboard & Toss",
                              "ম্যানুয়াল স্কোরবোর্ড ও টস"
                            )}
                          </span>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            <input
                              type="text"
                              placeholder="Pragati Score (e.g. 98/4)"
                              value={liveTeamScore}
                              onChange={(e) => setLiveTeamScore(e.target.value)}
                              className="px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs"
                            />
                            <input
                              type="text"
                              placeholder="Pragati Overs (e.g. 8.3 Ov)"
                              value={liveTeamOvers}
                              onChange={(e) => setLiveTeamOvers(e.target.value)}
                              className="px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs"
                            />
                            <input
                              type="text"
                              placeholder={`${m.opponent} Score (e.g. 94/7)`}
                              value={liveOppScore}
                              onChange={(e) => setLiveOppScore(e.target.value)}
                              className="px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs"
                            />
                            <input
                              type="text"
                              placeholder="Opp Overs (e.g. 10.0 Ov)"
                              value={liveOppOvers}
                              onChange={(e) => setLiveOppOvers(e.target.value)}
                              className="px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs"
                            />
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input
                              type="text"
                              placeholder="Toss info (e.g. Pragati won toss & chose to bat)"
                              value={liveTossInfo}
                              onChange={(e) => setLiveTossInfo(e.target.value)}
                              className="px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs"
                            />
                            <input
                              type="text"
                              placeholder="Live status note (e.g. Need 15 runs from 9 balls)"
                              value={liveNote}
                              onChange={(e) => setLiveNote(e.target.value)}
                              className="px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs"
                            />
                          </div>
                          <input
                            type="url"
                            placeholder={t(
                              "📺 YouTube or Facebook Live Stream URL (optional)",
                              "📺 ইউটিউব বা ফেসবুক লাইভ ভিডিও লিংক (ঐচ্ছিক)"
                            )}
                            value={liveStreamUrl}
                            onChange={(e) => setLiveStreamUrl(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs"
                          />
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            placeholder="Final summary (e.g. Pragati 98/4 def. Sandwip Sports 94/7)"
                            value={scoreSummary}
                            onChange={(e) => setScoreSummary(e.target.value)}
                            className="flex-1 px-3 py-2 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-xs"
                          />
                          <input
                            type="text"
                            placeholder="Result badge (e.g. Won by 6 Wickets)"
                            value={resultBadge}
                            onChange={(e) => setResultBadge(e.target.value)}
                            className="sm:w-44 px-3 py-2 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-xs"
                          />
                        </div>
                      </>
                    )}

                    {/* One-Tap Ball-by-Ball Live Scorer */}
                    {m.sport === "Cricket" && scorerSubTab === "scorer" && (
                      <div className="rounded-xl bg-[var(--bg-surface-low)] border border-[#7AC143]/40 p-3 flex flex-col gap-2.5">
                          {/* Quick Overs Limit Presets + Custom Input */}
                          <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2.5 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-[11px] font-bold text-[var(--text-primary)] mr-1">
                                ⏱ {t("Match Overs:", "ম্যাচের ওভার:")}
                              </span>
                              {[5, 6, 8, 10, 12, 14, 20].map((ov) => (
                                <button
                                  key={`ov-pre-${ov}`}
                                  type="button"
                                  onClick={() => {
                                    setLiveTotalOvers(String(ov));
                                    if (m._id) {
                                      void handleSaveMatchScore(m._id, m.status === "completed" ? "live" : "live", {
                                        totalOvers: ov,
                                      });
                                    }
                                  }}
                                  className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                                    Number(liveTotalOvers) === ov
                                      ? "bg-[#135604] text-[#ACF771]"
                                      : "bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[#7AC143]"
                                  }`}
                                >
                                  {ov} Ov
                                </button>
                              ))}
                            </div>
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                min={1}
                                max={50}
                                placeholder="Any"
                                value={liveTotalOvers}
                                onChange={(e) => setLiveTotalOvers(e.target.value)}
                                className="w-16 px-2 py-1 rounded-lg bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)]"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const num = Number(liveTotalOvers);
                                  if (m._id && num > 0) {
                                    void handleSaveMatchScore(m._id, "live", {
                                      totalOvers: num,
                                    });
                                  }
                                }}
                                className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#135604] text-white cursor-pointer"
                              >
                                {t("Set", "সেট")}
                              </button>
                            </div>
                          </div>

                          {/* Both Teams Live Score Summary Bar in Admin */}
                          <div className="rounded-2xl bg-gradient-to-r from-[#06220A] via-[#0E3912] to-[#081A10] border border-[#4ADE80]/45 text-white px-3.5 py-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2.5">
                            <div className="flex flex-col items-start min-w-0">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-[#ACF771] flex items-center gap-1 truncate max-w-full">
                                {t("Pragati", "প্রগতি")}
                                {liveBattingTeam === "pragati" && (
                                  <span className="px-1 py-0.2 rounded bg-[#7AC143] text-[#183800] text-[9px]">
                                    🏏
                                  </span>
                                )}
                              </span>
                              <div className="flex items-baseline gap-1.5 flex-wrap mt-0.5">
                                <span className="font-[family-name:var(--font-barlow-condensed)] font-black text-xl sm:text-2xl leading-none text-[#FDE047] tabular-nums">
                                  {liveTeamScore || "0/0"}
                                </span>
                                <span className="font-[family-name:var(--font-source-code-pro)] text-[11px] text-white/75 tabular-nums">
                                  ({liveTeamOvers || "0.0 Ov"})
                                </span>
                              </div>
                            </div>

                            <span className="w-8 h-8 rounded-full bg-[#135604] border border-[#7AC143] text-white font-black text-[10px] flex items-center justify-center shrink-0 shadow">
                              VS
                            </span>

                            <div className="flex flex-col items-end text-right min-w-0">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-white/80 flex items-center gap-1 truncate max-w-full">
                                {liveBattingTeam === "opponent" && (
                                  <span className="px-1 py-0.2 rounded bg-[#7AC143] text-[#183800] text-[9px]">
                                    🏏
                                  </span>
                                )}
                                <span className="truncate">{m.opponent}</span>
                              </span>
                              <div className="flex items-baseline justify-end gap-1.5 flex-wrap mt-0.5">
                                <span className="font-[family-name:var(--font-barlow-condensed)] font-black text-xl sm:text-2xl leading-none text-[#FDE047] tabular-nums">
                                  {liveOppScore || "0/0"}
                                </span>
                                <span className="font-[family-name:var(--font-source-code-pro)] text-[11px] text-white/75 tabular-nums">
                                  ({liveOppOvers || "0.0 Ov"})
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2.5 flex flex-col sm:flex-row sm:items-center gap-2">
                            <input
                              type="url"
                              placeholder={t(
                                "📺 Paste YouTube / Facebook Live URL...",
                                "📺 ইউটিউব বা ফেসবুক লাইভ লিংক দিন..."
                              )}
                              value={liveStreamUrl}
                              onChange={(e) => setLiveStreamUrl(e.target.value)}
                              className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-xs"
                            />
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleSaveMatchScore(m._id!, "live")}
                                className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-red-600 text-white hover:bg-red-700 cursor-pointer"
                              >
                                {t("Save Video", "ভিডিও সেভ")}
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  if (!m._id) return;
                                  const url = `${window.location.origin}/matches/${m._id}/overlay`;
                                  await navigator.clipboard.writeText(url);
                                  notify(
                                    "ok",
                                    t(
                                      "TV Overlay URL copied! Add as Web Source in Prism Live / OBS.",
                                      "টিভি ওভারলে লিংক কপি হয়েছে! Prism Live বা OBS-এ যোগ করুন।"
                                    )
                                  );
                                }}
                                className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-[#135604] text-[#ACF771] hover:bg-[#2E6F1E] cursor-pointer"
                              >
                                📋 {t("Copy TV Overlay", "টিভি ওভারলে কপি")}
                              </button>
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-bold text-[var(--text-primary)]">
                                {t(
                                  "One-Tap Auto-Live Scorer",
                                  "এক ক্লিকেই অটো লাইভ স্কোর"
                                )}
                              </span>
                              {liveSyncState === "saving" && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/20 text-amber-600 dark:text-amber-300">
                                  {t("Syncing...", "সেভ হচ্ছে...")}
                                </span>
                              )}
                              {liveSyncState === "saved" && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#7AC143]/20 text-[#387200] dark:text-[#ACF771]">
                                  {t("✓ Live Synced", "✓ লাইভ আপডেট হয়েছে")}
                                </span>
                              )}
                              {liveSyncState === "error" && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-500/20 text-red-500">
                                  {t("Sync failed", "সেভ ব্যর্থ")}
                                </span>
                              )}
                            </div>
                            <div className="inline-flex p-0.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[11px] font-semibold">
                              <button
                                type="button"
                                onClick={() => {
                                  const sId = completingSquad[0]?.playerId || "";
                                  const nsId = completingSquad[1]?.playerId || "";
                                  const bId = completingOppSquad[0]?.playerId || "";
                                  setLiveBattingTeam("pragati");
                                  setLiveStrikerId(sId);
                                  setLiveNonStrikerId(nsId);
                                  setLiveBowlerId(bId);
                                  setOverJustEnded(false);
    setExtraDrawer(null);
    setWicketFielderId("");
    setRoFielderId("");
    setScorerSubTab("scorer");
                                  if (m._id && m.status === "live") {
                                    void persistLiveSnapshot(m._id, {
                                      teamScore: liveTeamScore,
                                      teamOvers: liveTeamOvers,
                                      teamExtras: liveTeamExtras,
                                      oppScore: liveOppScore,
                                      oppOvers: liveOppOvers,
                                      oppExtras: liveOppExtras,
                                      battingTeam: "pragati",
                                      strikerId: sId,
                                      nonStrikerId: nsId,
                                      bowlerId: bId,
                                      recentBalls: liveRecentBalls,
                                      squad: completingSquad,
                                      oppSquad: completingOppSquad,
                                    });
                                  }
                                }}
                                className={`px-2.5 py-1 rounded-full cursor-pointer ${
                                  liveBattingTeam === "pragati"
                                    ? "bg-[#135604] text-white"
                                    : "text-[var(--text-muted)]"
                                }`}
                              >
                                {t("Pragati Batting", "প্রগতি ব্যাটিং")}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const sId = completingOppSquad[0]?.playerId || "";
                                  const nsId = completingOppSquad[1]?.playerId || "";
                                  const bId = completingSquad[0]?.playerId || "";
                                  setLiveBattingTeam("opponent");
                                  setLiveStrikerId(sId);
                                  setLiveNonStrikerId(nsId);
                                  setLiveBowlerId(bId);
                                  setOverJustEnded(false);
    setExtraDrawer(null);
    setWicketFielderId("");
    setRoFielderId("");
    setScorerSubTab("scorer");
                                  if (m._id && m.status === "live") {
                                    void persistLiveSnapshot(m._id, {
                                      teamScore: liveTeamScore,
                                      teamOvers: liveTeamOvers,
                                      teamExtras: liveTeamExtras,
                                      oppScore: liveOppScore,
                                      oppOvers: liveOppOvers,
                                      oppExtras: liveOppExtras,
                                      battingTeam: "opponent",
                                      strikerId: sId,
                                      nonStrikerId: nsId,
                                      bowlerId: bId,
                                      recentBalls: liveRecentBalls,
                                      squad: completingSquad,
                                      oppSquad: completingOppSquad,
                                    });
                                  }
                                }}
                                className={`px-2.5 py-1 rounded-full cursor-pointer ${
                                  liveBattingTeam === "opponent"
                                    ? "bg-[#135604] text-white"
                                    : "text-[var(--text-muted)]"
                                }`}
                              >
                                {m.opponent} {t("Batting", "ব্যাটিং")}
                              </button>
                            </div>
                          </div>

                          {(() => {
                            const batRoster =
                              liveBattingTeam === "pragati"
                                ? completingSquad
                                : completingOppSquad;
                            const bowlRoster =
                              liveBattingTeam === "pragati"
                                ? completingOppSquad
                                : completingSquad;
                            const availableNextBatsmen = batRoster.filter(
                              (p) =>
                                !p.isOut &&
                                p.playerId !== liveNonStrikerId &&
                                p.playerId !== liveStrikerId
                            );
                            const activeStriker = batRoster.find(
                              (p) => p.playerId === liveStrikerId
                            );
                            const activeNonStriker = batRoster.find(
                              (p) => p.playerId === liveNonStrikerId
                            );
                            const strikerMissing =
                              !liveStrikerId || Boolean(activeStriker?.isOut);
                            const nonStrikerMissing =
                              !liveNonStrikerId ||
                              Boolean(activeNonStriker?.isOut);
                            const activeScorePair = parseScorePair(
                              liveBattingTeam === "pragati"
                                ? liveTeamScore
                                : liveOppScore
                            );
                            const maxWickets =
                              batRoster.length >= 2 ? batRoster.length - 1 : 10;
                            const isAllOut = activeScorePair.wickets >= maxWickets;
                            const chase = computeChaseSummary({
                              ...m,
                              teamScore: liveTeamScore,
                              teamOvers: liveTeamOvers,
                              opponentScore: liveOppScore,
                              opponentOvers: liveOppOvers,
                              battingTeam: liveBattingTeam,
                              totalOvers:
                                Number(liveTotalOvers) > 0
                                  ? Number(liveTotalOvers)
                                  : undefined,
                              playingSquad: completingSquad,
                              opponentSquad: completingOppSquad,
                            });
                            const matchDecided = Boolean(
                              chase?.chaseWon ||
                                chase?.defendingWon ||
                                chase?.isTied
                            );
                            const firstInningsOversDone = Boolean(
                              chase &&
                                !chase.isSecondInnings &&
                                chase.oversComplete
                            );
                            const inningsOrMatchDone =
                              isAllOut || matchDecided || firstInningsOversDone;
                            const needsNewBatsman =
                              !inningsOrMatchDone &&
                              (strikerMissing || nonStrikerMissing) &&
                              availableNextBatsmen.length > 0;
                            const needsNewBowler =
                              !inningsOrMatchDone &&
                              overJustEnded &&
                              !liveBowlerId &&
                              bowlRoster.length > 0;
                            const scoringLocked =
                              inningsOrMatchDone ||
                              needsNewBatsman ||
                              needsNewBowler;

                            const syncCreaseSelection = (
                              sId: string,
                              nsId: string,
                              bId: string
                            ) => {
                              if (m._id && m.status === "live") {
                                void persistLiveSnapshot(m._id, {
                                  teamScore: liveTeamScore,
                                  teamOvers: liveTeamOvers,
                                  teamExtras: liveTeamExtras,
                                  oppScore: liveOppScore,
                                  oppOvers: liveOppOvers,
                                  oppExtras: liveOppExtras,
                                  battingTeam: liveBattingTeam,
                                  strikerId: sId,
                                  nonStrikerId: nsId,
                                  bowlerId: bId,
                                  recentBalls: liveRecentBalls,
                                  squad: completingSquad,
                                  oppSquad: completingOppSquad,
                                });
                              }
                            };

                            return (
                              <>
                                <div className="flex flex-col gap-2">
                                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-2 items-center">
                                    <select
                                      value={liveStrikerId}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        setLiveStrikerId(val);
                                        syncCreaseSelection(
                                          val,
                                          liveNonStrikerId,
                                          liveBowlerId
                                        );
                                      }}
                                      className={`w-full min-w-0 px-2.5 py-2 rounded-lg bg-[var(--bg-surface)] border text-xs ${
                                        needsNewBatsman
                                          ? "border-red-500 ring-2 ring-red-500/30"
                                          : "border-[var(--border-subtle)]"
                                      }`}
                                    >
                                      <option value="">
                                        {t("Select Striker *", "স্ট্রাইকার নির্বাচন *")}
                                      </option>
                                      {batRoster.map((p) => (
                                        <option
                                          key={`st-${p.playerId}`}
                                          value={p.playerId}
                                          disabled={Boolean(p.isOut)}
                                        >
                                          🏏 {p.playerName} ({p.runs ?? 0})
                                          {p.isOut ? " [OUT]" : ""}
                                        </option>
                                      ))}
                                    </select>

                                    <button
                                      type="button"
                                      title={t("Swap Strike", "স্ট্রাইক বদল করুন")}
                                      onClick={() => {
                                        if (!liveStrikerId || !liveNonStrikerId) return;
                                        const s = liveNonStrikerId;
                                        const ns = liveStrikerId;
                                        setLiveStrikerId(s);
                                        setLiveNonStrikerId(ns);
                                        syncCreaseSelection(s, ns, liveBowlerId);
                                      }}
                                      className="px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-bold hover:border-[#7AC143] cursor-pointer self-center"
                                    >
                                      ⇄
                                    </button>

                                    <select
                                      value={liveNonStrikerId}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        setLiveNonStrikerId(val);
                                        syncCreaseSelection(
                                          liveStrikerId,
                                          val,
                                          liveBowlerId
                                        );
                                      }}
                                      className="w-full min-w-0 px-2.5 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs"
                                    >
                                      <option value="">
                                        {t("Non-Striker", "নন-স্ট্রাইকার")}
                                      </option>
                                      {batRoster.map((p) => (
                                        <option
                                          key={`ns-${p.playerId}`}
                                          value={p.playerId}
                                          disabled={Boolean(p.isOut)}
                                        >
                                          {p.playerName} ({p.runs ?? 0})
                                          {p.isOut ? " [OUT]" : ""}
                                        </option>
                                      ))}
                                    </select>
                                  </div>

                                  <select
                                    value={liveBowlerId}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setLiveBowlerId(val);
                                      setOverJustEnded(false);
                                      syncCreaseSelection(
                                        liveStrikerId,
                                        liveNonStrikerId,
                                        val
                                      );
                                    }}
                                    className={`w-full min-w-0 px-2.5 py-2 rounded-lg bg-[var(--bg-surface)] border text-xs ${
                                      overJustEnded
                                        ? "border-amber-400 ring-2 ring-amber-400/30"
                                        : "border-[var(--border-subtle)]"
                                    }`}
                                  >
                                    <option value="">
                                      {t("Select Bowler", "বোলার নির্বাচন")}
                                    </option>
                                    {bowlRoster.map((p) => {
                                      const bowledPrev =
                                        overJustEnded &&
                                        p.playerId === lastOverBowlerId &&
                                        bowlRoster.length > 1;
                                      return (
                                        <option
                                          key={`bw-${p.playerId}`}
                                          value={p.playerId}
                                          disabled={bowledPrev}
                                        >
                                          ⚾ {p.playerName} ({p.wickets ?? 0}W)
                                          {bowledPrev ? " [Bowled Last Over]" : ""}
                                        </option>
                                      );
                                    })}
                                  </select>
                                </div>

                                {chase?.isSecondInnings && chase.headline && (
                                  <div className="rounded-xl bg-[#0B3502] border border-[#FACC15]/60 px-3 py-2 text-xs font-bold text-[#FDE047] flex flex-wrap items-center justify-between gap-2">
                                    <span>🎯 {t(chase.headline, chase.headlineBn)}</span>
                                    {liveTotalOvers && (
                                      <span className="text-[10px] text-white/75">
                                        ({liveTotalOvers} Ov)
                                      </span>
                                    )}
                                  </div>
                                )}

                                {inningsOrMatchDone && (
                                  <div className="rounded-xl bg-[#135604]/15 border-2 border-[#7AC143] p-3 flex flex-col gap-2">
                                    <span className="text-xs font-extrabold text-[#135604] dark:text-[#ACF771]">
                                      🏁{" "}
                                      {matchDecided && chase
                                        ? t(chase.headline, chase.headlineBn)
                                        : firstInningsOversDone
                                        ? t(
                                            `1st Innings Complete (${liveTotalOvers} Overs)! Ready for 2nd Innings.`,
                                            `১ম ইনিংস শেষ (${liveTotalOvers} ওভার)! ২য় ইনিংস শুরু করুন।`
                                          )
                                        : t(
                                            `Innings Complete — All Out (${activeScorePair.wickets} wickets)! Last batsman remains Not Out.`,
                                            `ইনিংস শেষ — অল আউট (${activeScorePair.wickets} উইকেট)! শেষ ব্যাটসম্যান অপরাজিত।`
                                          )}
                                    </span>
                                    <div className="flex flex-wrap gap-2">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const nextTeam =
                                            liveBattingTeam === "pragati"
                                              ? "opponent"
                                              : "pragati";
                                          const nextBat =
                                            nextTeam === "pragati"
                                              ? completingSquad
                                              : completingOppSquad;
                                          const nextBowl =
                                            nextTeam === "pragati"
                                              ? completingOppSquad
                                              : completingSquad;
                                          const sId = nextBat[0]?.playerId || "";
                                          const nsId = nextBat[1]?.playerId || "";
                                          const bId = nextBowl[0]?.playerId || "";
                                          setLiveBattingTeam(nextTeam);
                                          setLiveStrikerId(sId);
                                          setLiveNonStrikerId(nsId);
                                          setLiveBowlerId(bId);
                                          setLiveRecentBalls([]);
                                          setOverJustEnded(false);
                                          setLastOverBowlerId("");
                                          if (m._id && m.status === "live") {
                                            void persistLiveSnapshot(m._id, {
                                              teamScore: liveTeamScore,
                                              teamOvers: liveTeamOvers,
                                              teamExtras: liveTeamExtras,
                                              oppScore: liveOppScore,
                                              oppOvers: liveOppOvers,
                                              oppExtras: liveOppExtras,
                                              battingTeam: nextTeam,
                                              strikerId: sId,
                                              nonStrikerId: nsId,
                                              bowlerId: bId,
                                              recentBalls: [],
                                              squad: completingSquad,
                                              oppSquad: completingOppSquad,
                                            });
                                          }
                                        }}
                                        className="px-3 py-1.5 rounded-full text-xs font-bold bg-[#135604] text-[#ACF771] hover:bg-[#2E6F1E] cursor-pointer"
                                      >
                                        🔄{" "}
                                        {t(
                                          `Start 2nd Innings (${
                                            liveBattingTeam === "pragati"
                                              ? m.opponent
                                              : "Pragati"
                                          } Batting)`,
                                          `২য় ইনিংস শুরু (${
                                            liveBattingTeam === "pragati"
                                              ? m.opponent
                                              : "প্রগতি"
                                          } ব্যাটিং)`
                                        )}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleSaveMatchScore(m._id!, "completed")
                                        }
                                        className="px-3 py-1.5 rounded-full text-xs font-bold bg-[#FACC15] text-[#183800] hover:bg-[#FDE047] cursor-pointer"
                                      >
                                        🏆{" "}
                                        {t(
                                          "Finish Match & Save Result",
                                          "ম্যাচ শেষ ও ফলাফল সংরক্ষণ"
                                        )}
                                      </button>
                                    </div>
                                  </div>
                                )}

                                {needsNewBatsman && (
                                  <div className="rounded-xl bg-red-500/10 border border-red-500/40 p-2.5 flex flex-col gap-2">
                                    <span className="text-[11px] font-bold text-red-600 dark:text-red-300">
                                      🚨{" "}
                                      {strikerMissing
                                        ? t(
                                            "New Striker Needed! Tap the incoming batsman:",
                                            "নতুন স্ট্রাইকার নির্বাচন করুন:"
                                          )
                                        : t(
                                            "New Non-Striker Needed! Tap the incoming batsman:",
                                            "নন-স্ট্রাইকার নির্বাচন করুন:"
                                          )}
                                    </span>
                                    <div className="flex flex-wrap gap-1.5">
                                      {availableNextBatsmen.map((p) => (
                                        <button
                                          key={`next-bat-${p.playerId}`}
                                          type="button"
                                          onClick={() => {
                                            if (strikerMissing) {
                                              setLiveStrikerId(p.playerId);
                                              syncCreaseSelection(
                                                p.playerId,
                                                liveNonStrikerId,
                                                liveBowlerId
                                              );
                                            } else {
                                              setLiveNonStrikerId(p.playerId);
                                              syncCreaseSelection(
                                                liveStrikerId,
                                                p.playerId,
                                                liveBowlerId
                                              );
                                            }
                                          }}
                                          className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#135604] text-[#ACF771] hover:bg-[#2E6F1E] cursor-pointer"
                                        >
                                          + {p.playerName}
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {overJustEnded && bowlRoster.length > 0 && (
                                  <div className="rounded-xl bg-amber-500/10 border border-amber-400/40 p-2.5 flex flex-col gap-2">
                                    <div className="flex items-center justify-between">
                                      <span className="text-[11px] font-bold text-amber-700 dark:text-amber-300">
                                        ✅{" "}
                                        {t(
                                          "Over Complete (6 Balls)! Select new bowler:",
                                          "ওভার শেষ (৬ বল)! নতুন বোলার নির্বাচন করুন:"
                                        )}
                                      </span>
                                    </div>
                                    <div className="flex flex-wrap gap-1.5">
                                      {bowlRoster.map((p) => {
                                        const isPrev =
                                          p.playerId === lastOverBowlerId &&
                                          bowlRoster.length > 1;
                                        return (
                                          <button
                                            key={`next-bowl-${p.playerId}`}
                                            type="button"
                                            disabled={isPrev}
                                            onClick={() => {
                                              setLiveBowlerId(p.playerId);
                                              setOverJustEnded(false);
                                              syncCreaseSelection(
                                                liveStrikerId,
                                                liveNonStrikerId,
                                                p.playerId
                                              );
                                            }}
                                            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                                              isPrev
                                                ? "bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)] opacity-50 cursor-not-allowed"
                                                : "bg-[#135604] text-[#ACF771] hover:bg-[#2E6F1E] cursor-pointer"
                                            }`}
                                          >
                                            ⚾ {p.playerName} (
                                            {p.oversBowled || "0.0"})
                                            {isPrev ? " • Last Ov" : ""}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}

                                <div className="flex flex-wrap items-center gap-1.5">
                                  {(
                                    ["0", "1", "2", "3", "4", "6", "W"] as const
                                  ).map((b) => (
                                    <button
                                      key={b}
                                      type="button"
                                      disabled={scoringLocked}
                                      onClick={() => {
                                        if (b === "W") {
                                          setWicketFielderId("");
                                          setExtraDrawer((prev) =>
                                            prev === "wicket" ? null : "wicket"
                                          );
                                        } else {
                                          recordLiveBall(m._id!, b);
                                        }
                                      }}
                                      className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors min-h-[40px] min-w-[44px] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${
                                        b === "W"
                                          ? extraDrawer === "wicket"
                                            ? "bg-red-700 text-white ring-2 ring-red-300"
                                            : "bg-red-600 text-white hover:bg-red-700"
                                          : b === "4" || b === "6"
                                          ? "bg-[#135604] text-[#ACF771] hover:bg-[#2E6F1E]"
                                          : "bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[#7AC143]"
                                      }`}
                                    >
                                      {b === "0" ? "Dot (0)" : b === "W" ? "OUT (W)" : b}
                                    </button>
                                  ))}
                                  <button
                                    type="button"
                                    disabled={scoringLocked}
                                    onClick={() =>
                                      setExtraDrawer((prev) =>
                                        prev === "out" ? null : "out"
                                      )
                                    }
                                    className={`px-3 py-2 rounded-xl text-xs font-bold min-h-[40px] disabled:opacity-40 cursor-pointer ${
                                      extraDrawer === "out"
                                        ? "bg-red-700 text-white ring-2 ring-red-300"
                                        : "bg-red-500/15 text-red-700 dark:text-red-300 hover:bg-red-500/25"
                                    }`}
                                  >
                                    Run Out / Retire ▾
                                  </button>
                                  <button
                                    type="button"
                                    disabled={scoringLocked}
                                    onClick={() =>
                                      setExtraDrawer((prev) =>
                                        prev === "wd" ? null : "wd"
                                      )
                                    }
                                    className={`px-3 py-2 rounded-xl text-xs font-bold min-h-[40px] disabled:opacity-40 cursor-pointer ${
                                      extraDrawer === "wd"
                                        ? "bg-amber-500 text-[#183800] ring-2 ring-amber-300"
                                        : "bg-amber-400 text-[#183800] hover:bg-amber-300"
                                    }`}
                                  >
                                    WD ▾
                                  </button>
                                  <button
                                    type="button"
                                    disabled={scoringLocked}
                                    onClick={() =>
                                      setExtraDrawer((prev) =>
                                        prev === "nb" ? null : "nb"
                                      )
                                    }
                                    className={`px-3 py-2 rounded-xl text-xs font-bold min-h-[40px] disabled:opacity-40 cursor-pointer ${
                                      extraDrawer === "nb"
                                        ? "bg-amber-500 text-[#183800] ring-2 ring-amber-300"
                                        : "bg-amber-400 text-[#183800] hover:bg-amber-300"
                                    }`}
                                  >
                                    NB ▾
                                  </button>
                                  <button
                                    type="button"
                                    disabled={scoringLocked}
                                    onClick={() =>
                                      setExtraDrawer((prev) =>
                                        prev === "bye" ? null : "bye"
                                      )
                                    }
                                    className={`px-3 py-2 rounded-xl text-xs font-bold min-h-[40px] disabled:opacity-40 cursor-pointer ${
                                      extraDrawer === "bye"
                                        ? "bg-sky-500 text-white"
                                        : "bg-sky-500/15 text-sky-700 dark:text-sky-300 hover:bg-sky-500/25"
                                    }`}
                                  >
                                    Bye/LB ▾
                                  </button>
                            {liveUndoStack.length > 0 && (
                              <button
                                type="button"
                                onClick={() => undoLastLiveBall(m._id!)}
                                className="px-2.5 py-2 rounded-xl text-[11px] font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 hover:bg-amber-500/25 cursor-pointer"
                              >
                                ↩ {t("Undo", "পূর্বাবস্থায়")}
                              </button>
                            )}
                            {liveRecentBalls.length > 0 && (
                              <button
                                type="button"
                                onClick={() => {
                                  setLiveRecentBalls([]);
                                  void persistLiveSnapshot(m._id!, {
                                    teamScore: liveTeamScore,
                                    teamOvers: liveTeamOvers,
                                    teamExtras: liveTeamExtras,
                                    oppScore: liveOppScore,
                                    oppOvers: liveOppOvers,
                                    oppExtras: liveOppExtras,
                                    battingTeam: liveBattingTeam,
                                    strikerId: liveStrikerId,
                                    nonStrikerId: liveNonStrikerId,
                                    bowlerId: liveBowlerId,
                                    recentBalls: [],
                                    squad: completingSquad,
                                    oppSquad: completingOppSquad,
                                  });
                                }}
                                className="ml-auto text-[11px] text-[var(--text-muted)] hover:underline cursor-pointer"
                              >
                                {t("Clear balls", "বল মুছুন")}
                              </button>
                            )}
                          </div>

                          {extraDrawer === "wicket" && (
                            <div className="rounded-xl bg-red-500/10 border border-red-500/40 p-3 flex flex-col gap-2.5">
                              <div className="flex items-center justify-between gap-2 flex-wrap">
                                <span className="text-xs font-bold text-red-700 dark:text-red-300">
                                  🏏 {t("How was the batsman out? (ICC Rules)", "কিভাবে আউট হয়েছে? (আইসিসি নিয়ম)")}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setExtraDrawer(null)}
                                  className="text-[11px] font-semibold text-[var(--text-muted)] hover:underline cursor-pointer"
                                >
                                  ✕ {t("Cancel", "বাতিল")}
                                </button>
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                <label className="text-[11px] font-semibold text-[var(--text-primary)]">
                                  {t("Fielder / Catcher / Keeper:", "ফিল্ডার / ক্যাচার / কিপার:")}
                                </label>
                                <select
                                  value={wicketFielderId}
                                  onChange={(e) => setWicketFielderId(e.target.value)}
                                  className="px-2.5 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-primary)] min-w-[160px]"
                                >
                                  <option value="">
                                    {t("Select fielder (optional)", "ফিল্ডার বাছাই করুন (ঐচ্ছিক)")}
                                  </option>
                                  {(liveBattingTeam === "pragati"
                                    ? completingOppSquad
                                    : completingSquad
                                  ).map((fp) => (
                                    <option key={fp.playerId} value={fp.playerId}>
                                      #{fp.jerseyNumber} {fp.playerName}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div className="flex flex-wrap items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    recordLiveBall(m._id!, "W", {
                                      dismissalKind: "caught",
                                      fielderId: wicketFielderId || undefined,
                                    })
                                  }
                                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-red-600 text-white hover:bg-red-700 cursor-pointer"
                                >
                                  🧤 {t("Caught (c Fielder)", "ক্যাচ আউট")}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    recordLiveBall(m._id!, "W", {
                                      dismissalKind: "bowled",
                                    })
                                  }
                                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-red-600 text-white hover:bg-red-700 cursor-pointer"
                                >
                                  🎯 {t("Bowled", "বোল্ড")}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    recordLiveBall(m._id!, "W", {
                                      dismissalKind: "lbw",
                                    })
                                  }
                                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-red-600 text-white hover:bg-red-700 cursor-pointer"
                                >
                                  🦵 {t("LBW", "এলবিডব্লিউ")}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    recordLiveBall(m._id!, "W", {
                                      dismissalKind: "stumped",
                                      fielderId: wicketFielderId || undefined,
                                    })
                                  }
                                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-red-600 text-white hover:bg-red-700 cursor-pointer"
                                >
                                  ⚡ {t("Stumped", "স্টাম্পড")}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    recordLiveBall(m._id!, "W", {
                                      dismissalKind: "hitwicket",
                                    })
                                  }
                                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-red-700 text-white hover:bg-red-800 cursor-pointer"
                                >
                                  {t("Hit Wicket", "হিট উইকেট")}
                                </button>
                              </div>
                            </div>
                          )}

                          {extraDrawer === "out" && (
                            <div className="rounded-xl bg-red-500/10 border border-red-500/40 p-2.5 flex flex-col gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[11px] font-bold text-red-700 dark:text-red-300">
                                  🏃 {t("Run-Out Fielder (No bowler wicket):", "রান-আউট ফিল্ডার (বোলার উইকেট পাবে না):")}
                                </span>
                                <select
                                  value={roFielderId}
                                  onChange={(e) => setRoFielderId(e.target.value)}
                                  className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-primary)] min-w-[150px]"
                                >
                                  <option value="">
                                    {t("Select fielder (optional)", "ফিল্ডার বাছাই করুন (ঐচ্ছিক)")}
                                  </option>
                                  {(liveBattingTeam === "pragati"
                                    ? completingOppSquad
                                    : completingSquad
                                  ).map((fp) => (
                                    <option key={fp.playerId} value={fp.playerId}>
                                      #{fp.jerseyNumber} {fp.playerName}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-[11px] font-bold text-red-700 dark:text-red-300 mr-1">
                                  {t("Run Out Striker:", "রান আউট (স্ট্রাইকার):")}
                                </span>
                                {(
                                  [
                                    { tok: "RO", label: "RO (0)" },
                                    { tok: "RO+1", label: "RO+1" },
                                    { tok: "RO+2", label: "RO+2" },
                                    { tok: "RO+3", label: "RO+3" },
                                  ] as const
                                ).map((opt) => (
                                  <button
                                    key={`ro-s-${opt.tok}`}
                                    type="button"
                                    onClick={() =>
                                      recordLiveBall(m._id!, opt.tok, {
                                        outTarget: "striker",
                                        dismissalKind: "runout",
                                        fielderId: roFielderId || undefined,
                                      })
                                    }
                                    className="px-2.5 py-1 rounded-lg text-xs font-bold bg-red-600 text-white hover:bg-red-700 cursor-pointer"
                                  >
                                    {opt.label}
                                  </button>
                                ))}
                              </div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-[11px] font-bold text-red-700 dark:text-red-300 mr-1">
                                  {t("Run Out Non-Striker:", "রান আউট (নন-স্ট্রাইকার):")}
                                </span>
                                {(
                                  [
                                    { tok: "RO", label: "RO NS (0)" },
                                    { tok: "RO+1", label: "RO NS+1" },
                                    { tok: "RO+2", label: "RO NS+2" },
                                  ] as const
                                ).map((opt) => (
                                  <button
                                    key={`ro-ns-${opt.tok}`}
                                    type="button"
                                    onClick={() =>
                                      recordLiveBall(m._id!, opt.tok, {
                                        outTarget: "nonStriker",
                                        dismissalKind: "runout",
                                        fielderId: roFielderId || undefined,
                                      })
                                    }
                                    className="px-2.5 py-1 rounded-lg text-xs font-bold bg-red-600 text-white hover:bg-red-700 cursor-pointer"
                                  >
                                    {opt.label}
                                  </button>
                                ))}
                              </div>
                              <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-red-500/20">
                                <span className="text-[11px] font-bold text-purple-700 dark:text-purple-300 mr-1">
                                  {t("Retire / Return:", "রিটায়ার / ফিরে যাওয়া:")}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    recordLiveBall(m._id!, "RET", {
                                      outTarget: "striker",
                                    })
                                  }
                                  className="px-2.5 py-1 rounded-lg text-xs font-bold bg-red-700 text-white hover:bg-red-800 cursor-pointer"
                                >
                                  {t("Retire Out (Striker)", "রিটায়ার আউট")}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    recordLiveBall(m._id!, "RETH", {
                                      outTarget: "striker",
                                    })
                                  }
                                  className="px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-600 text-white hover:bg-purple-700 cursor-pointer"
                                >
                                  {t("Retire Hurt (Striker)", "রিটায়ার হার্ট (স্ট্রাইকার)")}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    recordLiveBall(m._id!, "RETH", {
                                      outTarget: "nonStriker",
                                    })
                                  }
                                  className="px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-600 text-white hover:bg-purple-700 cursor-pointer"
                                >
                                  {t("Retire Hurt (Non-Striker)", "রিটায়ার হার্ট (নন-স্ট্রাইকার)")}
                                </button>
                              </div>
                            </div>
                          )}

                          {extraDrawer === "wd" && (
                            <div className="rounded-xl bg-amber-400/15 border border-amber-400/40 p-2 flex flex-wrap items-center gap-1.5">
                              <span className="text-[11px] font-bold text-amber-700 dark:text-amber-300 mr-1">
                                {t("Wide + Extra Runs:", "ওয়াইড + অতিরিক্ত রান:")}
                              </span>
                              {(
                                [
                                  { tok: "WD", label: "WD (1)" },
                                  { tok: "WD+1", label: "WD+1 (2)" },
                                  { tok: "WD+2", label: "WD+2 (3)" },
                                  { tok: "WD+3", label: "WD+3 (4)" },
                                  { tok: "WD+4", label: "WD+4 (5)" },
                                ] as const
                              ).map((opt) => (
                                <button
                                  key={opt.tok}
                                  type="button"
                                  onClick={() => recordLiveBall(m._id!, opt.tok)}
                                  className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-amber-400 text-[#183800] hover:bg-amber-300 cursor-pointer"
                                >
                                  {opt.label}
                                </button>
                              ))}
                            </div>
                          )}

                          {extraDrawer === "nb" && (
                            <div className="rounded-xl bg-amber-400/15 border border-amber-400/40 p-2 flex flex-wrap items-center gap-1.5">
                              <span className="text-[11px] font-bold text-amber-700 dark:text-amber-300 mr-1">
                                {t("No-Ball + Bat Runs:", "নো-বল + ব্যাট রান:")}
                              </span>
                              {(
                                [
                                  { tok: "NB", label: "NB (1)" },
                                  { tok: "NB+1", label: "NB+1 (2)" },
                                  { tok: "NB+2", label: "NB+2 (3)" },
                                  { tok: "NB+3", label: "NB+3 (4)" },
                                  { tok: "NB+4", label: "NB+4 (5)" },
                                  { tok: "NB+6", label: "NB+6 (7)" },
                                ] as const
                              ).map((opt) => (
                                <button
                                  key={opt.tok}
                                  type="button"
                                  onClick={() => recordLiveBall(m._id!, opt.tok)}
                                  className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-amber-400 text-[#183800] hover:bg-amber-300 cursor-pointer"
                                >
                                  {opt.label}
                                </button>
                              ))}
                            </div>
                          )}

                          {extraDrawer === "bye" && (
                            <div className="rounded-xl bg-sky-500/15 border border-sky-400/40 p-2 flex flex-wrap items-center gap-1.5">
                              <span className="text-[11px] font-bold text-sky-700 dark:text-sky-300 mr-1">
                                {t("Bye / Leg-Bye Runs:", "বাই / লেগ-বাই রান:")}
                              </span>
                              {(["B+1", "B+2", "B+3", "B+4"] as const).map(
                                (tok) => (
                                  <button
                                    key={tok}
                                    type="button"
                                    onClick={() => recordLiveBall(m._id!, tok)}
                                    className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-sky-500 text-white hover:bg-sky-600 cursor-pointer"
                                  >
                                    {tok}
                                  </button>
                                )
                              )}
                            </div>
                          )}
                              </>
                            );
                          })()}

                          {/* Instant Live Broadcast Preview & Over-by-Over */}
                          {(() => {
                            const batList =
                              liveBattingTeam === "pragati"
                                ? completingSquad
                                : completingOppSquad;
                            const bowlList =
                              liveBattingTeam === "pragati"
                                ? completingOppSquad
                                : completingSquad;
                            const st = batList.find(
                              (p) => p.playerId === liveStrikerId
                            );
                            const ns = batList.find(
                              (p) => p.playerId === liveNonStrikerId
                            );
                            const bw = bowlList.find(
                              (p) => p.playerId === liveBowlerId
                            );
                            const overs = groupBallsIntoOvers(liveRecentBalls);
                            const latestOver = overs[overs.length - 1];
                            const prevOvers = overs.slice(0, -1).reverse();
                            const remainingSlots = Math.max(
                              0,
                              6 - (latestOver?.legalBalls || 0)
                            );
                            return (
                              <div className="rounded-xl bg-[#0B220E] text-white border border-[#7AC143]/40 p-3 flex flex-col gap-2 text-xs">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex items-center gap-2 font-bold">
                                    <span className="text-[#FDE047]">
                                      {liveBattingTeam === "pragati"
                                        ? "Pragati"
                                        : m.opponent}
                                      :{" "}
                                      {(liveBattingTeam === "pragati"
                                        ? liveTeamScore
                                        : liveOppScore) || "0/0"}
                                    </span>
                                    <span className="text-white/75 font-[family-name:var(--font-source-code-pro)]">
                                      (
                                      {(liveBattingTeam === "pragati"
                                        ? liveTeamOvers
                                        : liveOppOvers) || "0.0 Ov"}
                                      )
                                    </span>
                                    {isFreeHitNext(liveRecentBalls) && (
                                      <span className="px-2 py-0.5 rounded-full bg-amber-400 text-[#183800] text-[10px] font-extrabold uppercase animate-pulse">
                                        🔥 FREE HIT
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex flex-wrap items-center gap-2.5 text-[11px]">
                                    {st && (
                                      <span className="text-[#ACF771] font-semibold">
                                        🏏 {st.playerName}* {st.runs ?? 0}(
                                        {st.ballsFaced ?? 0})
                                      </span>
                                    )}
                                    {ns && (
                                      <span className="text-white/80">
                                        {ns.playerName} {ns.runs ?? 0}(
                                        {ns.ballsFaced ?? 0})
                                      </span>
                                    )}
                                    {bw && (
                                      <span className="text-amber-300">
                                        ⚾ {bw.playerName}{" "}
                                        {bw.oversBowled || "0.0"}-
                                        {bw.runsConceded ?? 0}-
                                        {bw.wickets ?? 0}
                                      </span>
                                    )}
                                  </div>
                                </div>

                                {latestOver && (
                                  <div className="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-white/10">
                                    <span className="text-[10px] font-bold uppercase text-[#FDE047]">
                                      {t(
                                        `Over ${latestOver.overNumber}:`,
                                        `ওভার ${latestOver.overNumber}:`
                                      )}
                                    </span>
                                    {latestOver.balls.map((ball, i) => (
                                      <span
                                        key={`adm-cur-${i}-${ball}`}
                                        className={`min-w-6 h-6 px-1.5 rounded-full text-[10px] font-bold flex items-center justify-center ${
                                          ball === "W"
                                            ? "bg-red-600 text-white"
                                            : ball === "4" || ball === "6"
                                            ? "bg-[#7AC143] text-[#183800]"
                                            : ball.startsWith("WD") ||
                                              ball.startsWith("NB")
                                            ? "bg-amber-400 text-[#183800]"
                                            : ball.startsWith("B+")
                                            ? "bg-sky-400 text-[#082032]"
                                            : "bg-white/15 text-white"
                                        }`}
                                      >
                                        {ball === "0" ? "•" : ball}
                                      </span>
                                    ))}
                                    {Array.from({ length: remainingSlots }).map(
                                      (_, idx) => (
                                        <span
                                          key={`adm-rem-${idx}`}
                                          className="w-6 h-6 rounded-full border border-dashed border-white/25"
                                        />
                                      )
                                    )}
                                    <span className="ml-auto text-[11px] font-semibold text-white/80 font-[family-name:var(--font-source-code-pro)]">
                                      {latestOver.runs} {t("runs", "রান")}
                                      {latestOver.wickets > 0
                                        ? ` • ${latestOver.wickets}W`
                                        : ""}
                                    </span>
                                  </div>
                                )}

                                {prevOvers.length > 0 && (
                                  <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
                                    <span className="text-[10px] uppercase text-white/55 font-bold shrink-0">
                                      {t("Over by Over:", "ওভার অনুযায়ী:")}
                                    </span>
                                    {prevOvers.map((ov) => (
                                      <div
                                        key={`adm-ov-${ov.overNumber}`}
                                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/5 border border-white/10 shrink-0 text-[10px]"
                                      >
                                        <span className="font-bold text-[#ACF771]">
                                          Ov {ov.overNumber}:
                                        </span>
                                        <span className="font-[family-name:var(--font-source-code-pro)] text-white/85">
                                          {ov.balls
                                            .map((b) => (b === "0" ? "•" : b))
                                            .join(" ")}
                                        </span>
                                        <span className="text-white/60 font-semibold ml-1">
                                          ({ov.runs}
                                          {ov.wickets > 0
                                            ? `/${ov.wickets}`
                                            : ""}
                                          )
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            );
                          })()}
                      </div>
                    )}

                    {/* Player Contributions Scorecard */}
                    {(m.sport !== "Cricket" || scorerSubTab === "squad") && (
                      <>
                        <div className="rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] p-3 flex flex-col gap-2.5">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs font-bold text-[var(--text-primary)]">
                          {t(
                            `Player Contributions (${completingSquad.length} in squad)`,
                            `খেলোয়াড়দের অবদান (${completingSquad.length}জন)`
                          )}
                        </span>
                        <select
                          value=""
                          onChange={(e) => {
                            const pid = e.target.value;
                            const found = players.find((pl) => pl._id === pid);
                            if (
                              found &&
                              !completingSquad.some((s) => s.playerId === pid)
                            ) {
                              setCompletingSquad((prev) => [
                                ...prev,
                                {
                                  playerId: found._id!,
                                  playerName: found.name,
                                  jerseyNumber: found.jerseyNumber,
                                  runs: 0,
                                  wickets: 0,
                                  catches: 0,
                                  goals: 0,
                                  assists: 0,
                                  isMotm: false,
                                },
                              ]);
                            }
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs"
                        >
                          <option value="">
                            {t("+ Add Player to Scorecard", "+ খেলোয়াড় যোগ করুন")}
                          </option>
                          {players
                            .filter(
                              (pl) =>
                                pl._id &&
                                !completingSquad.some(
                                  (s) => s.playerId === pl._id
                                )
                            )
                            .map((pl) => (
                              <option key={pl._id} value={pl._id}>
                                #{pl.jerseyNumber} {pl.name}
                              </option>
                            ))}
                        </select>
                      </div>

                      {completingSquad.length === 0 ? (
                        <p className="text-[11px] text-[var(--text-muted)]">
                          {t(
                            "No players in Playing 11 yet. Select players above to record runs, wickets, catches, or goals.",
                            "এখনো কোনো খেলোয়াড় যোগ করা হয়নি। রান, উইকেট, ক্যাচ বা গোল যোগ করতে উপরে থেকে খেলোয়াড় নির্বাচন করুন।"
                          )}
                        </p>
                      ) : (
                        <div className="flex flex-col gap-2 max-h-64 overflow-y-auto pr-1">
                          {completingSquad.map((entry, idx) => (
                            <div
                              key={entry.playerId}
                              className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2.5 flex flex-wrap items-center gap-2 text-xs"
                            >
                              <span className="font-bold text-[var(--text-primary)] min-w-[120px] flex-1">
                                #{entry.jerseyNumber} {entry.playerName}
                              </span>

                              {m.sport === "Football" ? (
                                <>
                                  <label className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                                    Goals
                                    <input
                                      type="number"
                                      min={0}
                                      value={entry.goals ?? 0}
                                      onChange={(e) => {
                                        const v = Number(e.target.value) || 0;
                                        setCompletingSquad((prev) =>
                                          prev.map((s, i) =>
                                            i === idx ? { ...s, goals: v } : s
                                          )
                                        );
                                      }}
                                      className="w-14 px-2 py-1 rounded bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                                    />
                                  </label>
                                  <label className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                                    Assists
                                    <input
                                      type="number"
                                      min={0}
                                      value={entry.assists ?? 0}
                                      onChange={(e) => {
                                        const v = Number(e.target.value) || 0;
                                        setCompletingSquad((prev) =>
                                          prev.map((s, i) =>
                                            i === idx ? { ...s, assists: v } : s
                                          )
                                        );
                                      }}
                                      className="w-14 px-2 py-1 rounded bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                                    />
                                  </label>
                                </>
                              ) : (
                                <>
                                  <label className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                                    R
                                    <input
                                      type="number"
                                      min={0}
                                      value={entry.runs ?? 0}
                                      onChange={(e) => {
                                        const v = Number(e.target.value) || 0;
                                        setCompletingSquad((prev) =>
                                          prev.map((s, i) =>
                                            i === idx ? { ...s, runs: v } : s
                                          )
                                        );
                                      }}
                                      className="w-12 px-1.5 py-1 rounded bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                                    />
                                  </label>
                                  <label className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                                    B
                                    <input
                                      type="number"
                                      min={0}
                                      value={entry.ballsFaced ?? 0}
                                      onChange={(e) => {
                                        const v = Number(e.target.value) || 0;
                                        setCompletingSquad((prev) =>
                                          prev.map((s, i) =>
                                            i === idx
                                              ? { ...s, ballsFaced: v }
                                              : s
                                          )
                                        );
                                      }}
                                      className="w-12 px-1.5 py-1 rounded bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                                    />
                                  </label>
                                  <label className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                                    O
                                    <input
                                      type="text"
                                      placeholder="2.0"
                                      value={entry.oversBowled ?? ""}
                                      onChange={(e) => {
                                        const v = e.target.value;
                                        setCompletingSquad((prev) =>
                                          prev.map((s, i) =>
                                            i === idx
                                              ? { ...s, oversBowled: v }
                                              : s
                                          )
                                        );
                                      }}
                                      className="w-12 px-1.5 py-1 rounded bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                                    />
                                  </label>
                                  <label className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                                    RC
                                    <input
                                      type="number"
                                      min={0}
                                      value={entry.runsConceded ?? 0}
                                      onChange={(e) => {
                                        const v = Number(e.target.value) || 0;
                                        setCompletingSquad((prev) =>
                                          prev.map((s, i) =>
                                            i === idx
                                              ? { ...s, runsConceded: v }
                                              : s
                                          )
                                        );
                                      }}
                                      className="w-12 px-1.5 py-1 rounded bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                                    />
                                  </label>
                                  <label className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                                    W
                                    <input
                                      type="number"
                                      min={0}
                                      value={entry.wickets ?? 0}
                                      onChange={(e) => {
                                        const v = Number(e.target.value) || 0;
                                        setCompletingSquad((prev) =>
                                          prev.map((s, i) =>
                                            i === idx ? { ...s, wickets: v } : s
                                          )
                                        );
                                      }}
                                      className="w-11 px-1.5 py-1 rounded bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                                    />
                                  </label>
                                  <label className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                                    C
                                    <input
                                      type="number"
                                      min={0}
                                      value={entry.catches ?? 0}
                                      onChange={(e) => {
                                        const v = Number(e.target.value) || 0;
                                        setCompletingSquad((prev) =>
                                          prev.map((s, i) =>
                                            i === idx ? { ...s, catches: v } : s
                                          )
                                        );
                                      }}
                                      className="w-11 px-1.5 py-1 rounded bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                                    />
                                  </label>
                                  <label className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                                    RO
                                    <input
                                      type="number"
                                      min={0}
                                      value={entry.runOuts ?? 0}
                                      onChange={(e) => {
                                        const v = Number(e.target.value) || 0;
                                        setCompletingSquad((prev) =>
                                          prev.map((s, i) =>
                                            i === idx ? { ...s, runOuts: v } : s
                                          )
                                        );
                                      }}
                                      className="w-11 px-1.5 py-1 rounded bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                                    />
                                  </label>
                                </>
                              )}

                              <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={Boolean(entry.isMotm)}
                                  onChange={(e) => {
                                    const checked = e.target.checked;
                                    setCompletingSquad((prev) =>
                                      prev.map((s, i) =>
                                        i === idx ? { ...s, isMotm: checked } : s
                                      )
                                    );
                                  }}
                                />
                                MOTM 🏆
                              </label>

                              <button
                                type="button"
                                onClick={() =>
                                  setCompletingSquad((prev) =>
                                    prev.filter((_, i) => i !== idx)
                                  )
                                }
                                className="text-[#BA1A1A] hover:underline text-[11px] cursor-pointer"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Opponent Team Batting & Bowling Scorecard */}
                    <div className="rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] p-3 flex flex-col gap-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[var(--text-primary)]">
                          {t(
                            `${m.opponent} Scorecard (${completingOppSquad.length})`,
                            `${m.opponent} স্কোরকার্ড (${completingOppSquad.length}জন)`
                          )}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <label className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                            {t("Pragati Extras", "প্রগতি অতিরিক্ত")}
                            <input
                              type="number"
                              min={0}
                              value={liveTeamExtras}
                              onChange={(e) => setLiveTeamExtras(e.target.value)}
                              className="w-12 px-1.5 py-1 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                            />
                          </label>
                          <label className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                            {t("Opp Extras", "প্রতিপক্ষ অতিরিক্ত")}
                            <input
                              type="number"
                              min={0}
                              value={liveOppExtras}
                              onChange={(e) => setLiveOppExtras(e.target.value)}
                              className="w-12 px-1.5 py-1 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                            />
                          </label>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={newOppPlayerName}
                          onChange={(e) => setNewOppPlayerName(e.target.value)}
                          placeholder={t(
                            `Add ${m.opponent} player name...`,
                            `${m.opponent}-এর খেলোয়াড়ের নাম লিখুন...`
                          )}
                          className="flex-1 px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const name = newOppPlayerName.trim();
                            if (!name) return;
                            setCompletingOppSquad((prev) => [
                              ...prev,
                              {
                                playerId: `opp-${Date.now()}`,
                                playerName: name,
                                jerseyNumber: prev.length + 1,
                                runs: 0,
                                ballsFaced: 0,
                                oversBowled: "",
                                runsConceded: 0,
                                wickets: 0,
                                catches: 0,
                                isMotm: false,
                              },
                            ]);
                            setNewOppPlayerName("");
                          }}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#135604] text-white cursor-pointer"
                        >
                          {t("+ Add", "+ যোগ")}
                        </button>
                      </div>

                      {completingOppSquad.length > 0 && (
                        <div className="flex flex-col gap-2 max-h-52 overflow-y-auto pr-1">
                          {completingOppSquad.map((entry, idx) => (
                            <div
                              key={entry.playerId}
                              className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2 flex flex-wrap items-center gap-2 text-xs"
                            >
                              <span className="font-bold text-[var(--text-primary)] min-w-[110px] flex-1">
                                {entry.playerName}
                              </span>
                              <label className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                                R
                                <input
                                  type="number"
                                  min={0}
                                  value={entry.runs ?? 0}
                                  onChange={(e) => {
                                    const v = Number(e.target.value) || 0;
                                    setCompletingOppSquad((prev) =>
                                      prev.map((s, i) =>
                                        i === idx ? { ...s, runs: v } : s
                                      )
                                    );
                                  }}
                                  className="w-12 px-1.5 py-1 rounded bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                                />
                              </label>
                              <label className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                                B
                                <input
                                  type="number"
                                  min={0}
                                  value={entry.ballsFaced ?? 0}
                                  onChange={(e) => {
                                    const v = Number(e.target.value) || 0;
                                    setCompletingOppSquad((prev) =>
                                      prev.map((s, i) =>
                                        i === idx ? { ...s, ballsFaced: v } : s
                                      )
                                    );
                                  }}
                                  className="w-12 px-1.5 py-1 rounded bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                                />
                              </label>
                              <label className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                                O
                                <input
                                  type="text"
                                  placeholder="2.0"
                                  value={entry.oversBowled ?? ""}
                                  onChange={(e) => {
                                    const v = e.target.value;
                                    setCompletingOppSquad((prev) =>
                                      prev.map((s, i) =>
                                        i === idx
                                          ? { ...s, oversBowled: v }
                                          : s
                                      )
                                    );
                                  }}
                                  className="w-12 px-1.5 py-1 rounded bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                                />
                              </label>
                              <label className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                                RC
                                <input
                                  type="number"
                                  min={0}
                                  value={entry.runsConceded ?? 0}
                                  onChange={(e) => {
                                    const v = Number(e.target.value) || 0;
                                    setCompletingOppSquad((prev) =>
                                      prev.map((s, i) =>
                                        i === idx
                                          ? { ...s, runsConceded: v }
                                          : s
                                      )
                                    );
                                  }}
                                  className="w-12 px-1.5 py-1 rounded bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                                />
                              </label>
                              <label className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                                W
                                <input
                                  type="number"
                                  min={0}
                                  value={entry.wickets ?? 0}
                                  onChange={(e) => {
                                    const v = Number(e.target.value) || 0;
                                    setCompletingOppSquad((prev) =>
                                      prev.map((s, i) =>
                                        i === idx ? { ...s, wickets: v } : s
                                      )
                                    );
                                  }}
                                  className="w-11 px-1.5 py-1 rounded bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                                />
                              </label>
                              <button
                                type="button"
                                onClick={() =>
                                  setCompletingOppSquad((prev) =>
                                    prev.filter((_, i) => i !== idx)
                                  )
                                }
                                className="text-[#BA1A1A] hover:underline text-[11px] cursor-pointer"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                      </>
                    )}

                    {/* Admin-Only Individual Player Analysis + Team Analysis (Both Teams) */}
                    {m.sport === "Cricket" && scorerSubTab === "analysis" && (() => {
                      const homeTeamA = computeTeamAnalysis(
                        completingSquad,
                        completingOppSquad,
                        liveTeamScore,
                        liveTeamOvers,
                        Number(liveTeamExtras) || 0
                      );
                      const oppTeamA = computeTeamAnalysis(
                        completingOppSquad,
                        completingSquad,
                        liveOppScore,
                        liveOppOvers,
                        Number(liveOppExtras) || 0
                      );
                      const sections = [
                        {
                          title: t("Pragati Jubo Gosthi", "প্রগতি যুব গোষ্ঠী"),
                          teamA: homeTeamA,
                          players: completingSquad.map(computePlayerAnalysis),
                        },
                        {
                          title: m.opponent,
                          teamA: oppTeamA,
                          players: completingOppSquad.map(computePlayerAnalysis),
                        },
                      ];

                      return (
                        <div className="flex flex-col gap-4">
                          {sections.map((sec) => (
                            <div
                              key={sec.title}
                              className="rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] p-3 flex flex-col gap-3"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-extrabold uppercase tracking-wide text-[var(--text-primary)]">
                                  📊 {sec.title} —{" "}
                                  {t("Individual Player Analysis", "ব্যক্তিগত খেলোয়াড় বিশ্লেষণ")}
                                </span>
                                <span className="text-[11px] font-bold text-[#387200] dark:text-[#ACF771] font-[family-name:var(--font-source-code-pro)]">
                                  {sec.teamA.totalRuns}/{sec.teamA.wicketsLost} • CRR{" "}
                                  {sec.teamA.runRate.toFixed(2)} • Dot{" "}
                                  {sec.teamA.dotPct}%
                                </span>
                              </div>

                              {sec.players.length === 0 ? (
                                <p className="text-xs text-[var(--text-muted)]">
                                  {t(
                                    "No player stats recorded yet.",
                                    "এখনও কোনো খেলোয়াড়ের পরিসংখ্যান যুক্ত হয়নি।"
                                  )}
                                </p>
                              ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                  {sec.players.map((pa) => (
                                    <div
                                      key={`${sec.title}-${pa.playerName}`}
                                      className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2.5 flex flex-col gap-1.5 text-xs"
                                    >
                                      <div className="flex items-center justify-between gap-2">
                                        <span className="font-bold text-[var(--text-primary)] truncate">
                                          {pa.jerseyNumber ? `#${pa.jerseyNumber} ` : ""}
                                          {pa.playerName}
                                        </span>
                                        <div className="flex flex-wrap items-center gap-1 shrink-0">
                                          {pa.batTag && (
                                            <span
                                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                                pa.batTag.tone === "good"
                                                  ? "bg-[#7AC143]/20 text-[#387200] dark:text-[#ACF771]"
                                                  : pa.batTag.tone === "warn"
                                                  ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                                                  : "bg-[var(--bg-surface-low)] text-[var(--text-muted)]"
                                              }`}
                                            >
                                              {t(pa.batTag.label, pa.batTag.labelBn)}
                                            </span>
                                          )}
                                          {pa.bowlTag && (
                                            <span
                                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                                pa.bowlTag.tone === "good"
                                                  ? "bg-sky-500/15 text-sky-700 dark:text-sky-300"
                                                  : pa.bowlTag.tone === "warn"
                                                  ? "bg-red-500/15 text-red-600 dark:text-red-300"
                                                  : "bg-[var(--bg-surface-low)] text-[var(--text-muted)]"
                                              }`}
                                            >
                                              {t(pa.bowlTag.label, pa.bowlTag.labelBn)}
                                            </span>
                                          )}
                                        </div>
                                      </div>

                                      {(pa.ballsFaced > 0 || pa.runs > 0) && (
                                        <div className="text-[11px] text-[var(--text-secondary)] flex flex-wrap gap-x-3 gap-y-0.5">
                                          <span>
                                            🏏 <strong>{pa.runs}</strong>({pa.ballsFaced}) • SR{" "}
                                            <strong>{pa.sr.toFixed(1)}</strong>
                                          </span>
                                          <span>
                                            Dot: <strong>{pa.dots}</strong> ({pa.dotPct}%)
                                          </span>
                                          <span>
                                            1s:{pa.ones} 2s:{pa.twos} 3s:{pa.threes} 4s:{pa.fours} 6s:{pa.sixes}
                                          </span>
                                          <span>
                                            Bdy%: <strong>{pa.boundaryPct}%</strong>
                                          </span>
                                        </div>
                                      )}

                                      {(Number.parseFloat(pa.oversBowled) > 0 ||
                                        pa.wickets > 0 ||
                                        pa.runsConceded > 0) && (
                                        <div className="text-[11px] text-[var(--text-secondary)] flex flex-wrap gap-x-3">
                                          <span>
                                            ⚾ {pa.oversBowled} Ov •{" "}
                                            <strong>
                                              {pa.runsConceded}R / {pa.wickets}W
                                            </strong>{" "}
                                            • ECO <strong>{pa.economy.toFixed(2)}</strong>
                                          </span>
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      );
                    })()}

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSaveMatchScore(m._id!, "live")}
                        className="px-4 py-2 rounded-full text-xs font-semibold bg-red-600 text-white hover:bg-red-700 cursor-pointer"
                      >
                        {t("Save Live Score 🔴", "লাইভ স্কোর প্রকাশ করুন 🔴")}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveMatchScore(m._id!, "completed")}
                        className="px-4 py-2 rounded-full text-xs font-semibold bg-[#7AC143] text-[#183800] cursor-pointer"
                      >
                        {t(
                          "Finish Match & Save Result",
                          "ম্যাচ শেষ ও ফলাফল সংরক্ষণ"
                        )}
                      </button>
                      {m.status === "live" && (
                        <button
                          type="button"
                          onClick={() => handleResetMatchToUpcoming(m._id!)}
                          className="px-3.5 py-2 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/40 hover:bg-amber-500/25 cursor-pointer"
                        >
                          {t("Off Live (Reset to Upcoming)", "লাইভ বন্ধ করুন (আসন্ন)")}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setCompletingId(null)}
                        className="px-3 py-2 rounded-full text-xs font-semibold bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-[var(--text-secondary)] cursor-pointer"
                      >
                        {t("Close", "বন্ধ করুন")}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: PLAYERS */}
      {tab === "players" && (
        <div className="flex flex-col gap-8">
          {/* Full Squad Group Photo Upload Card */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setSquadSaving(true);
              try {
                let imageUrl = squadBanner.imageUrl;
                if (squadFile) {
                  const uploaded = await uploadFile(squadFile, "players");
                  imageUrl = uploaded.url;
                }
                const res = await fetch("/api/squad-banner", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    imageUrl,
                    caption: squadCaption,
                    captionBn: squadCaptionBn,
                  }),
                });
                const data = await res.json();
                if (!res.ok) {
                  throw new Error(data.error || "Failed to save squad photo.");
                }
                setSquadBanner(data.banner);
                setSquadFile(null);
                setSquadCompressInfo("");
                notify("ok", t("Full Squad photo updated!", "পূর্ণ স্কোয়াড ছবি আপডেট হয়েছে!"));
              } catch (err) {
                notify(
                  "err",
                  err instanceof Error ? err.message : "Failed to save squad photo."
                );
              } finally {
                setSquadSaving(false);
              }
            }}
            className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center"
          >
            <div className="lg:col-span-4 relative h-40 sm:h-44 rounded-2xl overflow-hidden bg-[#0B3502] border border-[#7AC143]/40">
              <Image
                src={squadBanner.imageUrl}
                alt="Full Club Squad"
                fill
                className="object-cover"
                sizes="400px"
              />
            </div>
            <div className="lg:col-span-8 flex flex-col gap-3">
              <div>
                <h2 className="font-[family-name:var(--font-radio-canada)] font-bold text-lg text-[var(--text-primary)]">
                  {t(
                    "Full Club Squad Photo (Shown above Our Players)",
                    "পূর্ণ ক্লাব স্কোয়াডের ছবি (খেলোয়াড়দের উপরে দেখাবে)"
                  )}
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  {t(
                    "Upload 1 wide group photo of the full squad.",
                    "পুরো দলের ১টি গ্রুপ ছবি আপলোড করুন।"
                  )}
                </p>
              </div>
              {opponentClubs.length > 0 && (
              <div className="rounded-xl bg-[#7AC143]/10 border border-[#7AC143]/40 p-3 flex flex-col gap-1.5">
                <span className="text-[11px] font-bold text-[#135604] dark:text-[#ACF771]">
                  ⚡{" "}
                  {t(
                    "Quick Fill from Saved Club (Logo + Squad)",
                    "সেভ করা ক্লাব থেকে অটো-ফিল (লোগো ও খেলোয়াড়)"
                  )}
                </span>
                <select
                  value={selectedSavedClubId}
                  onChange={(e) => {
                    const cid = e.target.value;
                    setSelectedSavedClubId(cid);
                    const club = opponentClubs.find((c) => c._id === cid);
                    if (!club) return;
                    setMOpponent(club.name);
                    setMOpponentBn(club.nameBn || "");
                    setMOpponentLogoUrl(club.logoUrl || "");
                    setMOpponentLogoFile(null);
                    setMOppSquad(
                      (club.players || []).map((p, idx) => ({
                        playerId: `opp-${Date.now()}-${idx}`,
                        playerName: p.name,
                        jerseyNumber: p.jerseyNumber || idx + 1,
                        runs: 0,
                        ballsFaced: 0,
                        fours: 0,
                        sixes: 0,
                        oversBowled: "",
                        runsConceded: 0,
                        wickets: 0,
                        catches: 0,
                      }))
                    );
                  }}
                  className="px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-semibold"
                >
                  <option value="">
                    {t(
                      "-- Select Saved Opponent Club --",
                      "-- সেভ করা ক্লাব বেছে নিন --"
                    )}
                  </option>
                  {opponentClubs.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} ({c.players?.length || 0}{" "}
                      {t("players", "খেলোয়াড়")})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={squadCaption}
                  onChange={(e) => setSquadCaption(e.target.value)}
                  placeholder="Caption (English)"
                  className="px-3.5 py-2 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
                />
                <input
                  type="text"
                  value={squadCaptionBn}
                  onChange={(e) => setSquadCaptionBn(e.target.value)}
                  placeholder="ক্যাপশন (বাংলা)"
                  className="px-3.5 py-2 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
                />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const f = e.target.files?.[0] || null;
                    if (!f) {
                      setSquadFile(null);
                      setSquadCompressInfo("");
                      return;
                    }
                    const res = await compressImageFile(f, {
                      maxDimension: 1400,
                      quality: 0.82,
                    });
                    setSquadFile(res.file);
                    setSquadCompressInfo(
                      `${formatBytes(res.originalBytes)} → ${formatBytes(res.compressedBytes)}`
                    );
                  }}
                  className="text-xs file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-[#7AC143] file:text-[#183800]"
                />
                {squadCompressInfo && (
                  <span className="text-xs font-semibold text-[#135604] dark:text-[#91DA59]">
                    {squadCompressInfo}
                  </span>
                )}
                <button
                  type="submit"
                  disabled={squadSaving}
                  className="ml-auto px-5 py-2 rounded-full text-xs sm:text-sm font-semibold bg-[#135604] text-white hover:bg-[#2E6F1E] disabled:opacity-60 cursor-pointer"
                >
                  {squadSaving
                    ? t("Saving...", "সংরক্ষণ হচ্ছে...")
                    : t("Save Squad Photo", "স্কোয়াড ছবি সংরক্ষণ করুন")}
                </button>
              </div>
            </div>
          </form>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handlePlayerSubmit}
            className="lg:col-span-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 sm:p-6 flex flex-col gap-3.5 sm:gap-4 self-start"
          >
            <h2 className="font-[family-name:var(--font-radio-canada)] font-bold text-xl text-[var(--text-primary)]">
              {t("Add Club Player", "ক্লাব খেলোয়াড় যোগ করুন")}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder={t(
                  "Full Name (EN) e.g. Tariqul Islam",
                  "খেলোয়াড়ের নাম (EN) যেমন: Tariqul Islam"
                )}
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                className="sm:col-span-2 px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
              />
              <input
                type="number"
                required
                placeholder={t("Jersey # e.g. 7", "জার্সি নং যেমন: ৭")}
                value={pJersey}
                onChange={(e) => setPJersey(e.target.value)}
                className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
              />
            </div>

            {opponentClubs.length > 0 && (
              <div className="rounded-xl bg-[#7AC143]/10 border border-[#7AC143]/40 p-3 flex flex-col gap-1.5">
                <span className="text-[11px] font-bold text-[#135604] dark:text-[#ACF771]">
                  ⚡{" "}
                  {t(
                    "Quick Fill from Saved Club (Logo + Squad)",
                    "সেভ করা ক্লাব থেকে অটো-ফিল (লোগো ও খেলোয়াড়)"
                  )}
                </span>
                <select
                  value={selectedSavedClubId}
                  onChange={(e) => {
                    const cid = e.target.value;
                    setSelectedSavedClubId(cid);
                    const club = opponentClubs.find((c) => c._id === cid);
                    if (!club) return;
                    setMOpponent(club.name);
                    setMOpponentBn(club.nameBn || "");
                    setMOpponentLogoUrl(club.logoUrl || "");
                    setMOpponentLogoFile(null);
                    setMOppSquad(
                      (club.players || []).map((p, idx) => ({
                        playerId: `opp-${Date.now()}-${idx}`,
                        playerName: p.name,
                        jerseyNumber: p.jerseyNumber || idx + 1,
                        runs: 0,
                        ballsFaced: 0,
                        fours: 0,
                        sixes: 0,
                        oversBowled: "",
                        runsConceded: 0,
                        wickets: 0,
                        catches: 0,
                      }))
                    );
                  }}
                  className="px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-semibold"
                >
                  <option value="">
                    {t(
                      "-- Select Saved Opponent Club --",
                      "-- সেভ করা ক্লাব বেছে নিন --"
                    )}
                  </option>
                  {opponentClubs.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} ({c.players?.length || 0}{" "}
                      {t("players", "খেলোয়াড়")})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder={t(
                  "Name (Bangla) যেমন: তারিকুল ইসলাম",
                  "নাম (বাংলা) যেমন: তারিকুল ইসলাম"
                )}
                value={pNameBn}
                onChange={(e) => setPNameBn(e.target.value)}
                className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
              />
              <input
                type="text"
                placeholder={t(
                  "Role (Bangla) যেমন: অলরাউন্ডার",
                  "ভূমিকা (বাংলা) যেমন: অলরাউন্ডার"
                )}
                value={pRoleBn}
                onChange={(e) => setPRoleBn(e.target.value)}
                className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
              />
            </div>

            {opponentClubs.length > 0 && (
              <div className="rounded-xl bg-[#7AC143]/10 border border-[#7AC143]/40 p-3 flex flex-col gap-1.5">
                <span className="text-[11px] font-bold text-[#135604] dark:text-[#ACF771]">
                  ⚡{" "}
                  {t(
                    "Quick Fill from Saved Club (Logo + Squad)",
                    "সেভ করা ক্লাব থেকে অটো-ফিল (লোগো ও খেলোয়াড়)"
                  )}
                </span>
                <select
                  value={selectedSavedClubId}
                  onChange={(e) => {
                    const cid = e.target.value;
                    setSelectedSavedClubId(cid);
                    const club = opponentClubs.find((c) => c._id === cid);
                    if (!club) return;
                    setMOpponent(club.name);
                    setMOpponentBn(club.nameBn || "");
                    setMOpponentLogoUrl(club.logoUrl || "");
                    setMOpponentLogoFile(null);
                    setMOppSquad(
                      (club.players || []).map((p, idx) => ({
                        playerId: `opp-${Date.now()}-${idx}`,
                        playerName: p.name,
                        jerseyNumber: p.jerseyNumber || idx + 1,
                        runs: 0,
                        ballsFaced: 0,
                        fours: 0,
                        sixes: 0,
                        oversBowled: "",
                        runsConceded: 0,
                        wickets: 0,
                        catches: 0,
                      }))
                    );
                  }}
                  className="px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-semibold"
                >
                  <option value="">
                    {t(
                      "-- Select Saved Opponent Club --",
                      "-- সেভ করা ক্লাব বেছে নিন --"
                    )}
                  </option>
                  {opponentClubs.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} ({c.players?.length || 0}{" "}
                      {t("players", "খেলোয়াড়")})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={pSport}
                onChange={(e) => setPSport(e.target.value as SportCategory)}
                className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
              >
                {SPORTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>

              <select
                value={pAgeTrack}
                onChange={(e) => setPAgeTrack(e.target.value as AgeTrack)}
                className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
              >
                {AGE_TRACKS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                {t(
                  `Quick ${pSport} Positions (click to fill):`,
                  `${pSport} পজিশন (ক্লিক করে বেছে নিন):`
                )}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(ROLE_PRESETS[pSport] || []).map((preset) => {
                  const active =
                    pRole.trim().toLowerCase() === preset.en.toLowerCase();
                  return (
                    <button
                      key={preset.en}
                      type="button"
                      onClick={() => {
                        setPRole(preset.en);
                        setPRoleBn(preset.bn);
                      }}
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                        active
                          ? "bg-[#135604] text-white border-[#7AC143]"
                          : "bg-[var(--bg-surface-low)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[#7AC143]"
                      }`}
                    >
                      {t(preset.en, preset.bn)}
                    </button>
                  );
                })}
              </div>
            </div>

            <input
              type="text"
              required
              placeholder={t(
                "Role (EN) e.g. All-Rounder / Striker",
                "ভূমিকা (EN) যেমন: All-Rounder"
              )}
              value={pRole}
              onChange={(e) => setPRole(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
            />

            {opponentClubs.length > 0 && (
              <div className="rounded-xl bg-[#7AC143]/10 border border-[#7AC143]/40 p-3 flex flex-col gap-1.5">
                <span className="text-[11px] font-bold text-[#135604] dark:text-[#ACF771]">
                  ⚡{" "}
                  {t(
                    "Quick Fill from Saved Club (Logo + Squad)",
                    "সেভ করা ক্লাব থেকে অটো-ফিল (লোগো ও খেলোয়াড়)"
                  )}
                </span>
                <select
                  value={selectedSavedClubId}
                  onChange={(e) => {
                    const cid = e.target.value;
                    setSelectedSavedClubId(cid);
                    const club = opponentClubs.find((c) => c._id === cid);
                    if (!club) return;
                    setMOpponent(club.name);
                    setMOpponentBn(club.nameBn || "");
                    setMOpponentLogoUrl(club.logoUrl || "");
                    setMOpponentLogoFile(null);
                    setMOppSquad(
                      (club.players || []).map((p, idx) => ({
                        playerId: `opp-${Date.now()}-${idx}`,
                        playerName: p.name,
                        jerseyNumber: p.jerseyNumber || idx + 1,
                        runs: 0,
                        ballsFaced: 0,
                        fours: 0,
                        sixes: 0,
                        oversBowled: "",
                        runsConceded: 0,
                        wickets: 0,
                        catches: 0,
                      }))
                    );
                  }}
                  className="px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-semibold"
                >
                  <option value="">
                    {t(
                      "-- Select Saved Opponent Club --",
                      "-- সেভ করা ক্লাব বেছে নিন --"
                    )}
                  </option>
                  {opponentClubs.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} ({c.players?.length || 0}{" "}
                      {t("players", "খেলোয়াড়")})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1 text-[11px] font-semibold text-[var(--text-muted)]">
                {t("Matches Played", "ম্যাচ সংখ্যা")}
                <input
                  type="number"
                  min={0}
                  placeholder={t("e.g. 25", "যেমন: ২৫")}
                  value={pMatches}
                  onChange={(e) => setPMatches(e.target.value)}
                  className="w-full min-w-0 px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)]"
                />
              </label>
              <label className="flex flex-col gap-1 text-[11px] font-semibold text-[var(--text-muted)]">
                {t("Joined / Debut Year", "যোগদানের সাল")}
                <input
                  type="number"
                  min={1993}
                  max={new Date().getFullYear()}
                  placeholder={t("e.g. 2018", "যেমন: ২০১৮")}
                  value={pJoinedYear}
                  onChange={(e) => setPJoinedYear(e.target.value)}
                  className="w-full min-w-0 px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)]"
                />
              </label>
            </div>

            <div className="rounded-2xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] p-3.5 flex flex-col gap-2.5">
              <div>
                <p className="text-xs font-bold text-[var(--text-primary)]">
                  📊 {t("Past Career Stats (Before Website)", "পূর্বের ক্যারিয়ার পরিসংখ্যান (ওয়েবসাইটের আগে)")}
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  {t(
                    "Enter existing stats by hand now. Future matches scored on the site will automatically add on top of these numbers.",
                    "আগের পরিসংখ্যান হাতে লিখে দিন। ভবিষ্যতের সব ম্যাচের স্কোর অটোমেটিক এর সাথে যোগ হবে।"
                  )}
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <label className="flex flex-col gap-1 text-[11px] font-semibold text-[var(--text-muted)]">
                  {t("Past Runs", "আগের রান")}
                  <input
                    type="number"
                    min={0}
                    value={pBaseRuns}
                    onChange={(e) => setPBaseRuns(e.target.value)}
                    className="w-full min-w-0 px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)]"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[11px] font-semibold text-[var(--text-muted)]">
                  {t("Past Wickets", "আগের উইকেট")}
                  <input
                    type="number"
                    min={0}
                    value={pBaseWickets}
                    onChange={(e) => setPBaseWickets(e.target.value)}
                    className="w-full min-w-0 px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)]"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[11px] font-semibold text-[var(--text-muted)]">
                  {t("Past Catches", "আগের ক্যাচ")}
                  <input
                    type="number"
                    min={0}
                    value={pBaseCatches}
                    onChange={(e) => setPBaseCatches(e.target.value)}
                    className="w-full min-w-0 px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)]"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[11px] font-semibold text-[var(--text-muted)]">
                  {t("Past Run-Outs", "আগের রান-আউট")}
                  <input
                    type="number"
                    min={0}
                    value={pBaseRunOuts}
                    onChange={(e) => setPBaseRunOuts(e.target.value)}
                    className="w-full min-w-0 px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)]"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[11px] font-semibold text-[var(--text-muted)]">
                  {t("Past MOTM 🏆", "আগের ম্যাচ সেরা")}
                  <input
                    type="number"
                    min={0}
                    value={pBaseMotm}
                    onChange={(e) => setPBaseMotm(e.target.value)}
                    className="w-full min-w-0 px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)]"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[11px] font-semibold text-[var(--text-muted)]">
                  {t("Past Goals (FB)", "আগের গোল")}
                  <input
                    type="number"
                    min={0}
                    value={pBaseGoals}
                    onChange={(e) => setPBaseGoals(e.target.value)}
                    className="w-full min-w-0 px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)]"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[11px] font-semibold text-[var(--text-muted)]">
                  {t("Past Assists (FB)", "আগের অ্যাসিস্ট")}
                  <input
                    type="number"
                    min={0}
                    value={pBaseAssists}
                    onChange={(e) => setPBaseAssists(e.target.value)}
                    className="w-full min-w-0 px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)]"
                  />
                </label>
              </div>
            </div>

            <input
              type="text"
              placeholder={t(
                "Highlights e.g. 1,200 Runs • 45 Wickets",
                "সাফল্য যেমন: ১,২০০ রান • ৪৫ উইকেট"
              )}
              value={pHighlights}
              onChange={(e) => setPHighlights(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
            />

            <textarea
              rows={2}
              placeholder={t(
                "Short player bio e.g. Plays for Pragati XI since 2021",
                "খেলোয়াড়ের সংক্ষিপ্ত পরিচয় যেমন: ২০২১ সাল থেকে প্রগতি একাদশে খেলছেন"
              )}
              value={pBio}
              onChange={(e) => setPBio(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
            />

            {opponentClubs.length > 0 && (
              <div className="rounded-xl bg-[#7AC143]/10 border border-[#7AC143]/40 p-3 flex flex-col gap-1.5">
                <span className="text-[11px] font-bold text-[#135604] dark:text-[#ACF771]">
                  ⚡{" "}
                  {t(
                    "Quick Fill from Saved Club (Logo + Squad)",
                    "সেভ করা ক্লাব থেকে অটো-ফিল (লোগো ও খেলোয়াড়)"
                  )}
                </span>
                <select
                  value={selectedSavedClubId}
                  onChange={(e) => {
                    const cid = e.target.value;
                    setSelectedSavedClubId(cid);
                    const club = opponentClubs.find((c) => c._id === cid);
                    if (!club) return;
                    setMOpponent(club.name);
                    setMOpponentBn(club.nameBn || "");
                    setMOpponentLogoUrl(club.logoUrl || "");
                    setMOpponentLogoFile(null);
                    setMOppSquad(
                      (club.players || []).map((p, idx) => ({
                        playerId: `opp-${Date.now()}-${idx}`,
                        playerName: p.name,
                        jerseyNumber: p.jerseyNumber || idx + 1,
                        runs: 0,
                        ballsFaced: 0,
                        fours: 0,
                        sixes: 0,
                        oversBowled: "",
                        runsConceded: 0,
                        wickets: 0,
                        catches: 0,
                      }))
                    );
                  }}
                  className="px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-semibold"
                >
                  <option value="">
                    {t(
                      "-- Select Saved Opponent Club --",
                      "-- সেভ করা ক্লাব বেছে নিন --"
                    )}
                  </option>
                  {opponentClubs.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} ({c.players?.length || 0}{" "}
                      {t("players", "খেলোয়াড়")})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="url"
                placeholder={t(
                  "Facebook Profile URL (optional)",
                  "ফেসবুক প্রোফাইল লিংক (ঐচ্ছিক)"
                )}
                value={pFacebookUrl}
                onChange={(e) => setPFacebookUrl(e.target.value)}
                className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
              />
              <input
                type="text"
                placeholder={t(
                  "WhatsApp Number or Link (optional)",
                  "হোয়াটসঅ্যাপ নম্বর বা লিংক (ঐচ্ছিক)"
                )}
                value={pWhatsappUrl}
                onChange={(e) => setPWhatsappUrl(e.target.value)}
                className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex items-center gap-2 text-sm text-[var(--text-primary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={pIsCaptain}
                  onChange={(e) => setPIsCaptain(e.target.checked)}
                  className="rounded"
                />
                {t("Team Captain / Vice-Captain", "দলের অধিনায়ক / সহ-অধিনায়ক")}
              </label>

              <label className="inline-flex items-center gap-2 text-sm font-semibold text-amber-600 dark:text-amber-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pIsLegend}
                  onChange={(e) => setPIsLegend(e.target.checked)}
                  className="rounded"
                />
                {t("Club Legend ⭐", "ক্লাব কিংবদন্তি ⭐")}
              </label>
            </div>

            <label className="flex flex-col gap-1.5 text-xs font-semibold text-[var(--text-muted)]">
              Player Photo (optional, auto-compressed)
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  handleSelectPlayerFile(e.target.files?.[0] || null)
                }
                className="text-sm file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-[#7AC143] file:text-[#183800]"
              />
              {pCompressInfo && (
                <span className="text-[11px] font-semibold text-[#135604] dark:text-[#91D87A]">
                  {pCompressInfo}
                </span>
              )}
            </label>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={pSubmitting}
                className="flex-1 py-2.5 rounded-full text-sm font-semibold bg-[#135604] text-white hover:bg-[#2E6F1E] disabled:opacity-60 cursor-pointer"
              >
                {pSubmitting
                  ? t("Saving...", "সংরক্ষণ হচ্ছে...")
                  : editingPlayerId
                  ? t("Save Changes", "পরিবর্তন সংরক্ষণ করুন")
                  : t("Add Player to Squad", "খেলোয়াড় যোগ করুন")}
              </button>
              {editingPlayerId && (
                <button
                  type="button"
                  onClick={cancelEditPlayer}
                  className="px-4 py-2.5 rounded-full text-sm font-semibold bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-[var(--text-primary)] cursor-pointer"
                >
                  {t("Cancel", "বাতিল")}
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 self-start">
            {players.map((p) => (
              <div
                key={p._id}
                className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="relative w-12 h-12 rounded-full overflow-hidden bg-[#22272A] shrink-0">
                    <Image
                      src={p.photoUrl || "/images/gallery/image_2.png"}
                      alt={p.name}
                      fill
                      className="object-cover"
                      sizes="48px"
                    />
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-[var(--text-primary)]">
                      #{p.jerseyNumber} {p.name} {p.isLegend ? "⭐" : ""}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {p.sport} • {p.role}
                    </p>
                    <p className="text-[11px] font-semibold text-[#135604] dark:text-[#91D87A] mt-0.5">
                      {p.sport === "Football"
                        ? `${p.matchesPlayed}M • ${p.matchStats?.goals ?? p.baseStats?.goals ?? 0}G • ${p.matchStats?.assists ?? p.baseStats?.assists ?? 0}A`
                        : `${p.matchesPlayed}M • ${p.matchStats?.runs ?? p.baseStats?.runs ?? 0}R • ${p.matchStats?.wickets ?? p.baseStats?.wickets ?? 0}W • ${p.matchStats?.catches ?? p.baseStats?.catches ?? 0}C${(p.matchStats?.runOuts ?? p.baseStats?.runOuts ?? 0) > 0 ? ` • ${p.matchStats?.runOuts ?? p.baseStats?.runOuts ?? 0}RO` : ""}`}
                    </p>
                  </div>
                </div>
                {p._id && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEditPlayer(p)}
                      aria-label="Edit player"
                      title={t("Edit player", "খেলোয়াড় এডিট")}
                      className="p-2 rounded-lg text-[#135604] dark:text-[#91D87A] hover:bg-[var(--bg-surface-low)] cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePlayer(p._id!)}
                      aria-label="Delete player"
                      className="p-2 rounded-lg text-[#BA1A1A] hover:bg-[#FFDAD6] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
          </div>
        </div>
      )}

      {/* TAB 4: MEMBERS & COMMITTEE */}
      {tab === "members" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleMemberSubmit}
            className="lg:col-span-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 sm:p-6 flex flex-col gap-3.5 sm:gap-4 self-start"
          >
            <h2 className="font-[family-name:var(--font-radio-canada)] font-bold text-xl text-[var(--text-primary)] flex items-center gap-2">
              <Crown className="w-5 h-5 text-[#7AC143]" />
              {t("Add President / Committee / Member", "সভাপতি / কমিটি / সদস্য যোগ করুন")}
            </h2>

            <input
              type="text"
              required
              placeholder={t(
                "Full Name (EN) e.g. Md. Nurul Alam",
                "পূর্ণ নাম (EN) যেমন: Md. Nurul Alam"
              )}
              value={memName}
              onChange={(e) => setMemName(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
            />
            <input
              type="text"
              placeholder={t(
                "Full Name (Bangla) যেমন: মোঃ নুরুল আলম",
                "পূর্ণ নাম (বাংলা) যেমন: মোঃ নুরুল আলম"
              )}
              value={memNameBn}
              onChange={(e) => setMemNameBn(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
            />

            {opponentClubs.length > 0 && (
              <div className="rounded-xl bg-[#7AC143]/10 border border-[#7AC143]/40 p-3 flex flex-col gap-1.5">
                <span className="text-[11px] font-bold text-[#135604] dark:text-[#ACF771]">
                  ⚡{" "}
                  {t(
                    "Quick Fill from Saved Club (Logo + Squad)",
                    "সেভ করা ক্লাব থেকে অটো-ফিল (লোগো ও খেলোয়াড়)"
                  )}
                </span>
                <select
                  value={selectedSavedClubId}
                  onChange={(e) => {
                    const cid = e.target.value;
                    setSelectedSavedClubId(cid);
                    const club = opponentClubs.find((c) => c._id === cid);
                    if (!club) return;
                    setMOpponent(club.name);
                    setMOpponentBn(club.nameBn || "");
                    setMOpponentLogoUrl(club.logoUrl || "");
                    setMOpponentLogoFile(null);
                    setMOppSquad(
                      (club.players || []).map((p, idx) => ({
                        playerId: `opp-${Date.now()}-${idx}`,
                        playerName: p.name,
                        jerseyNumber: p.jerseyNumber || idx + 1,
                        runs: 0,
                        ballsFaced: 0,
                        fours: 0,
                        sixes: 0,
                        oversBowled: "",
                        runsConceded: 0,
                        wickets: 0,
                        catches: 0,
                      }))
                    );
                  }}
                  className="px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-semibold"
                >
                  <option value="">
                    {t(
                      "-- Select Saved Opponent Club --",
                      "-- সেভ করা ক্লাব বেছে নিন --"
                    )}
                  </option>
                  {opponentClubs.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} ({c.players?.length || 0}{" "}
                      {t("players", "খেলোয়াড়")})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={memTier}
                onChange={(e) => setMemTier(e.target.value as MemberTier)}
                className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
              >
                <option value="president">President (সভাপতি)</option>
                <option value="advisory">
                  Respected Advisory Council (উপদেষ্টা পরিষদ)
                </option>
                <option value="committee">
                  Executive Committee (কার্যনির্বাহী কমিটি)
                </option>
                <option value="member">Club Member (সদস্য)</option>
              </select>

              <select
                value={memType}
                onChange={(e) =>
                  setMemType(
                    e.target.value as
                      | "Lifetime Member (আজীবন সদস্য)"
                      | "General Member (সাধারণ সদস্য)"
                  )
                }
                className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
              >
                <option value="Lifetime Member (আজীবন সদস্য)">
                  আজীবন সদস্য
                </option>
                <option value="General Member (সাধারণ সদস্য)">
                  সাধারণ সদস্য
                </option>
              </select>
            </div>

            <input
              type="text"
              placeholder={t(
                "Designation (EN) e.g. General Secretary",
                "পদবি (EN) যেমন: General Secretary"
              )}
              value={memDesignation}
              onChange={(e) => setMemDesignation(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
            />
            <input
              type="text"
              placeholder={t(
                "Designation (Bangla) যেমন: সাধারণ সম্পাদক",
                "পদবি (বাংলা) যেমন: সাধারণ সম্পাদক"
              )}
              value={memDesignationBn}
              onChange={(e) => setMemDesignationBn(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
            />

            <textarea
              rows={2}
              value={memBio}
              onChange={(e) => setMemBio(e.target.value)}
              placeholder={t(
                "Short Bio (optional) — e.g. Serving Pragati Jubo Gosthi since 2015...",
                "সংক্ষিপ্ত পরিচিতি (ঐচ্ছিক)..."
              )}
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
            />
            <input
              type="url"
              value={memFacebookUrl}
              onChange={(e) => setMemFacebookUrl(e.target.value)}
              placeholder={t(
                "Facebook Profile URL (optional)",
                "ফেসবুক প্রোফাইল লিংক (ঐচ্ছিক)"
              )}
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
            />
            <input
              type="text"
              value={memWhatsappUrl}
              onChange={(e) => setMemWhatsappUrl(e.target.value)}
              placeholder={t(
                "WhatsApp Number or Link (optional)",
                "হোয়াটসঅ্যাপ নম্বর বা লিংক (ঐচ্ছিক)"
              )}
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
            />

            <label className="flex flex-col gap-1.5 text-xs font-semibold text-[var(--text-muted)]">
              Photo (optional, auto-compressed)
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  handleSelectMemberFile(e.target.files?.[0] || null)
                }
                className="text-sm file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-[#7AC143] file:text-[#183800]"
              />
              {memCompressInfo && (
                <span className="text-[11px] text-[#135604] dark:text-[#91D87A]">
                  {memCompressInfo}
                </span>
              )}
            </label>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={memSubmitting}
                className="flex-1 py-2.5 rounded-full text-sm font-semibold bg-[#135604] text-white hover:bg-[#2E6F1E] disabled:opacity-60 cursor-pointer"
              >
                {memSubmitting
                  ? t("Saving...", "সংরক্ষণ হচ্ছে...")
                  : editingMemberId
                  ? t("Save Changes", "পরিবর্তন সংরক্ষণ করুন")
                  : t("Add to Club Directory", "ক্লাব ডিরেক্টরিতে যোগ করুন")}
              </button>
              {editingMemberId && (
                <button
                  type="button"
                  onClick={cancelEditMember}
                  className="px-4 py-2.5 rounded-full text-sm font-semibold bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-[var(--text-primary)] cursor-pointer"
                >
                  {t("Cancel", "বাতিল")}
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 flex flex-col gap-4">
            {members.map((m) => (
              <div
                key={m._id}
                className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-[#22272A] shrink-0">
                      <Image
                        src={m.photoUrl || "/images/gallery/image_5.png"}
                        alt={m.fullName}
                        fill
                        className="object-cover object-top"
                        sizes="56px"
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                            m.status === "pending"
                              ? "bg-[#FFDAD6] text-[#93000A]"
                              : "bg-[#ACF771] text-[#183800]"
                          }`}
                        >
                          {m.status}
                        </span>
                        <span className="text-xs font-semibold text-[#387200] dark:text-[#91DA59]">
                          {m.tier.toUpperCase()} • {m.serialNo}
                        </span>
                      </div>
                      <h3 className="font-bold text-base text-[var(--text-primary)]">
                        {m.fullName}
                      </h3>
                      <p className="text-xs text-[var(--text-muted)]">
                        {m.designation} • {m.membershipType}
                      </p>
                    </div>
                  </div>

                  {m._id && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditMember(m)}
                        aria-label="Edit member"
                        title={t("Edit member", "সদস্য এডিট")}
                        className="p-2 rounded-lg text-[#135604] dark:text-[#91D87A] hover:bg-[var(--bg-surface-low)] cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMember(m._id!)}
                        aria-label="Delete member"
                        className="p-2 rounded-lg text-[#BA1A1A] hover:bg-[#FFDAD6] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Full Application Details visible ONLY in Admin */}
                {(m.mobileNumber || m.nidNumber || m.fatherOrHusbandName) && (
                  <div className="rounded-xl bg-[var(--bg-surface-low)] p-3 text-xs text-[var(--text-muted)] grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {m.fatherOrHusbandName && (
                      <p>
                        <strong>Father/Husband:</strong>{" "}
                        {m.fatherOrHusbandName}
                      </p>
                    )}
                    {m.motherName && (
                      <p>
                        <strong>Mother:</strong> {m.motherName}
                      </p>
                    )}
                    {m.dateOfBirth && (
                      <p>
                        <strong>DOB:</strong> {m.dateOfBirth}
                      </p>
                    )}
                    {m.nidNumber && (
                      <p>
                        <strong>NID:</strong> {m.nidNumber}
                      </p>
                    )}
                    {m.mobileNumber && (
                      <p>
                        <strong>Mobile:</strong> {m.mobileNumber}
                      </p>
                    )}
                    {m.feeAmount && (
                      <p>
                        <strong>Fee:</strong> {m.feeAmount}/-
                      </p>
                    )}
                    {m.presentAddress && (
                      <p className="sm:col-span-2">
                        <strong>Present:</strong> {m.presentAddress}
                      </p>
                    )}
                    {m.permanentAddress && (
                      <p className="sm:col-span-2">
                        <strong>Permanent:</strong> {m.permanentAddress}
                      </p>
                    )}
                  </div>
                )}

                {m._id && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {m.status === "pending" && (
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateMember(m._id!, { status: "approved" })
                        }
                        className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#135604] text-white"
                      >
                        Approve Member
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateMember(m._id!, {
                          status: "approved",
                          tier: "president",
                          designation: "President (সভাপতি)",
                        })
                      }
                      className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[var(--bg-surface-low)] border border-[var(--border-subtle)]"
                    >
                      Set President
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateMember(m._id!, {
                          status: "approved",
                          tier: "advisory",
                          designation: "Advisory Council",
                        })
                      }
                      className="px-3 py-1.5 rounded-full text-xs font-semibold bg-amber-400/20 text-amber-700 dark:text-amber-300 border border-amber-400/50"
                    >
                      Set Advisory
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateMember(m._id!, {
                          status: "approved",
                          tier: "committee",
                          designation: "Committee Member",
                        })
                      }
                      className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[var(--bg-surface-low)] border border-[var(--border-subtle)]"
                    >
                      Set Committee
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: FIELDS & TRAINING IMAGES */}
      {tab === "fields" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleUploadFieldPhoto}
            className="lg:col-span-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 sm:p-6 flex flex-col gap-3.5 sm:gap-4 self-start"
          >
            <h2 className="font-[family-name:var(--font-radio-canada)] font-bold text-xl text-[var(--text-primary)] flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#7AC143]" />
              {t("Upload Field / Training Image", "মাঠ ও অনুশীলনের ছবি আপলোড করুন")}
            </h2>

            <select
              value={selectedFieldId || fields[0]?._id || ""}
              onChange={(e) => setSelectedFieldId(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
            >
              {fields.map((f) => (
                <option key={f._id} value={f._id}>
                  {f.name}
                </option>
              ))}
            </select>

            <input
              type="text"
              placeholder={t(
                "Caption e.g. Friday Morning Cricket Net Practice",
                "ছবির বর্ণনা যেমন: শুক্রবার সকালের ক্রিকেট অনুশীলন"
              )}
              value={fieldPhotoCaption}
              onChange={(e) => setFieldPhotoCaption(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
            />

            <label className="flex flex-col gap-1.5 text-xs font-semibold text-[var(--text-muted)]">
              {t(
                "Choose up to 5 Field / Training Photos (auto-compressed)",
                "সর্বোচ্চ ৫টি মাঠ/অনুশীলনের ছবি নির্বাচন করুন (অটো-কমপ্রেসড)"
              )}
              <input
                type="file"
                accept="image/*"
                multiple
                required
                onChange={(e) => handleSelectFieldPhotos(e.target.files)}
                className="text-sm file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-[#7AC143] file:text-[#183800]"
              />
              {fieldCompressInfo && (
                <span className="text-[11px] text-[#135604] dark:text-[#91D87A]">
                  {fieldCompressInfo}
                </span>
              )}
            </label>

            <button
              type="submit"
              disabled={fieldUploading}
              className="py-2.5 rounded-full text-sm font-semibold bg-[#135604] text-white hover:bg-[#2E6F1E] disabled:opacity-60"
            >
              {fieldUploading
                ? t("Uploading...", "আপলোড হচ্ছে...")
                : t(
                    `Upload Field Photos (${fieldPhotoFiles.length || 1})`,
                    `মাঠের ছবি আপলোড করুন (${fieldPhotoFiles.length || 1})`
                  )}
            </button>
          </form>

          <div className="lg:col-span-7 flex flex-col gap-5">
            {fields.map((f) => (
              <div
                key={f._id}
                className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 flex flex-col gap-3"
              >
                <div>
                  <span className="text-xs font-semibold text-[#387200] dark:text-[#91DA59]">
                    {f.tag}
                  </span>
                  <h3 className="font-bold text-lg text-[var(--text-primary)]">
                    {f.name}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    {f.location}
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {(f.photos || []).map((p, idx) => (
                    <div
                      key={`${p.url}-${idx}`}
                      className="relative aspect-[4/3] rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[#22272A]"
                    >
                      <Image
                        src={p.url}
                        alt={p.caption || f.name}
                        fill
                        className="object-cover"
                        sizes="200px"
                      />
                      {f._id && (
                        <button
                          type="button"
                          onClick={() => handleRemoveFieldPhoto(f._id!, p.url)}
                          aria-label="Remove field photo"
                          className="absolute top-1.5 right-1.5 p-1.5 rounded-full bg-black/70 text-white hover:bg-[#BA1A1A]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: FACEBOOK POSTS & REELS */}
      {tab === "facebook" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setStatusMsg(null);
              setFbSaving(true);
              try {
                const res = await fetch(
                  editingFbId
                    ? `/api/facebook-posts/${editingFbId}`
                    : "/api/facebook-posts",
                  {
                    method: editingFbId ? "PATCH" : "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      url: fbUrl,
                      title: fbTitle,
                      titleBn: fbTitleBn,
                      type: fbType,
                      dateLabel: fbDateLabel,
                    }),
                  }
                );
                const data = await res.json();
                if (!res.ok) {
                  setStatusMsg({
                    type: "err",
                    text: data.error || t("Failed to save Facebook post.", "ফেসবুক পোস্ট সংরক্ষণ করা যায়নি।"),
                  });
                  return;
                }
                if (editingFbId) {
                  setFacebookPosts((prev) =>
                    prev.map((p) => (p._id === editingFbId ? data.post : p))
                  );
                  setEditingFbId(null);
                  setStatusMsg({
                    type: "ok",
                    text: t("Facebook post updated!", "ফেসবুক পোস্ট আপডেট হয়েছে!"),
                  });
                } else {
                  setFacebookPosts((prev) => [data.post, ...prev]);
                  setStatusMsg({
                    type: "ok",
                    text: t("Facebook post added to website!", "ফেসবুক পোস্ট ওয়েবসাইটে যোগ হয়েছে!"),
                  });
                }
                setFbUrl("");
                setFbTitle("");
                setFbTitleBn("");
                setFbDateLabel("");
              } catch {
                setStatusMsg({
                  type: "err",
                  text: t("Network error while saving.", "সংরক্ষণে নেটওয়ার্ক সমস্যা হয়েছে।"),
                });
              } finally {
                setFbSaving(false);
              }
            }}
            className="lg:col-span-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 sm:p-6 flex flex-col gap-3.5 sm:gap-4 self-start"
          >
            <h2 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase text-2xl text-[var(--text-primary)]">
              {t("Pin Facebook Post / Reel", "ফেসবুক পোস্ট / রিল যোগ করুন")}
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              {t(
                "Paste any public Facebook post, photo, video, reel, or event link to feature it on the home page alongside the live Facebook feed.",
                "যেকোনো পাবলিক ফেসবুক পোস্ট, ছবি, ভিডিও, রিল বা ইভেন্টের লিংক এখানে দিন — এটি হোমপেজের লাইভ ফিডের সাথে দেখাবে।"
              )}
            </p>

            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">
                {t("Facebook URL *", "ফেসবুক লিংক *")}
              </label>
              <input
                type="url"
                required
                value={fbUrl}
                onChange={(e) => setFbUrl(e.target.value)}
                placeholder="https://www.facebook.com/..."
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-subtle)] text-sm"
              />
            </div>

            {opponentClubs.length > 0 && (
              <div className="rounded-xl bg-[#7AC143]/10 border border-[#7AC143]/40 p-3 flex flex-col gap-1.5">
                <span className="text-[11px] font-bold text-[#135604] dark:text-[#ACF771]">
                  ⚡{" "}
                  {t(
                    "Quick Fill from Saved Club (Logo + Squad)",
                    "সেভ করা ক্লাব থেকে অটো-ফিল (লোগো ও খেলোয়াড়)"
                  )}
                </span>
                <select
                  value={selectedSavedClubId}
                  onChange={(e) => {
                    const cid = e.target.value;
                    setSelectedSavedClubId(cid);
                    const club = opponentClubs.find((c) => c._id === cid);
                    if (!club) return;
                    setMOpponent(club.name);
                    setMOpponentBn(club.nameBn || "");
                    setMOpponentLogoUrl(club.logoUrl || "");
                    setMOpponentLogoFile(null);
                    setMOppSquad(
                      (club.players || []).map((p, idx) => ({
                        playerId: `opp-${Date.now()}-${idx}`,
                        playerName: p.name,
                        jerseyNumber: p.jerseyNumber || idx + 1,
                        runs: 0,
                        ballsFaced: 0,
                        fours: 0,
                        sixes: 0,
                        oversBowled: "",
                        runsConceded: 0,
                        wickets: 0,
                        catches: 0,
                      }))
                    );
                  }}
                  className="px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-semibold"
                >
                  <option value="">
                    {t(
                      "-- Select Saved Opponent Club --",
                      "-- সেভ করা ক্লাব বেছে নিন --"
                    )}
                  </option>
                  {opponentClubs.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} ({c.players?.length || 0}{" "}
                      {t("players", "খেলোয়াড়")})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t("Type", "ধরন")}
                </label>
                <select
                  value={fbType}
                  onChange={(e) => setFbType(e.target.value as FacebookPostType)}
                  className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-subtle)] text-sm"
                >
                  <option value="post">{t("Post", "পোস্ট")}</option>
                  <option value="video">{t("Video", "ভিডিও")}</option>
                  <option value="reel">{t("Reel", "রিল")}</option>
                  <option value="photo">{t("Photo", "ছবি")}</option>
                  <option value="event">{t("Event", "ইভেন্ট")}</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t("Date (optional)", "তারিখ (ঐচ্ছিক)")}
                </label>
                <input
                  type="text"
                  value={fbDateLabel}
                  onChange={(e) => setFbDateLabel(e.target.value)}
                  placeholder="Dec 19, 2026"
                  className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-subtle)] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">
                {t("Title (English) *", "শিরোনাম (ইংরেজি) *")}
              </label>
              <input
                type="text"
                required
                value={fbTitle}
                onChange={(e) => setFbTitle(e.target.value)}
                placeholder="e.g. Friday Friendly Match Highlights"
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-subtle)] text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">
                {t("Title (Bangla)", "শিরোনাম (বাংলা)")}
              </label>
              <input
                type="text"
                value={fbTitleBn}
                onChange={(e) => setFbTitleBn(e.target.value)}
                placeholder="যেমন: শুক্রবার প্রীতি ম্যাচের হাইলাইটস"
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-subtle)] text-sm"
              />
            </div>

            <div className="mt-2 flex items-center gap-2">
              <button
                type="submit"
                disabled={fbSaving}
                className="flex-1 py-3 rounded-xl font-bold text-sm bg-[#1877F2] text-white hover:bg-[#1464D0] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {fbSaving
                  ? t("Saving...", "সংরক্ষণ হচ্ছে...")
                  : editingFbId
                  ? t("Save Changes", "পরিবর্তন সংরক্ষণ করুন")
                  : t("Add Facebook Post", "ফেসবুক পোস্ট যোগ করুন")}
              </button>
              {editingFbId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingFbId(null);
                    setFbUrl("");
                    setFbTitle("");
                    setFbTitleBn("");
                    setFbDateLabel("");
                  }}
                  className="px-4 py-3 rounded-xl font-bold text-sm bg-[var(--bg-muted)] border border-[var(--border-subtle)] text-[var(--text-primary)] cursor-pointer"
                >
                  {t("Cancel", "বাতিল")}
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 flex flex-col gap-3">
            <h3 className="font-bold text-lg text-[var(--text-primary)]">
              {t(
                `Featured Facebook Posts (${facebookPosts.length})`,
                `নির্বাচিত ফেসবুক পোস্ট (${facebookPosts.length})`
              )}
            </h3>
            {facebookPosts.length === 0 ? (
              <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 text-sm text-[var(--text-muted)]">
                {t(
                  "No featured Facebook posts yet. The Live Facebook Page feed still appears automatically on the Home page!",
                  "এখনো কোনো নির্দিষ্ট ফেসবুক পোস্ট যোগ করা হয়নি। তবে হোমপেজে লাইভ ফেসবুক পেজ ফিড স্বয়ংক্রিয়ভাবে দেখানো হচ্ছে!"
                )}
              </div>
            ) : (
              facebookPosts.map((post) => (
                <div
                  key={post._id || post.url}
                  className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                      <span className="px-2 py-0.5 rounded-full bg-[#1877F2]/15 text-[#1877F2] font-semibold uppercase">
                        {post.type}
                      </span>
                      {post.dateLabel && <span>{post.dateLabel}</span>}
                    </div>
                    <p className="font-bold text-sm text-[var(--text-primary)] truncate mt-1">
                      {post.title}
                    </p>
                    <a
                      href={post.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-[#1877F2] hover:underline truncate block"
                    >
                      {post.url}
                    </a>
                  </div>
                  {post._id && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingFbId(post._id || null);
                          setFbUrl(post.url || "");
                          setFbTitle(post.title || "");
                          setFbTitleBn(post.titleBn || "");
                          setFbType(post.type || "post");
                          setFbDateLabel(post.dateLabel || "");
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className="p-2 rounded-xl text-[#135604] dark:text-[#91D87A] hover:bg-[var(--bg-surface-low)] transition-colors cursor-pointer"
                        aria-label="Edit Facebook post"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await fetch(`/api/facebook-posts/${post._id}`, {
                            method: "DELETE",
                          });
                          if (res.ok) {
                            setFacebookPosts((prev) =>
                              prev.filter((p) => p._id !== post._id)
                            );
                            setStatusMsg({
                              type: "ok",
                              text: t("Facebook post removed.", "ফেসবুক পোস্ট মুছে ফেলা হয়েছে।"),
                            });
                          }
                        }}
                        className="p-2 rounded-xl text-[#BA1A1A] hover:bg-[#BA1A1A]/10 transition-colors cursor-pointer"
                        aria-label="Delete Facebook post"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
