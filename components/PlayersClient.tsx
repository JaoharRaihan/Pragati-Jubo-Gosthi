"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Award, Search, Shield, UserCheck, X } from "lucide-react";
import type { Player } from "@/lib/types";

const SPORTS = [
  "All",
  "Cricket",
  "Football",
  "Badminton",
  "Volleyball",
  "Hadudu",
  "Multi-Sport",
];

export default function PlayersClient({ players }: { players: Player[] }) {
  const [sportFilter, setSportFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Player | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return players.filter((p) => {
      const matchSport = sportFilter === "All" || p.sport === sportFilter;
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q) ||
        String(p.jerseyNumber).includes(q);
      return matchSport && matchSearch;
    });
  }, [players, sportFilter, search]);

  return (
    <div className="flex flex-col gap-8">
      {/* Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-4">
        <div className="flex flex-wrap gap-2">
          {SPORTS.map((sport) => (
            <button
              key={sport}
              type="button"
              onClick={() => setSportFilter(sport)}
              className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                sportFilter === sport
                  ? "bg-[#135604] text-white dark:bg-[#91D87A] dark:text-[#063900]"
                  : "bg-[var(--bg-surface-low)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              {sport}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search player, role, jersey..."
            className="w-full pl-10 pr-4 py-2 rounded-full text-sm bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[#7AC143]"
          />
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <p className="text-[var(--text-muted)]">
            No players match your filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((player) => (
            <button
              key={player._id || player.name}
              type="button"
              onClick={() => setSelected(player)}
              className="group text-left rounded-2xl overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#7AC143] transition-all hover:-translate-y-0.5 flex flex-col"
            >
              <div className="relative h-60 w-full bg-[#22272A] overflow-hidden">
                <Image
                  src={player.photoUrl || "/images/gallery/image_2.png"}
                  alt={player.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#135604]/90 text-[#A8F08E] border border-[#7AC143]/40">
                    {player.sport}
                  </span>
                  {player.isCaptain && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#ACF771] text-[#183800]">
                      <Award className="w-3.5 h-3.5" />
                      Captain
                    </span>
                  )}
                </div>
                <div className="absolute top-3 right-3 w-10 h-10 rounded-full bg-black/60 border border-white/25 flex items-center justify-center font-[family-name:var(--font-source-code-pro)] font-bold text-sm text-[#7AC143] tabular-nums">
                  #{player.jerseyNumber}
                </div>
                <div className="absolute bottom-3 left-4 right-4">
                  <h3 className="font-[family-name:var(--font-radio-canada)] font-bold text-xl text-white">
                    {player.name}
                  </h3>
                  <p className="text-xs text-[#C1C9B8]">{player.role}</p>
                </div>
              </div>

              <div className="p-4 flex flex-col gap-3 flex-1 justify-between">
                <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5 text-[#7AC143]" />
                    {player.ageTrack}
                  </span>
                  <span className="font-[family-name:var(--font-source-code-pro)] font-semibold tabular-nums">
                    {player.matchesPlayed} Matches
                  </span>
                </div>
                {player.highlights && (
                  <p className="text-xs font-semibold text-[#135604] dark:text-[#91D87A] bg-[var(--bg-surface-low)] px-3 py-2 rounded-xl">
                    {player.highlights}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Player Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-64 w-full bg-[#22272A]">
              <Image
                src={selected.photoUrl || "/images/gallery/image_2.png"}
                alt={selected.name}
                fill
                className="object-cover"
                sizes="512px"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close player details"
                className="absolute top-3 right-3 p-2 rounded-full bg-black/60 text-white hover:bg-black"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#7AC143] text-[#183800] mb-1.5">
                    {selected.sport} • {selected.ageTrack}
                  </span>
                  <h2 className="font-[family-name:var(--font-radio-canada)] font-bold text-2xl text-white">
                    {selected.name}
                  </h2>
                  <p className="text-sm text-[#C1C9B8]">{selected.role}</p>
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
                    Appearances
                  </p>
                  <p className="font-[family-name:var(--font-source-code-pro)] font-bold text-lg text-[var(--text-primary)] tabular-nums">
                    {selected.matchesPlayed} Matches
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--bg-surface-low)] p-3">
                  <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                    Key Highlights
                  </p>
                  <p className="text-sm font-semibold text-[#135604] dark:text-[#91D87A]">
                    {selected.highlights || "Active Club Squad"}
                  </p>
                </div>
              </div>

              {selected.bio && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1 flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-[#7AC143]" />
                    Player Profile
                  </h4>
                  <p className="text-sm text-[var(--text-primary)] leading-relaxed">
                    {selected.bio}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
