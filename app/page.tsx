import Link from "next/link";
import Image from "next/image";
import { Calendar, ExternalLink, MapPin, Star, Users } from "lucide-react";
import {
  getApprovedMembers,
  getGalleryImages,
  getMatches,
  getPlayers,
} from "@/lib/data";
import CountdownTimer from "@/components/CountdownTimer";
import MatchesClient from "@/components/MatchesClient";
import PlayersClient from "@/components/PlayersClient";
import GalleryClient from "@/components/GalleryClient";
import HeritageTimeline from "@/components/HeritageTimeline";
import GroundExplorer from "@/components/GroundExplorer";
import ClubMembersSection from "@/components/ClubMembersSection";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [players, matches, gallery, members] = await Promise.all([
    getPlayers(),
    getMatches(),
    getGalleryImages(),
    getApprovedMembers(),
  ]);

  const upcomingMatches = matches.filter((m) => m.status === "upcoming");
  const nextMatch = upcomingMatches[0];

  return (
    <div className="flex flex-col">
      {/* Clean, Mobile-First Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#082901] via-[#0F4803] to-[#0B3502] text-white">
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 flex flex-col gap-5">
            <span className="inline-flex items-center gap-2.5 self-start px-3.5 py-1.5 rounded-full bg-black/30 border border-[#7AC143]/50 text-xs font-semibold text-[#ACF771] font-[family-name:var(--font-source-code-pro)]">
              <span className="inline-flex items-center gap-0.5 text-[#7AC143]">
                <Star className="w-3 h-3 fill-[#7AC143]" />
                <Star className="w-3 h-3 fill-[#7AC143]" />
                <Star className="w-3 h-3 fill-[#7AC143]" />
              </span>
              <span>EST. 1993 • SOCIETY SPORTS CLUB</span>
              <span className="inline-flex items-center gap-0.5 text-[#7AC143]">
                <Star className="w-3 h-3 fill-[#7AC143]" />
                <Star className="w-3 h-3 fill-[#7AC143]" />
                <Star className="w-3 h-3 fill-[#7AC143]" />
              </span>
            </span>

            <h1 className="font-[family-name:var(--font-barlow-condensed)] font-extrabold uppercase text-4xl sm:text-6xl leading-[1.02] tracking-tight">
              Pragati Jubo Gosthi
            </h1>

            <p className="text-base sm:text-lg text-[#E4EAE5] max-w-xl leading-relaxed">
              Where every generation plays — check upcoming match deadlines,
              our squad players, and old club memories all in one place.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="#matches"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold bg-[#7AC143] text-[#183800] hover:bg-[#ACF771] transition-colors min-h-[44px]"
              >
                <Calendar className="w-4 h-4" />
                Match Deadlines
              </a>
              <a
                href="#players"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold bg-white/10 text-white border border-white/25 hover:bg-white/20 transition-colors min-h-[44px]"
              >
                <Users className="w-4 h-4" />
                Squad ({players.length})
              </a>
              <a
                href="https://www.facebook.com/profile.php?id=61597828701159"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-semibold bg-white/10 text-white border border-white/25 hover:bg-[#1877F2] hover:border-[#1877F2] transition-colors min-h-[44px]"
              >
                <ExternalLink className="w-4 h-4" />
                Facebook Page
              </a>
            </div>
          </div>

          {/* Single Clean Next Match Card */}
          <div className="lg:col-span-5">
            {nextMatch ? (
              <div className="rounded-3xl bg-[#22272A]/95 border border-[#7AC143]/40 p-6 shadow-2xl flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#7AC143] text-[#183800]">
                    Next Match
                  </span>
                  <span className="font-[family-name:var(--font-source-code-pro)] text-xs text-[#A8F08E]">
                    {nextMatch.sport}
                  </span>
                </div>

                <div>
                  <p className="text-xs uppercase tracking-wider text-[#C1C9B8]">
                    {nextMatch.title}
                  </p>
                  <h2 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase text-2xl sm:text-3xl text-white mt-0.5">
                    Pragati XI vs. {nextMatch.opponent}
                  </h2>
                  <p className="text-xs text-[#C1C9B8] mt-1 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#7AC143]" />
                    {nextMatch.venue}
                  </p>
                </div>

                <CountdownTimer
                  targetIso={nextMatch.deadlineDate}
                  label="Squad / Entry Deadline"
                />
              </div>
            ) : (
              <div className="rounded-3xl bg-[#22272A]/95 border border-white/15 p-6 text-center">
                <p className="text-sm text-[#C1C9B8]">
                  No upcoming matches scheduled yet.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Full-Width Legends Banner at Bottom of Hero (Unobstructed) */}
        <div className="relative w-full max-w-6xl mx-auto px-4 sm:px-6 pt-2">
          <div className="relative w-full aspect-[4/1] sm:aspect-[4.4/1] rounded-t-3xl overflow-hidden border-t border-x border-[#7AC143]/30 shadow-2xl">
            <Image
              src="/images/legends-banner.jpg"
              alt="Football & Cricket Legends"
              fill
              className="object-cover object-top"
              priority
              sizes="(max-width: 1200px) 100vw, 1152px"
            />
            <div className="absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-[#0B3502]/70 to-transparent pointer-events-none" />
          </div>
        </div>
      </section>

      {/* 1. Matches & Deadlines */}
      <section
        id="matches"
        className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-12 sm:py-16 flex flex-col gap-6"
      >
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#387200] dark:text-[#91DA59]">
            Schedule &amp; Deadlines
          </span>
          <h2 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase tracking-wide text-3xl sm:text-4xl text-[var(--text-primary)] mt-0.5">
            Matches &amp; Results
          </h2>
        </div>

        <MatchesClient matches={matches} />
      </section>

      {/* 2. Club Players */}
      <section
        id="players"
        className="border-t border-[var(--border-subtle)]/60 py-12 sm:py-16"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col gap-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#387200] dark:text-[#91DA59]">
              Club Squad
            </span>
            <h2 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase tracking-wide text-3xl sm:text-4xl text-[var(--text-primary)] mt-0.5">
              Our Players
            </h2>
          </div>

          <PlayersClient players={players} />
        </div>
      </section>

      {/* 3. President, Committee & Club Members (Separate from Players) */}
      <section
        id="members"
        className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-12 sm:py-16"
      >
        <ClubMembersSection members={members} />
      </section>

      {/* 4. Old Memories & Heritage */}
      <section
        id="gallery"
        className="border-t border-[var(--border-subtle)]/60 py-12 sm:py-16"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col gap-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#387200] dark:text-[#91DA59]">
              Club Archive
            </span>
            <h2 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase tracking-wide text-3xl sm:text-4xl text-[var(--text-primary)] mt-0.5">
              Old Memories &amp; Trophies
            </h2>
          </div>

          <HeritageTimeline />
          <GalleryClient images={gallery} />
        </div>
      </section>

      {/* 4. Ground Zones & Timings */}
      <div
        id="grounds"
        className="border-t border-[var(--border-subtle)]/60"
      >
        <GroundExplorer />
      </div>

      {/* Subtle Admin Link */}
      <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 flex items-center justify-between gap-4 flex-wrap text-sm text-[var(--text-muted)]">
        <p>Are you a club admin? Post matches, players, or old photos.</p>
        <Link
          href="/admin"
          className="px-5 py-2.5 rounded-full font-semibold bg-[#22272A] text-white hover:bg-[#135604] transition-colors"
        >
          Open Admin Control
        </Link>
      </div>
    </div>
  );
}
