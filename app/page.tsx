import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Award,
  Calendar,
  Camera,
  MapPin,
  ShieldCheck,
  Users,
} from "lucide-react";
import { getGalleryImages, getMatches, getPlayers } from "@/lib/data";
import CountdownTimer from "@/components/CountdownTimer";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [players, matches, gallery] = await Promise.all([
    getPlayers(),
    getMatches(),
    getGalleryImages(),
  ]);

  const upcomingMatches = matches.filter((m) => m.status === "upcoming");
  const nextMatch = upcomingMatches[0];
  const featuredPlayers = players.slice(0, 3);
  const featuredPhotos = gallery.slice(0, 4);

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#135604] text-white">
        <div className="absolute inset-0 opacity-20">
          <Image
            src="/images/gallery/image_1.png"
            alt="Pragati Jubo Gosthi Turf"
            fill
            className="object-cover"
            priority
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-br from-[#0B3502]/95 via-[#135604]/88 to-[#22272A]/95" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 flex flex-col gap-5">
            <div className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-full bg-white/10 border border-[#7AC143]/50 text-xs font-semibold text-[#ACF771]">
              <span className="w-2 h-2 rounded-full bg-[#7AC143] animate-pulse" />
              EST. 1993 • TURF &amp; HERITAGE
            </div>

            <h1 className="font-[family-name:var(--font-radio-canada)] font-bold text-3xl sm:text-5xl leading-tight tracking-tight text-balance">
              Since 1993, Where Every Generation Plays.
            </h1>

            <p className="text-sm sm:text-base text-[#DEE4DF] max-w-2xl leading-relaxed">
              Welcome to the official hub of{" "}
              <strong className="text-white">Pragati Jubo Gosthi</strong>. Check
              our active squad roster, track upcoming match deadlines in real
              time, and relive decades of neighborhood trophies and memories.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/matches"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold bg-[#7AC143] text-[#183800] hover:bg-[#ACF771] transition-colors"
              >
                <Calendar className="w-4 h-4" />
                View Match Deadlines
              </Link>
              <Link
                href="/players"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold bg-white/10 text-white border border-white/25 hover:bg-white/20 transition-colors"
              >
                <Users className="w-4 h-4" />
                Meet the Squad
              </Link>
            </div>

            {/* Quick Club Stats */}
            <div className="grid grid-cols-3 gap-3 pt-4 max-w-lg">
              <div className="rounded-2xl bg-black/25 border border-white/10 px-4 py-3">
                <p className="font-[family-name:var(--font-source-code-pro)] font-bold text-2xl text-[#ACF771] tabular-nums">
                  {players.length}+
                </p>
                <p className="text-xs text-[#C1C9B8]">Active Players</p>
              </div>
              <div className="rounded-2xl bg-black/25 border border-white/10 px-4 py-3">
                <p className="font-[family-name:var(--font-source-code-pro)] font-bold text-2xl text-[#ACF771] tabular-nums">
                  {upcomingMatches.length}
                </p>
                <p className="text-xs text-[#C1C9B8]">Upcoming Fixtures</p>
              </div>
              <div className="rounded-2xl bg-black/25 border border-white/10 px-4 py-3">
                <p className="font-[family-name:var(--font-source-code-pro)] font-bold text-2xl text-[#ACF771] tabular-nums">
                  33+
                </p>
                <p className="text-xs text-[#C1C9B8]">Years Strong</p>
              </div>
            </div>
          </div>

          {/* Next Match Spotlight Card */}
          <div className="lg:col-span-5">
            {nextMatch ? (
              <div className="rounded-2xl bg-[#22272A]/90 border border-[#7AC143]/40 p-6 shadow-2xl flex flex-col gap-5">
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
                  <h2 className="font-[family-name:var(--font-radio-canada)] font-bold text-2xl text-white mt-1">
                    Pragati XI vs. {nextMatch.opponent}
                  </h2>
                  <p className="text-xs text-[#C1C9B8] mt-1.5 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#7AC143]" />
                    {nextMatch.venue}
                  </p>
                </div>

                <CountdownTimer
                  targetIso={nextMatch.deadlineDate}
                  label="Squad / Registration Deadline"
                />

                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-[#C1C9B8]">
                  <span className="font-[family-name:var(--font-source-code-pro)]">
                    Kickoff:{" "}
                    {new Date(nextMatch.matchDate).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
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
              <div className="rounded-2xl bg-[#22272A]/90 border border-white/15 p-6 text-center">
                <p className="text-sm text-[#C1C9B8]">
                  No upcoming matches scheduled yet. Admins can post one in the
                  Admin Panel.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Featured Players Section */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-14 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#387200] dark:text-[#91DA59]">
              Club Squad Roster
            </span>
            <h2 className="font-[family-name:var(--font-radio-canada)] font-bold text-2xl sm:text-3xl text-[var(--text-primary)] mt-1">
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
        </div>
      </section>

      {/* Upcoming Match Deadlines Strip */}
      <section className="bg-[var(--bg-surface-low)] border-y border-[var(--border-subtle)] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#387200] dark:text-[#91DA59]">
                Fixtures &amp; Registration
              </span>
              <h2 className="font-[family-name:var(--font-radio-canada)] font-bold text-2xl sm:text-3xl text-[var(--text-primary)] mt-1">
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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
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
          </div>
        </div>
      </section>

      {/* Old Memories Gallery Preview */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-14 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#387200] dark:text-[#91DA59] inline-flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5" />
              Club Archive
            </span>
            <h2 className="font-[family-name:var(--font-radio-canada)] font-bold text-2xl sm:text-3xl text-[var(--text-primary)] mt-1">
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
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
        </div>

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
            className="px-5 py-2.5 rounded-full text-sm font-semibold bg-[#7AC143] text-[#183800] hover:bg-[#ACF771] transition-colors shrink-0"
          >
            Open Admin Panel
          </Link>
        </div>
      </section>
    </div>
  );
}
