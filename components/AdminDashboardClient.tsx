"use client";

import { useState } from "react";
import Image from "next/image";
import {
  CalendarPlus,
  CheckCircle2,
  ImagePlus,
  Lock,
  LogOut,
  Trash2,
  Trophy,
  UserPlus,
} from "lucide-react";
import { compressImageFile, formatBytes } from "@/lib/compressImage";
import type {
  AgeTrack,
  GalleryImage,
  Match,
  Player,
  SportCategory,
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

interface AdminDashboardClientProps {
  initialAuthenticated: boolean;
  initialPlayers: Player[];
  initialMatches: Match[];
  initialGallery: GalleryImage[];
}

export default function AdminDashboardClient({
  initialAuthenticated,
  initialPlayers,
  initialMatches,
  initialGallery,
}: AdminDashboardClientProps) {
  const [authed, setAuthed] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState<"gallery" | "matches" | "players">("gallery");
  const [statusMsg, setStatusMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const [players, setPlayers] = useState<Player[]>(initialPlayers);
  const [matches, setMatches] = useState<Match[]>(initialMatches);
  const [gallery, setGallery] = useState<GalleryImage[]>(initialGallery);

  // Gallery upload state
  const [gTitle, setGTitle] = useState("");
  const [gEvent, setGEvent] = useState("");
  const [gYear, setGYear] = useState(String(new Date().getFullYear()));
  const [gSport, setGSport] = useState<SportCategory>("Cricket");
  const [gCaption, setGCaption] = useState("");
  const [gFile, setGFile] = useState<File | null>(null);
  const [gCompressInfo, setGCompressInfo] = useState<string>("");
  const [gSubmitting, setGSubmitting] = useState(false);

  // Match form state
  const [mTitle, setMTitle] = useState("");
  const [mSport, setMSport] = useState<SportCategory>("Cricket");
  const [mOpponent, setMOpponent] = useState("");
  const [mVenue, setMVenue] = useState("Pragati Central Turf Ground");
  const [mDate, setMDate] = useState("");
  const [mDeadline, setMDeadline] = useState("");
  const [mNotes, setMNotes] = useState("");
  const [mSubmitting, setMSubmitting] = useState(false);

  // Complete match inline state
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [scoreSummary, setScoreSummary] = useState("");
  const [resultBadge, setResultBadge] = useState("");

  // Player form state
  const [pName, setPName] = useState("");
  const [pJersey, setPJersey] = useState("");
  const [pSport, setPSport] = useState<SportCategory>("Cricket");
  const [pRole, setPRole] = useState("");
  const [pAgeTrack, setPAgeTrack] = useState<AgeTrack>("Adults (20–49)");
  const [pIsCaptain, setPIsCaptain] = useState(false);
  const [pMatches, setPMatches] = useState("0");
  const [pHighlights, setPHighlights] = useState("");
  const [pBio, setPBio] = useState("");
  const [pFile, setPFile] = useState<File | null>(null);
  const [pCompressInfo, setPCompressInfo] = useState<string>("");
  const [pSubmitting, setPSubmitting] = useState(false);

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
      const [pRes, mRes, gRes] = await Promise.all([
        fetch("/api/players"),
        fetch("/api/matches"),
        fetch("/api/gallery"),
      ]);
      if (pRes.ok) setPlayers((await pRes.json()).players || []);
      if (mRes.ok) setMatches((await mRes.json()).matches || []);
      if (gRes.ok) setGallery((await gRes.json()).images || []);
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

  const handleSelectGalleryFile = async (file: File | null) => {
    if (!file) {
      setGFile(null);
      setGCompressInfo("");
      return;
    }
    const res = await compressImageFile(file, {
      maxDimension: 1280,
      quality: 0.78,
    });
    setGFile(res.file);
    setGCompressInfo(
      `Compressed: ${formatBytes(res.originalBytes)} → ${formatBytes(res.compressedBytes)}`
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

  const handleGallerySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gFile) {
      notify("err", "Please select an image file to upload.");
      return;
    }
    setGSubmitting(true);
    try {
      const uploaded = await uploadFile(gFile, "gallery");
      const res = await fetch("/api/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: gTitle,
          event: gEvent || "Club Archive",
          year: Number(gYear) || new Date().getFullYear(),
          sport: gSport,
          caption: gCaption,
          imageUrl: uploaded.url,
          publicId: uploaded.publicId,
        }),
      });
      if (!res.ok) throw new Error("Failed to save gallery entry.");
      const data = await res.json();
      setGallery((prev) => [data.image, ...prev]);
      setGTitle("");
      setGEvent("");
      setGCaption("");
      setGFile(null);
      setGCompressInfo("");
      notify("ok", "Photo compressed, uploaded to Cloudinary & saved!");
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

  const handleMatchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMSubmitting(true);
    try {
      const res = await fetch("/api/matches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: mTitle,
          sport: mSport,
          opponent: mOpponent,
          venue: mVenue,
          matchDate: mDate,
          deadlineDate: mDeadline,
          notes: mNotes,
          status: "upcoming",
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to post match.");
      }
      const data = await res.json();
      setMatches((prev) => [...prev, data.match]);
      setMTitle("");
      setMOpponent("");
      setMDate("");
      setMDeadline("");
      setMNotes("");
      notify("ok", "Upcoming match & deadline posted!");
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Failed to post match.");
    } finally {
      setMSubmitting(false);
    }
  };

  const handleCompleteMatch = async (id: string) => {
    const res = await fetch(`/api/matches/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: "completed",
        scoreSummary,
        resultBadge,
      }),
    });
    if (res.ok) {
      setMatches((prev) =>
        prev.map((m) =>
          m._id === id
            ? { ...m, status: "completed", scoreSummary, resultBadge }
            : m
        )
      );
      setCompletingId(null);
      setScoreSummary("");
      setResultBadge("");
      notify("ok", "Match marked as completed with score!");
    } else {
      notify("err", "Failed to update match.");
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

  const handlePlayerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPSubmitting(true);
    try {
      let photoUrl = "/images/gallery/image_2.png";
      if (pFile) {
        const uploaded = await uploadFile(pFile, "players");
        photoUrl = uploaded.url;
      }

      const res = await fetch("/api/players", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: pName,
          jerseyNumber: Number(pJersey) || 0,
          sport: pSport,
          role: pRole,
          ageTrack: pAgeTrack,
          isCaptain: pIsCaptain,
          matchesPlayed: Number(pMatches) || 0,
          highlights: pHighlights,
          bio: pBio,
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
      setPJersey("");
      setPRole("");
      setPHighlights("");
      setPBio("");
      setPFile(null);
      setPCompressInfo("");
      setPIsCaptain(false);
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
                Admin Control Login
              </h1>
              <p className="text-xs text-[var(--text-muted)]">
                Pragati Jubo Gosthi • Est. 1993
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-[var(--text-muted)]">
              Admin Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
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
            className="w-full py-2.5 rounded-full text-sm font-semibold bg-[#135604] text-white hover:bg-[#2E6F1E] disabled:opacity-60 transition-colors"
          >
            {authLoading ? "Signing in..." : "Sign In to Admin Panel"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#387200] dark:text-[#91DA59]">
            Club Management
          </span>
          <h1 className="font-[family-name:var(--font-radio-canada)] font-bold text-3xl text-[var(--text-primary)]">
            Admin Control Panel
          </h1>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 self-start px-4 py-2 rounded-full text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[#BA1A1A]"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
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

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab("gallery")}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all ${
            tab === "gallery"
              ? "bg-[#135604] text-white dark:bg-[#91D87A] dark:text-[#063900]"
              : "bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)]"
          }`}
        >
          <ImagePlus className="w-4 h-4" />
          Upload Old Images ({gallery.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("matches")}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all ${
            tab === "matches"
              ? "bg-[#135604] text-white dark:bg-[#91D87A] dark:text-[#063900]"
              : "bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)]"
          }`}
        >
          <CalendarPlus className="w-4 h-4" />
          Match Schedules &amp; Deadlines ({matches.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("players")}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all ${
            tab === "players"
              ? "bg-[#135604] text-white dark:bg-[#91D87A] dark:text-[#063900]"
              : "bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)]"
          }`}
        >
          <UserPlus className="w-4 h-4" />
          Club Players ({players.length})
        </button>
      </div>

      {/* TAB 1: GALLERY UPLOAD */}
      {tab === "gallery" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleGallerySubmit}
            className="lg:col-span-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 flex flex-col gap-4 self-start"
          >
            <h2 className="font-[family-name:var(--font-radio-canada)] font-bold text-xl text-[var(--text-primary)]">
              Upload Club Photo
            </h2>

            <input
              type="text"
              required
              placeholder="Photo Title (e.g., 2019 Monsoon Cup Winners)"
              value={gTitle}
              onChange={(e) => setGTitle(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
            />

            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Event Name"
                value={gEvent}
                onChange={(e) => setGEvent(e.target.value)}
                className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
              />
              <input
                type="number"
                required
                min={1993}
                max={2030}
                placeholder="Year"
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
              rows={3}
              placeholder="Caption / story behind this memory..."
              value={gCaption}
              onChange={(e) => setGCaption(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
            />

            <label className="flex flex-col gap-1.5 text-xs font-semibold text-[var(--text-muted)]">
              Choose Image File (auto-compressed before upload)
              <input
                type="file"
                accept="image/*"
                required
                onChange={(e) =>
                  handleSelectGalleryFile(e.target.files?.[0] || null)
                }
                className="text-sm file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-[#7AC143] file:text-[#183800]"
              />
              {gCompressInfo && (
                <span className="text-[11px] font-semibold text-[#135604] dark:text-[#91D87A]">
                  {gCompressInfo}
                </span>
              )}
            </label>

            <button
              type="submit"
              disabled={gSubmitting}
              className="py-2.5 rounded-full text-sm font-semibold bg-[#135604] text-white hover:bg-[#2E6F1E] disabled:opacity-60"
            >
              {gSubmitting ? "Uploading..." : "Upload & Publish Photo"}
            </button>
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
                    <button
                      type="button"
                      onClick={() => handleDeleteGallery(item._id!)}
                      aria-label="Delete photo"
                      className="p-2 rounded-lg text-[#BA1A1A] hover:bg-[#FFDAD6]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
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
            className="lg:col-span-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 flex flex-col gap-4 self-start"
          >
            <h2 className="font-[family-name:var(--font-radio-canada)] font-bold text-xl text-[var(--text-primary)]">
              Post Upcoming Match &amp; Deadline
            </h2>

            <input
              type="text"
              required
              placeholder="Match / Tournament Title"
              value={mTitle}
              onChange={(e) => setMTitle(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
            />

            <div className="grid grid-cols-2 gap-3">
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
                placeholder="Opponent Team"
                value={mOpponent}
                onChange={(e) => setMOpponent(e.target.value)}
                className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
              />
            </div>

            <input
              type="text"
              required
              placeholder="Venue"
              value={mVenue}
              onChange={(e) => setMVenue(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
            />

            <label className="flex flex-col gap-1 text-xs font-semibold text-[var(--text-muted)]">
              Match Date &amp; Kickoff Time
              <input
                type="datetime-local"
                required
                value={mDate}
                onChange={(e) => setMDate(e.target.value)}
                className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)]"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs font-semibold text-[var(--text-muted)]">
              Registration / Squad Deadline
              <input
                type="datetime-local"
                required
                value={mDeadline}
                onChange={(e) => setMDeadline(e.target.value)}
                className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)]"
              />
            </label>

            <textarea
              rows={2}
              placeholder="Match notes or reporting instructions..."
              value={mNotes}
              onChange={(e) => setMNotes(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
            />

            <button
              type="submit"
              disabled={mSubmitting}
              className="py-2.5 rounded-full text-sm font-semibold bg-[#135604] text-white hover:bg-[#2E6F1E] disabled:opacity-60"
            >
              {mSubmitting ? "Posting..." : "Post Match Schedule"}
            </button>
          </form>

          <div className="lg:col-span-7 flex flex-col gap-4">
            {matches.map((m) => (
              <div
                key={m._id}
                className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-semibold text-[#387200] dark:text-[#91DA59]">
                      {m.sport} •{" "}
                      {m.status === "upcoming" ? "Upcoming" : "Completed"}
                    </span>
                    <h3 className="font-[family-name:var(--font-radio-canada)] font-bold text-lg text-[var(--text-primary)]">
                      {m.title} — vs. {m.opponent}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] font-[family-name:var(--font-source-code-pro)]">
                      Match: {new Date(m.matchDate).toLocaleString()} |
                      Deadline: {new Date(m.deadlineDate).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    {m.status === "upcoming" && m._id && (
                      <button
                        type="button"
                        onClick={() => setCompletingId(m._id!)}
                        title="Mark completed"
                        className="p-2 rounded-lg text-[#135604] dark:text-[#91D87A] hover:bg-[var(--bg-surface-low)]"
                      >
                        <Trophy className="w-4 h-4" />
                      </button>
                    )}
                    {m._id && (
                      <button
                        type="button"
                        onClick={() => handleDeleteMatch(m._id!)}
                        title="Delete match"
                        className="p-2 rounded-lg text-[#BA1A1A] hover:bg-[#FFDAD6]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {completingId === m._id && (
                  <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      placeholder="Score summary (e.g. Pragati 165/5 - Opp 150/8)"
                      value={scoreSummary}
                      onChange={(e) => setScoreSummary(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Badge (e.g. Won by 15 runs)"
                      value={resultBadge}
                      onChange={(e) => setResultBadge(e.target.value)}
                      className="sm:w-44 px-3 py-2 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleCompleteMatch(m._id!)}
                      className="px-4 py-2 rounded-full text-xs font-semibold bg-[#7AC143] text-[#183800]"
                    >
                      Save Score
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: PLAYERS */}
      {tab === "players" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handlePlayerSubmit}
            className="lg:col-span-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 flex flex-col gap-4 self-start"
          >
            <h2 className="font-[family-name:var(--font-radio-canada)] font-bold text-xl text-[var(--text-primary)]">
              Add Club Player
            </h2>

            <div className="grid grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="Full Name"
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                className="col-span-2 px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
              />
              <input
                type="number"
                required
                placeholder="Jersey #"
                value={pJersey}
                onChange={(e) => setPJersey(e.target.value)}
                className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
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

            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Role (e.g. Opening Batter)"
                value={pRole}
                onChange={(e) => setPRole(e.target.value)}
                className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
              />
              <input
                type="number"
                placeholder="Matches Played"
                value={pMatches}
                onChange={(e) => setPMatches(e.target.value)}
                className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
              />
            </div>

            <input
              type="text"
              placeholder="Highlights (e.g. 1,200 Runs • 45 Wickets)"
              value={pHighlights}
              onChange={(e) => setPHighlights(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
            />

            <textarea
              rows={2}
              placeholder="Short player bio..."
              value={pBio}
              onChange={(e) => setPBio(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
            />

            <label className="inline-flex items-center gap-2 text-sm text-[var(--text-primary)]">
              <input
                type="checkbox"
                checked={pIsCaptain}
                onChange={(e) => setPIsCaptain(e.target.checked)}
                className="rounded"
              />
              Mark as Team Captain / Vice-Captain
            </label>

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

            <button
              type="submit"
              disabled={pSubmitting}
              className="py-2.5 rounded-full text-sm font-semibold bg-[#135604] text-white hover:bg-[#2E6F1E] disabled:opacity-60"
            >
              {pSubmitting ? "Saving..." : "Add Player to Squad"}
            </button>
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
                      #{p.jerseyNumber} {p.name}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {p.sport} • {p.role}
                    </p>
                  </div>
                </div>
                {p._id && (
                  <button
                    type="button"
                    onClick={() => handleDeletePlayer(p._id!)}
                    aria-label="Delete player"
                    className="p-2 rounded-lg text-[#BA1A1A] hover:bg-[#FFDAD6]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
