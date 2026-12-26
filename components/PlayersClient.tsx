"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Crown,
  Search,
  X,
  ZoomIn,
} from "lucide-react";
import type { Player, SquadBanner } from "@/lib/types";
import { getPlayerSlug } from "@/lib/playerSlug";
import CaptainCapIcon from "./CaptainCapIcon";
import { useLanguage } from "./LanguageProvider";
import { translateFilter } from "@/lib/translateLabel";

const SPORTS = [
  "All",
  "Cricket",
  "Football",
  "Badminton",
  "Volleyball",
  "Hadudu",
  "Multi-Sport",
];

const AGE_TRACKS = [
  "All Ages",
  "Kids (6–12)",
  "Youth (13–19)",
  "Adults (20–49)",
  "Seniors (50+)",
];

export default function PlayersClient({
  players,
  seeMoreHref,
  squadBanner,
}: {
  players: Player[];
  seeMoreHref?: string;
  squadBanner?: SquadBanner;
}) {
  const { lang, t } = useLanguage();
  const [sportFilter, setSportFilter] = useState("All");
  const [ageFilter, setAgeFilter] = useState("All Ages");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "legend">("all");
  const [search, setSearch] = useState("");
  const [zoomSquad, setZoomSquad] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return players.filter((p) => {
      const matchSport = sportFilter === "All" || p.sport === sportFilter;
      const matchAge = ageFilter === "All Ages" || p.ageTrack === ageFilter;
      const matchStatus =
        statusFilter === "all"
          ? true
          : statusFilter === "legend"
          ? Boolean(p.isLegend)
          : !p.isLegend;
      const matchSearch =
        !q ||
        (p.name || "").toLowerCase().includes(q) ||
        (p.nameBn || "").toLowerCase().includes(q) ||
        (p.role || "").toLowerCase().includes(q) ||
        String(p.jerseyNumber ?? "").includes(q);
      return matchSport && matchAge && matchStatus && matchSearch;
    });
  }, [players, sportFilter, ageFilter, statusFilter, search]);

  const isHomePreview = Boolean(seeMoreHref);

  const scrollCarousel = (dir: "left" | "right") => {
    if (!scrollRef.current) return;
    const step = Math.min(scrollRef.current.clientWidth * 0.85, 680);
    scrollRef.current.scrollBy({
      left: dir === "left" ? -step : step,
      behavior: "smooth",
    });
  };

  const renderPlayerCard = (player: Player, fullWidth = false) => {
    const displayName = t(player.name, player.nameBn || player.name);
    const displayRole = t(player.role, player.roleBn || player.role);
    const joinedYear =
      player.joinedYear || new Date(player.createdAt).getFullYear();

    return (
      <Link
        key={player._id || `${player.name}-${player.jerseyNumber}`}
        href={`/players/${getPlayerSlug(player.name, player._id)}`}
        className={`group relative rounded-2xl overflow-hidden bg-gradient-to-b from-[#082901] via-[#135604] to-[#0B140C] border border-[#7AC143]/30 hover:border-[#ACF771] shadow-lg transition-all duration-300 flex flex-col justify-end ${
          fullWidth
            ? "w-full h-[340px] sm:h-[370px]"
            : "snap-start shrink-0 w-[225px] sm:w-[275px] h-[335px] sm:h-[380px]"
        }`}
      >
        {/* Radial Club Glow */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(122,193,67,0.35),transparent_65%)] pointer-events-none" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between gap-2">
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-black/55 backdrop-blur-sm text-[#ACF771] border border-[#7AC143]/40">
            {translateFilter(player.sport, lang)}
          </span>
          <div className="flex items-center gap-1">
            {player.isLegend && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-gradient-to-r from-amber-300 to-yellow-500 text-[#183800] shadow">
                <Crown className="w-3 h-3" />
                {t("LEGEND", "কিংবদন্তি")}
              </span>
            )}
            {player.isCaptain && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-400 text-[#183800] shadow">
                <CaptainCapIcon className="w-3.5 h-3.5" />
                {t("CPT", "অধিনায়ক")}
              </span>
            )}
          </div>
        </div>

        {/* Player Portrait */}
        <div className="absolute inset-0">
          <Image
            src={player.photoUrl || "/images/gallery/image_2.png"}
            alt={player.name}
            fill
            className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
            sizes="280px"
          />
        </div>

        {/* FCB-style Smooth Bottom Dark Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#070E08] via-[#070E08]/55 via-35% to-transparent" />

        {/* Giant Faded Jersey Number Behind Name */}
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 font-[family-name:var(--font-barlow-condensed)] font-black text-8xl leading-none text-white/15 select-none pointer-events-none tabular-nums">
          {player.jerseyNumber}
        </div>

        {/* Bottom Name, Role & 3-Col Stat Strip */}
        <div className="relative z-10 px-4 pb-4 pt-6 text-center flex flex-col items-center">
          <span className="text-[11px] font-[family-name:var(--font-source-code-pro)] font-bold text-[#FDE047] tracking-widest">
            #{player.jerseyNumber}
          </span>
          <h3 className="font-[family-name:var(--font-barlow-condensed)] font-extrabold uppercase tracking-wide text-2xl text-white leading-tight line-clamp-1">
            {displayName}
          </h3>
          <p className="text-xs text-[#D6E2CB] line-clamp-1 mt-0.5">
            {displayRole}
          </p>

          {/* 3-Column Mini Stat Strip */}
          <div className="w-full mt-3 pt-2.5 border-t border-white/15 grid grid-cols-3 gap-1 text-center">
            <div>
              <span className="block text-[9px] uppercase tracking-wider text-white/60">
                {t("Matches", "ম্যাচ")}
              </span>
              <span className="font-[family-name:var(--font-barlow-condensed)] font-bold text-lg text-[#FDE047] tabular-nums leading-tight">
                {player.matchesPlayed}
              </span>
            </div>
            <div className="border-x border-white/15">
              <span className="block text-[9px] uppercase tracking-wider text-white/60">
                {t("Since", "যোগদান")}
              </span>
              <span className="font-[family-name:var(--font-barlow-condensed)] font-bold text-lg text-[#FDE047] tabular-nums leading-tight">
                {joinedYear}
              </span>
            </div>
            <div>
              <span className="block text-[9px] uppercase tracking-wider text-white/60">
                {t("Track", "বিভাগ")}
              </span>
              <span className="font-[family-name:var(--font-barlow-condensed)] font-bold text-sm text-white leading-tight block mt-0.5 truncate">
                {player.ageTrack.split(" ")[0]}
              </span>
            </div>
          </div>

          {player.matchStats &&
            (player.matchStats.runs > 0 ||
              player.matchStats.wickets > 0 ||
              player.matchStats.catches > 0 ||
              (player.matchStats.runOuts ?? 0) > 0 ||
              player.matchStats.goals > 0 ||
              player.matchStats.assists > 0) && (
              <div className="w-full mt-2 pt-2 border-t border-white/10 flex flex-wrap items-center justify-center gap-1.5 text-[10px] font-bold text-[#ACF771]">
                {player.sport === "Football" ? (
                  <>
                    <span>⚽ {player.matchStats.goals}G</span>
                    <span>•</span>
                    <span>🎯 {player.matchStats.assists}A</span>
                  </>
                ) : (
                  <>
                    <span>🏏 {player.matchStats.runs}R</span>
                    <span>•</span>
                    <span>⚾ {player.matchStats.wickets}W</span>
                    <span>•</span>
                    <span>🧤 {player.matchStats.catches}C</span>
                    {(player.matchStats.runOuts ?? 0) > 0 && (
                      <>
                        <span>•</span>
                        <span>🏃 {player.matchStats.runOuts}RO</span>
                      </>
                    )}
                  </>
                )}
              </div>
            )}
        </div>
      </Link>
    );
  };

  const playerGroups = useMemo(() => {
    const active = filtered.filter((p) => !p.isLegend);
    const legends = filtered.filter((p) => Boolean(p.isLegend));
    return [
      {
        id: "adults",
        title: t("Adults Team (20–49)", "সিনিয়র / অ্যাডাল্ট দল (২০–৪৯)"),
        items: active.filter((p) => p.ageTrack === "Adults (20–49)"),
        isLegend: false,
      },
      {
        id: "youth",
        title: t("Youth Team (13–19)", "যুব দল (১৩–১৯)"),
        items: active.filter((p) => p.ageTrack === "Youth (13–19)"),
        isLegend: false,
      },
      {
        id: "kids",
        title: t("Kids Team (6–12)", "শিশু-কিশোর দল (৬–১২)"),
        items: active.filter((p) => p.ageTrack === "Kids (6–12)"),
        isLegend: false,
      },
      {
        id: "seniors",
        title: t("Seniors Team (50+)", "প্রবীণ দল (৫০+)"),
        items: active.filter((p) => p.ageTrack === "Seniors (50+)"),
        isLegend: false,
      },
      {
        id: "legends",
        title: t("Club Legends ⭐", "ক্লাব কিংবদন্তি ⭐"),
        items: legends,
        isLegend: true,
      },
    ].filter((g) => g.items.length > 0);
  }, [filtered, t]);

  return (
    <div className="flex flex-col gap-6">
      {/* Full Squad Cover Banner */}
      {squadBanner?.imageUrl && (
        <button
          type="button"
          onClick={() => setZoomSquad(true)}
          className="pjg-card-glow group relative w-full h-44 sm:h-72 md:h-[420px] rounded-2xl sm:rounded-3xl overflow-hidden bg-[#0B1E08] border border-[#7AC143]/40 shadow-xl text-left cursor-pointer"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={squadBanner.imageUrl}
            alt={squadBanner.caption || "Pragati Jubo Gosthi Full Squad"}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-[50%_35%] group-hover:scale-[1.02] transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
          <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-black/70 text-white border border-white/15">
            <ZoomIn className="w-3.5 h-3.5 text-[#ACF771]" />
            {t("View Full Photo", "বড় করে দেখুন")}
          </span>
          <div className="absolute bottom-4 left-5 right-5 flex items-center gap-2.5 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#7AC143] text-[#183800]">
              {t("Full Club Squad", "পূর্ণ ক্লাব স্কোয়াড")}
            </span>
            <p className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase tracking-wide text-lg sm:text-2xl text-white">
              {t(
                squadBanner.caption || "Pragati Jubo Gosthi • Official Club Squad",
                squadBanner.captionBn ||
                  squadBanner.caption ||
                  "প্রগতি যুব গোষ্ঠী • অফিসিয়াল ক্লাব স্কোয়াড"
              )}
            </p>
          </div>
        </button>
      )}

      {/* Filter Bar — shown only on dedicated /players screen */}
      {!isHomePreview && (
        <div className="flex flex-col gap-3 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-3 sm:p-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-nowrap sm:flex-wrap gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {SPORTS.map((sport) => (
              <button
                key={sport}
                type="button"
                onClick={() => setSportFilter(sport)}
                className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer min-h-[34px] ${
                  sportFilter === sport
                    ? "bg-[#135604] text-white dark:bg-[#91D87A] dark:text-[#063900]"
                    : "bg-[var(--bg-surface-low)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {translateFilter(sport, lang)}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 lg:w-64">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t(
                  "Search player, role, jersey...",
                  "খেলোয়াড়, ভূমিকা বা জার্সি খুঁজুন..."
                )}
                className="w-full pl-9 pr-4 py-2 rounded-full text-xs sm:text-sm bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[#7AC143]"
              />
            </div>

            {/* FCB-style < > Carousel Arrows */}
            <div className="hidden sm:flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollCarousel("left")}
                aria-label="Previous players"
                className="w-9 h-9 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-low)] flex items-center justify-center text-[var(--text-primary)] hover:border-[#7AC143] hover:bg-[#135604] hover:text-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel("right")}
                aria-label="Next players"
                className="w-9 h-9 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-low)] flex items-center justify-center text-[var(--text-primary)] hover:border-[#7AC143] hover:bg-[#135604] hover:text-white transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2.5 border-t border-[var(--border-subtle)]">
          <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mr-1">
              {t("Age:", "বয়স:")}
            </span>
            {AGE_TRACKS.map((track) => (
              <button
                key={track}
                type="button"
                onClick={() => setAgeFilter(track)}
                className={`shrink-0 px-3 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                  ageFilter === track
                    ? "bg-[#7AC143] text-[#183800]"
                    : "bg-[var(--bg-surface-low)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {translateFilter(track, lang)}
              </button>
            ))}
          </div>

          {/* Active vs Club Legends Filter */}
          <div className="self-start sm:self-auto flex items-center gap-1 p-1 rounded-full bg-[var(--bg-surface-low)] border border-[var(--border-subtle)]">
            {(
              [
                { id: "all", en: "All", bn: "সবাই" },
                { id: "active", en: "Active", bn: "সক্রিয়" },
                { id: "legend", en: "Legends ⭐", bn: "কিংবদন্তি ⭐" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStatusFilter(opt.id)}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                  statusFilter === opt.id
                    ? opt.id === "legend"
                      ? "bg-amber-400 text-[#183800]"
                      : "bg-[#135604] text-white"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {t(opt.en, opt.bn)}
              </button>
            ))}
          </div>
        </div>
      </div>
      )}

      {/* Players View: Home Carousel vs /players Grouped Teams */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-10 text-center text-[var(--text-muted)]">
          {t(
            "No players match the selected filters.",
            "নির্বাচিত ফিল্টারে কোনো খেলোয়াড় পাওয়া যায়নি।"
          )}
        </div>
      ) : isHomePreview ? (
        <div className="relative">
          <div
            ref={scrollRef}
            className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth [scrollbar-width:thin]"
          >
            {filtered.map((player) => renderPlayerCard(player, false))}
          </div>

          {/* Mobile swipe hint + quick scroll buttons */}
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)] pt-1">
            <span>
              {t(
                "Swipe left/right • Tap a player for full profile",
                "ডানে/বামে সোয়াইপ করুন • পূর্ণ প্রোফাইলের জন্য ট্যাপ করুন"
              )}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollCarousel("left")}
                aria-label="Previous"
                className="w-8 h-8 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel("right")}
                aria-label="Next"
                className="w-8 h-8 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {seeMoreHref && (
            <div className="flex justify-center pt-2">
              <Link
                href={seeMoreHref}
                className="px-6 py-2.5 rounded-full text-sm font-semibold bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#7AC143] text-[var(--text-primary)] transition-colors"
              >
                {t(
                  `See All Players (${filtered.length}) →`,
                  `সকল খেলোয়াড় দেখুন (${filtered.length}জন) →`
                )}
              </Link>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-10">
          {playerGroups.map((group) => (
            <div key={group.id} className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2">
                <h2
                  className={`font-[family-name:var(--font-barlow-condensed)] font-extrabold uppercase tracking-wide text-2xl sm:text-3xl flex items-center gap-2 ${
                    group.isLegend
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-[var(--text-primary)]"
                  }`}
                >
                  {group.isLegend && <Crown className="w-6 h-6" />}
                  {group.title}
                </h2>
                <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-[var(--text-muted)]">
                  {group.items.length}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {group.items.map((player) => renderPlayerCard(player, true))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Full Squad Zoom Lightbox */}
      {zoomSquad && squadBanner?.imageUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setZoomSquad(false)}
        >
          <div
            className="relative w-full max-w-5xl flex flex-col gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between text-white">
              <p className="font-bold text-base sm:text-lg">
                {t(
                  squadBanner.caption || "Pragati Jubo Gosthi • Official Club Squad",
                  squadBanner.captionBn ||
                    squadBanner.caption ||
                    "প্রগতি যুব গোষ্ঠী • অফিসিয়াল ক্লাব স্কোয়াড"
                )}
              </p>
              <button
                type="button"
                onClick={() => setZoomSquad(false)}
                aria-label="Close squad photo"
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="relative w-full h-[65vh] sm:h-[75vh] rounded-2xl overflow-hidden bg-black border border-white/15">
              <Image
                src={squadBanner.imageUrl}
                alt={squadBanner.caption || "Full Club Squad"}
                fill
                className="object-contain"
                sizes="100vw"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
