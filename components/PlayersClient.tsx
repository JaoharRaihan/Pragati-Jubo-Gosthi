"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Award, ExternalLink, Search, Shield, UserCheck, X } from "lucide-react";
import type { Player } from "@/lib/types";
import { useLanguage } from "./LanguageProvider";
import PlayerShareButtons from "./PlayerShareButtons";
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

export default function PlayersClient({ players }: { players: Player[] }) {
  const { lang, t } = useLanguage();
  const [sportFilter, setSportFilter] = useState("All");
  const [ageFilter, setAgeFilter] = useState("All Ages");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Player | null>(null);
  const [showAll, setShowAll] = useState(false);

  const INITIAL_LIMIT = 3;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return players.filter((p) => {
      const matchSport = sportFilter === "All" || p.sport === sportFilter;
      const matchAge = ageFilter === "All Ages" || p.ageTrack === ageFilter;
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q) ||
        String(p.jerseyNumber).includes(q);
      return matchSport && matchAge && matchSearch;
    });
  }, [players, sportFilter, ageFilter, search]);

  const visible = showAll ? filtered : filtered.slice(0, INITIAL_LIMIT);

  return (
    <div className="flex flex-col gap-8">
      {/* Filter Bar */}
      <div className="flex flex-col gap-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {SPORTS.map((sport) => (
              <button
                key={sport}
                type="button"
                onClick={() => {
                  setSportFilter(sport);
                  setShowAll(false);
                }}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer min-h-[40px] ${
                  sportFilter === sport
                    ? "bg-[#135604] text-white dark:bg-[#91D87A] dark:text-[#063900]"
                    : "bg-[var(--bg-surface-low)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {translateFilter(sport, lang)}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t(
                "Search player, role, jersey...",
                "খেলোয়াড়, ভূমিকা বা জার্সি খুঁজুন..."
              )}
              className="w-full pl-10 pr-4 py-2.5 rounded-full text-sm bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[#7AC143]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[var(--border-subtle)]">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mr-1">
            {t("Age Track:", "বয়স বিভাগ:")}
          </span>
          {AGE_TRACKS.map((track) => (
            <button
              key={track}
              type="button"
              onClick={() => {
                setAgeFilter(track);
                setShowAll(false);
              }}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                ageFilter === track
                  ? "bg-[#7AC143] text-[#183800]"
                  : "bg-[var(--bg-surface-low)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              {translateFilter(track, lang)}
            </button>
          ))}
        </div>
      </div>

      {/* Pro Squad Trading Cards Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <p className="text-[var(--text-muted)]">
            {t("No players match your filter.", "এই ফিল্টারে কোনো খেলোয়াড় নেই।")}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visible.map((player) => (
            <button
              key={player._id || player.name}
              type="button"
              onClick={() => setSelected(player)}
              className="pjg-card-glow group text-left rounded-3xl overflow-hidden bg-[var(--bg-surface)] border-2 border-[var(--border-subtle)] hover:border-[#7AC143] transition-all hover:-translate-y-1 flex flex-col cursor-pointer"
            >
              <div className="relative aspect-[4/3] w-full bg-[#22272A] overflow-hidden">
                <Image
                  src={player.photoUrl || "/images/gallery/image_2.png"}
                  alt={player.name}
                  fill
                  className="object-cover object-top group-hover:scale-105 transition-transform duration-300"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />

                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#135604]/90 text-[#A8F08E] border border-[#7AC143]/40 shadow-sm">
                    {translateFilter(player.sport, lang)}
                  </span>
                  {player.isCaptain && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#ACF771] text-[#183800] shadow-sm">
                      <Award className="w-3.5 h-3.5" />
                      {t("Captain", "অধিনায়ক")}
                    </span>
                  )}
                </div>
              </div>

              {/* Clean Name, Jersey # & Stat Strip Below Image */}
              <div className="p-4 flex flex-col gap-3 flex-1 justify-between">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase tracking-wide text-2xl text-[var(--text-primary)] leading-tight truncate">
                      {t(player.name, player.nameBn || player.name)}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5 truncate">
                      {t(player.role, player.roleBn || player.role)}
                    </p>
                  </div>
                  <span className="shrink-0 px-2.5 py-1 rounded-full text-xs font-bold font-[family-name:var(--font-source-code-pro)] bg-[#135604] text-[#ACF771] tabular-nums">
                    #{player.jerseyNumber}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-xl bg-[var(--bg-surface-low)] px-3 py-2">
                    <span className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                      {t("Age Track", "বিভাগ")}
                    </span>
                    <span className="font-semibold text-[var(--text-primary)] inline-flex items-center gap-1 mt-0.5">
                      <UserCheck className="w-3 h-3 text-[#7AC143]" />
                      {translateFilter(player.ageTrack, lang)}
                    </span>
                  </div>
                  <div className="rounded-xl bg-[var(--bg-surface-low)] px-3 py-2">
                    <span className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                      {t("Matches • Since", "ম্যাচ • সাল")}
                    </span>
                    <span className="font-[family-name:var(--font-source-code-pro)] font-bold text-[var(--text-primary)] tabular-nums mt-0.5 block">
                      {player.matchesPlayed} •{" "}
                      {player.joinedYear ||
                        new Date(player.createdAt).getFullYear()}
                    </span>
                  </div>
                </div>

                {player.highlights && (
                  <p className="text-xs font-semibold text-[#135604] dark:text-[#91D87A] bg-[#7AC143]/15 border border-[#7AC143]/30 px-3 py-2 rounded-xl">
                    {player.highlights}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {filtered.length > INITIAL_LIMIT && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="px-6 py-2.5 rounded-full text-sm font-semibold bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#7AC143] text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            {showAll
              ? t("Show Less", "কম দেখুন")
              : t(
                  `See More Players (${filtered.length - INITIAL_LIMIT} more)`,
                  `আরও খেলোয়াড় দেখুন (${filtered.length - INITIAL_LIMIT}জন)`
                )}
          </button>
        </div>
      )}

      {/* Player Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl overflow-hidden bg-[var(--bg-surface)] border-2 border-[#7AC143]/50 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-64 w-full bg-[#22272A]">
              <Image
                src={selected.photoUrl || "/images/gallery/image_2.png"}
                alt={selected.name}
                fill
                className="object-cover object-top"
                sizes="512px"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close player details"
                className="absolute top-3 right-3 p-2.5 rounded-full bg-black/60 text-white hover:bg-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#7AC143] text-[#183800] mb-1.5">
                    {selected.sport} • {selected.ageTrack}
                  </span>
                  <h2 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase tracking-wide text-3xl text-white">
                    {t(selected.name, selected.nameBn || selected.name)}
                  </h2>
                  <p className="text-sm text-[#C1C9B8]">
                    {t(selected.role, selected.roleBn || selected.role)}
                  </p>
                </div>
                <div className="font-[family-name:var(--font-source-code-pro)] font-bold text-3xl text-[#7AC143] tabular-nums">
                  #{selected.jerseyNumber}
                </div>
              </div>
            </div>

            <div className="p-6 flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[var(--bg-surface-low)] p-3">
                  <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                    {t("Appearances • Since", "ম্যাচ • যোগদান")}
                  </p>
                  <p className="font-[family-name:var(--font-source-code-pro)] font-bold text-lg text-[var(--text-primary)] tabular-nums">
                    {selected.matchesPlayed} •{" "}
                    {selected.joinedYear ||
                      new Date(selected.createdAt).getFullYear()}
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--bg-surface-low)] p-3">
                  <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                    {t("Key Highlights", "উল্লেখযোগ্য সাফল্য")}
                  </p>
                  <p className="text-sm font-semibold text-[#135604] dark:text-[#91D87A]">
                    {selected.highlights ||
                      t("Active Club Squad", "সক্রিয় ক্লাব স্কোয়াড")}
                  </p>
                </div>
              </div>

              {selected.bio && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1 flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-[#7AC143]" />
                    {t(
                      "Player Profile • Pragati Jubo Gosthi",
                      "খেলোয়াড় পরিচিতি • প্রগতি যুব গোষ্ঠী"
                    )}
                  </h4>
                  <p className="text-sm text-[var(--text-primary)] leading-relaxed">
                    {selected.bio}
                  </p>
                </div>
              )}

              {selected._id && (
                <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      {t("Share Player Card", "খেলোয়াড় কার্ড শেয়ার করুন")}
                    </span>
                    <Link
                      href={`/players/${selected._id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#387200] dark:text-[#91DA59] hover:underline"
                    >
                      {t("Full Profile", "পূর্ণ প্রোফাইল")}
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                  <PlayerShareButtons
                    playerId={selected._id}
                    playerName={selected.name}
                    sport={selected.sport}
                    jerseyNumber={selected.jerseyNumber}
                    role={selected.role}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
