import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Award,
  Calendar,
  Camera,
  MapPin,
  ShieldCheck,
  Trophy,
  Users,
} from "lucide-react";
import { getGalleryImages, getMatches, getPlayers } from "@/lib/data";
import CountdownTimer from "@/components/CountdownTimer";
import MatchdayTicker from "@/components/MatchdayTicker";
import StaggerGrid from "@/components/StaggerGrid";
import GroundExplorer from "@/components/GroundExplorer";

export const dynamic = "force-dynamic";

const SPORT_PILLS = [
  "Cricket",
  "Football",
  "Badminton",
  "Volleyball",
  "Hadudu",
];

export default async function HomePage() {
  const [players, matches, gallery] = await Promise.all([
    getPlayers(),
    getMatches(),
    getGalleryImages(),
  ]);

  const upcomingMatches = matches.filter((m) => m.status === "upcoming");
  const completedMatches = matches.filter((m) => m.status === "completed");
  const nextMatch = upcomingMatches[0];
  const latestResult = completedMatches[0];
  const spotlightPhoto = gallery[0];
  const featuredPlayers = players.slice(0, 3);
  const featuredPhotos = gallery.slice(0, 4);

  const tickerNextLabel = nextMatch
    ? `NEXT MATCH: PRAGATI XI vs ${nextMatch.opponent.toUpperCase()} (${nextMatch.sport.toUpperCase()})`
    : undefined;
  const tickerResultLabel = latestResult
    ? `LATEST RESULT: ${latestResult.resultBadge || latestResult.title}`
    : undefined;

  return (
    <div className="flex flex-col">
      {/* Live Matchday Ticker */}
      <MatchdayTicker
        nextMatchLabel={tickerNextLabel}
        latestResultLabel={tickerResultLabel}
        playerCount={players.length}
      />

      {/* Asymmetric Bento Hero */}
      <section className="relative overflow-hidden bg-[#0E3F03] text-white py-10 sm:py-14">
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, #7AC143 0%, transparent 45%), radial-gradient(circle at 85% 80%, #2E6F1E 0%, transparent 50%)",
          }}
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
          <StaggerGrid
            immediate
            className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
          >
            {/* Primary Hero Tile (7 cols) */}
            <div className="lg:col-span-7 relative rounded-3xl overflow-hidden border border-[#7AC143]/35 bg-[#135604] p-7 sm:p-10 flex flex-col justify-between gap-6 shadow-2xl">
              <div className="absolute inset-0 opacity-20">
                <Image
                  src="/images/gallery/image_1.png"
                  alt="Pragati Jubo Gosthi Turf"
                  fill
                  className="object-cover"
                  priority
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-br from-[#0B3502]/95 via-[#135604]/88 to-[#19221A]/95" />

              <div className="relative flex flex-col gap-5">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/30 border border-[#7AC143]/50 text-xs font-semibold text-[#ACF771] font-[family-name:var(--font-source-code-pro)]">
                    <span className="w-2 h-2 rounded-full bg-[#7AC143] animate-pulse" />
                    EST. 1993 • TURF &amp; HERITAGE
                  </span>
                  <div className="relative w-10 h-10 rounded-full overflow-hidden border-2 border-[#7AC143] bg-[#22272A]">
                    <Image
                      src="/images/crest.jpg"
                      alt="Pragati Jubo Gosthi Crest"
                      fill
                      className="object-cover"
                      sizes="40px"
                    />
                  </div>
                </div>

                <h1 className="font-[family-name:var(--font-barlow-condensed)] font-extrabold uppercase text-4xl sm:text-6xl leading-[0.98] tracking-tight text-balance">
                  Where Every{" "}
                  <span className="text-[#ACF771]">Generation</span> Plays.
                </h1>

                <p className="text-sm sm:text-base text-[#DEE4DF] max-w-xl leading-relaxed">
                  The official digital home of{" "}
                  <strong className="text-white">Pragati Jubo Gosthi</strong>.
                  Track live squad deadlines, explore player profiles, and
                  relive 33+ years of neighborhood trophies.
                </p>

                {/* Sport Quick-Jump Pills */}
                <div className="flex flex-wrap gap-2">
                  {SPORT_PILLS.map((sport) => (
                    <Link
                      key={sport}
                      href="/players"
                      className="px-3 py-1 rounded-full text-xs font-semibold bg-white/10 hover:bg-[#7AC143] hover:text-[#183800] border border-white/15 transition-colors"
                    >
                      {sport}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="relative flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/matches"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold bg-[#7AC143] text-[#183800] hover:bg-[#ACF771] transition-colors min-h-[44px]"
                >
                  <Calendar className="w-4 h-4" />
                  View Match Deadlines
                </Link>
                <Link
                  href="/players"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold bg-white/10 text-white border border-white/25 hover:bg-white/20 transition-colors min-h-[44px]"
                >
                  <Users className="w-4 h-4" />
                  Meet the Squad
                </Link>
              </div>
            </div>

            {/* Right Bento Column (5 cols) */}
            <div className="lg:col-span-5 flex flex-col gap-5">
              {/* Tile A: Next Match Deadline Spotlight */}
              {nextMatch ? (
                <div className="rounded-3xl bg-[#22272A] border border-[#7AC143]/40 p-6 shadow-2xl flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#7AC143] text-[#183800]">
                      Next Match Spotlight
                    </span>
                    <span className="font-[family-name:var(--font-source-code-pro)] text-xs text-[#A8F08E]">
                      {nextMatch.sport}
                    </span>
                  </div>

                  <div>
                    <p className="text-xs uppercase tracking-wider text-[#C1C9B8]">
                      {nextMatch.title}
                    </p>
                    <h2 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase text-2xl sm:text-3xl text-white mt-0.5 tracking-wide">
                      Pragati XI vs. {nextMatch.opponent}
                    </h2>
                    <p className="text-xs text-[#C1C9B8] mt-1 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#7AC143]" />
                      {nextMatch.venue}
                    </p>
                  </div>

                  <CountdownTimer
                    targetIso={nextMatch.deadlineDate}
                    label="Squad / Registration Deadline"
                  />

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-[#C1C9B8]">
                    <span className="font-[family-name:var(--font-source-code-pro)] tabular-nums">
                      Kickoff:{" "}
                      {new Date(nextMatch.matchDate).toLocaleDateString(
                        "en-US",
                        {
                          month: "short",
                          day: "numeric",
                          hour: "numeric",
                          minute: "2-digit",
                        }
                      )}
                    </span>
                    <Link
                      href="/matches"
                      className="text-[#ACF771] font-semibold inline-flex items-center gap-1 hover:underline"
                    >
                      All Fixtures <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="rounded-3xl bg-[#22272A] border border-white/15 p-6 text-center">
                  <p className="text-sm text-[#C1C9B8]">
                    No upcoming matches scheduled yet.
                  </p>
                </div>
              )}

              {/* Bottom 2-Tile Sub-Grid */}
              <div className="grid grid-cols-2 gap-4 flex-1">
                {/* Tile B: Trophy / Memory Spotlight */}
                <Link
                  href="/gallery"
                  className="group relative rounded-3xl overflow-hidden border border-[#7AC143]/30 bg-[#1B211E] min-h-[150px] p-4 flex flex-col justify-end"
                >
                  <Image
                    src={
                      spotlightPhoto?.imageUrl || "/images/gallery/image_1.png"
                    }
                    alt={spotlightPhoto?.title || "Club Trophy Memory"}
                    fill
                    className="object-cover opacity-60 group-hover:scale-105 transition-transform duration-300"
                    sizes="280px"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                  <div className="relative">
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[#ACF771]">
                      <Trophy className="w-3 h-3" />
                      {spotlightPhoto?.year || 2025} Archive
                    </span>
                    <p className="font-[family-name:var(--font-radio-canada)] font-bold text-sm text-white line-clamp-2 mt-0.5">
                      {spotlightPhoto?.title || "Trophy Gallery"}
                    </p>
                  </div>
                </Link>

                {/* Tile C: Club Pulse Numbers */}
                <div className="rounded-3xl bg-[#182914] border border-[#7AC143]/30 p-4 flex flex-col justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#A8F08E]">
                    Club Pulse
                  </span>
                  <div className="flex flex-col gap-2">
                    <div>
                      <p className="font-[family-name:var(--font-source-code-pro)] font-bold text-2xl text-[#ACF771] tabular-nums leading-none">
                        {players.length}+
                      </p>
                      <p className="text-[11px] text-[#C1C9B8]">
                        Active Players
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-white/10">
                      <div>
                        <p className="font-[family-name:var(--font-source-code-pro)] font-bold text-lg text-white tabular-nums leading-none">
                          {upcomingMatches.length}
                        </p>
                        <p className="text-[10px] text-[#C1C9B8]">Fixtures</p>
                      </div>
                      <div className="text-right">
                        <p className="font-[family-name:var(--font-source-code-pro)] font-bold text-lg text-[#7AC143] tabular-nums leading-none">
                          33+
                        </p>
                        <p className="text-[10px] text-[#C1C9B8]">Years</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </StaggerGrid>
        </div>
      </section>

      {/* Featured Players Section */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-14 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#387200] dark:text-[#91DA59]">
              Club Squad Roster
            </span>
            <h2 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase tracking-wide text-3xl sm:text-4xl text-[var(--text-primary)] mt-0.5">
              Meet Our Club Players
            </h2>
          </div>
          <Link
            href="/players"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#135604] dark:text-[#91D87A] hover:underline"
          >
            View Full Squad ({players.length})
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredPlayers.map((player) => (
            <Link
              key={player._id || player.name}
              href="/players"
              className="group rounded-2xl overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#7AC143] transition-all flex flex-col"
            >
              <div className="relative h-56 w-full bg-[#22272A]">
                <Image
                  src={player.photoUrl || "/images/gallery/image_2.png"}
                  alt={player.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                <div className="absolute top-3 left-3 flex gap-2">
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#135604]/90 text-[#A8F08E]">
                    {player.sport}
                  </span>
                  {player.isCaptain && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#ACF771] text-[#183800]">
                      <Award className="w-3 h-3" />
                      Captain
                    </span>
                  )}
                </div>
                <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
                  <div>
                    <h3 className="font-[family-name:var(--font-radio-canada)] font-bold text-lg text-white">
                      {player.name}
                    </h3>
                    <p className="text-xs text-[#C1C9B8]">{player.role}</p>
                  </div>
                  <span className="font-[family-name:var(--font-source-code-pro)] font-bold text-xl text-[#7AC143] tabular-nums">
                    #{player.jerseyNumber}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </StaggerGrid>
      </section>

      {/* Upcoming Match Deadlines Strip */}
      <section className="bg-[var(--bg-surface-low)] border-y border-[var(--border-subtle)] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#387200] dark:text-[#91DA59]">
                Fixtures &amp; Registration
              </span>
              <h2 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase tracking-wide text-3xl sm:text-4xl text-[var(--text-primary)] mt-0.5">
                Upcoming Match Deadlines
              </h2>
            </div>
            <Link
              href="/matches"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#135604] dark:text-[#91D87A] hover:underline"
            >
              Full Schedule &amp; Results
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {upcomingMatches.slice(0, 3).map((m) => (
              <div
                key={m._id || m.title}
                className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 flex flex-col gap-3 justify-between"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#135604] text-white dark:bg-[#2E6F1E] dark:text-[#A8F08E]">
                      {m.sport}
                    </span>
                    <span className="font-[family-name:var(--font-source-code-pro)] text-xs text-[var(--text-muted)]">
                      {new Date(m.matchDate).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                  <h3 className="font-[family-name:var(--font-radio-canada)] font-bold text-lg text-[var(--text-primary)]">
                    vs. {m.opponent}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">{m.title}</p>
                </div>
                <CountdownTimer
                  targetIso={m.deadlineDate}
                  label="Deadline"
                  compact
                />
              </div>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* Interactive Ground Zone Explorer */}
      <GroundExplorer />

      {/* Old Memories Gallery Preview */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-14 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#387200] dark:text-[#91DA59] inline-flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5" />
              Club Archive
            </span>
            <h2 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase tracking-wide text-3xl sm:text-4xl text-[var(--text-primary)] mt-0.5">
              Old Memories &amp; Trophy Moments
            </h2>
          </div>
          <Link
            href="/gallery"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#135604] dark:text-[#91D87A] hover:underline"
          >
            Open Photo Archive ({gallery.length})
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredPhotos.map((item) => (
            <Link
              key={item._id || item.title}
              href="/gallery"
              className="group rounded-2xl overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#7AC143] transition-all"
            >
              <div className="relative h-48 w-full bg-[#22272A]">
                <Image
                  src={item.imageUrl}
                  alt={item.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                  sizes="(max-width: 768px) 100vw, 25vw"
                />
                <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-black/70 text-[#ACF771] font-[family-name:var(--font-source-code-pro)]">
                  {item.year}
                </span>
              </div>
              <div className="p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#387200] dark:text-[#91DA59]">
                  {item.event}
                </p>
                <h3 className="font-[family-name:var(--font-radio-canada)] font-semibold text-sm text-[var(--text-primary)] mt-0.5 line-clamp-1">
                  {item.title}
                </h3>
              </div>
            </Link>
          ))}
        </StaggerGrid>

        {/* Admin Quick Banner */}
        <div className="mt-4 rounded-2xl bg-[#22272A] text-white p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-[#41493C]">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-[#135604] text-[#ACF771] shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-[family-name:var(--font-radio-canada)] font-bold text-lg">
                Club Admin Control Panel
              </h3>
              <p className="text-sm text-[#C1C9B8]">
                Upload old club photos, post upcoming match schedules &amp;
                deadlines, or update player profiles anytime.
              </p>
            </div>
          </div>
          <Link
            href="/admin"
            className="px-5 py-2.5 rounded-full text-sm font-semibold bg-[#7AC143] text-[#183800] hover:bg-[#ACF771] transition-colors shrink-0 min-h-[44px] inline-flex items-center"
          >
            Open Admin Panel
          </Link>
        </div>
      </section>
    </div>
  );
}
