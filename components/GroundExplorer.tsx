"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, MapPin, Sun, Users } from "lucide-react";

interface GroundZone {
  id: string;
  name: string;
  tag: string;
  sports: string;
  schedule: string;
  ageTracks: string;
  highlights: string;
  lighting: string;
}

const GROUND_ZONES: GroundZone[] = [
  {
    id: "central-turf",
    name: "Central Cricket Turf",
    tag: "Zone 01 • Main Oval",
    sports: "Cricket & Weekend Tournaments",
    schedule: "06:30 AM – 09:30 AM & 03:30 PM – 09:00 PM",
    ageTracks: "Kids (6–12) • Youth (13–19) • Adults (20–49)",
    highlights:
      "Astro-matting center pitch with dual practice nets and society pavilion seating.",
    lighting: "4-Tower LED Floodlights",
  },
  {
    id: "north-pitch",
    name: "North Football Pitch",
    tag: "Zone 02 • 7-a-Side Turf",
    sports: "Football & Agility Drills",
    schedule: "04:00 PM – 10:00 PM Daily",
    ageTracks: "Youth (13–19) • Adults (20–49)",
    highlights:
      "Fast-draining natural grass 7-a-side pitch hosting the Monsoon Cup and evening derbies.",
    lighting: "Evening Floodlight Ready",
  },
  {
    id: "court-b",
    name: "Covered Court B",
    tag: "Zone 03 • Indoor / Floodlit",
    sports: "Badminton & Volleyball",
    schedule: "06:00 PM – 10:30 PM Daily",
    ageTracks: "Kids (6–12) • Youth (13–19) • Adults (20–49)",
    highlights:
      "Wind-shielded dual badminton courts and convertible evening volleyball net.",
    lighting: "Anti-Glare Court LEDs",
  },
  {
    id: "heritage-lawn",
    name: "Seniors & Hadudu Lawn",
    tag: "Zone 04 • Heritage Track",
    sports: "Morning Walk, Stretching & Hadudu",
    schedule: "05:30 AM – 08:30 AM & Festival Evenings",
    ageTracks: "Seniors (50+) • All Generations",
    highlights:
      "Shaded perimeter walking track for our founding members and traditional Hadudu showcases.",
    lighting: "Daylight & Pathway Lamps",
  },
];

export default function GroundExplorer() {
  const [activeId, setActiveId] = useState<string>(GROUND_ZONES[0].id);
  const active =
    GROUND_ZONES.find((z) => z.id === activeId) || GROUND_ZONES[0];

  return (
    <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-14 flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#387200] dark:text-[#91DA59]">
            Interactive Ground Map
          </span>
          <h2 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase tracking-wide text-3xl sm:text-4xl text-[var(--text-primary)] mt-0.5">
            Explore Our 4 Ground Zones
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-md">
          Tap any zone below to check daily training hours, lighting, and
          active age groups at Pragati Jubo Gosthi.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Zone Selector Buttons */}
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
          {GROUND_ZONES.map((zone) => {
            const isActive = zone.id === active.id;
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => setActiveId(zone.id)}
                className={`text-left rounded-2xl p-4 border transition-all min-h-[64px] cursor-pointer ${
                  isActive
                    ? "bg-[#135604] text-white border-[#7AC143] shadow-lg"
                    : "bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[#7AC143]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-[family-name:var(--font-source-code-pro)] text-[11px] font-semibold uppercase tracking-wider ${
                      isActive
                        ? "text-[#ACF771]"
                        : "text-[#387200] dark:text-[#91DA59]"
                    }`}
                  >
                    {zone.tag}
                  </span>
                  <MapPin
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? "text-[#ACF771]" : "text-[var(--text-muted)]"
                    }`}
                  />
                </div>
                <p className="font-[family-name:var(--font-radio-canada)] font-bold text-base sm:text-lg mt-1">
                  {zone.name}
                </p>
                <p
                  className={`text-xs mt-0.5 ${
                    isActive ? "text-[#DEE4DF]" : "text-[var(--text-muted)]"
                  }`}
                >
                  {zone.sports}
                </p>
              </button>
            );
          })}
        </div>

        {/* Active Zone Detail Card */}
        <div className="lg:col-span-7 rounded-3xl bg-[#22272A] text-white border border-[#7AC143]/40 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#7AC143] text-[#183800] font-[family-name:var(--font-source-code-pro)]">
                {active.tag}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A8F08E]">
                <Sun className="w-3.5 h-3.5" />
                {active.lighting}
              </span>
            </div>

            <div>
              <h3 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase tracking-wide text-3xl sm:text-4xl text-white">
                {active.name}
              </h3>
              <p className="text-sm text-[#DEE4DF] mt-2 leading-relaxed">
                {active.highlights}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="rounded-2xl bg-black/30 border border-white/10 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A8F08E] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  Daily Timings
                </p>
                <p className="font-[family-name:var(--font-source-code-pro)] text-xs sm:text-sm text-white mt-1.5">
                  {active.schedule}
                </p>
              </div>
              <div className="rounded-2xl bg-black/30 border border-white/10 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A8F08E] flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" />
                  Active Age Tracks
                </p>
                <p className="text-xs sm:text-sm text-white mt-1.5">
                  {active.ageTracks}
                </p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/matches"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#ACF771] hover:underline"
            >
              Check Upcoming Fixtures
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/players"
              className="px-4 py-2 rounded-full text-xs font-semibold bg-white/10 hover:bg-[#7AC143] hover:text-[#183800] transition-colors"
            >
              View Squad Players
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
