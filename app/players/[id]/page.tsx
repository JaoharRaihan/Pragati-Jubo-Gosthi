import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Crown,
  Share2,
  Shield,
  Trophy,
  Users,
} from "lucide-react";
import { getPlayerById, getPlayers } from "@/lib/data";
import { getPlayerSlug } from "@/lib/playerSlug";
import CaptainCapIcon from "@/components/CaptainCapIcon";
import PlayerShareButtons from "@/components/PlayerShareButtons";
import T from "@/components/T";

export const revalidate = 60;

const SITE_URL = "https://pragatijubogosthi.vercel.app";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const player = await getPlayerById(id);

  if (!player) {
    return {
      title: "Player Not Found | Pragati Jubo Gosthi",
    };
  }

  const slug = getPlayerSlug(player.name, player._id || id);
  const title = `${player.name} (#${player.jerseyNumber}) • ${player.sport} | Pragati Jubo Gosthi`;
  const description = `${player.role} • ${player.ageTrack} • ${player.matchesPlayed} Matches${
    player.highlights ? ` • ${player.highlights}` : ""
  }. Official player profile of Pragati Jubo Gosthi (Est. 1993), Sandwip.`;
  const ogImage = player.photoUrl?.startsWith("http")
    ? player.photoUrl
    : `${SITE_URL}${player.photoUrl || "/images/gallery/image_2.png"}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/players/${slug}`,
      siteName: "Pragati Jubo Gosthi",
      type: "profile",
      images: [
        {
          url: ogImage,
          width: 800,
          height: 800,
          alt: player.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function PlayerProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [player, allPlayers] = await Promise.all([
    getPlayerById(id),
    getPlayers(),
  ]);

  if (!player) {
    notFound();
  }

  const playerSlug = getPlayerSlug(player.name, player._id || id);
  const currentIdx = allPlayers.findIndex(
    (p) =>
      (p._id || "") === (player._id || id) ||
      getPlayerSlug(p.name, p._id) === playerSlug
  );
  const prevPlayer =
    allPlayers.length > 1 && currentIdx !== -1
      ? allPlayers[(currentIdx - 1 + allPlayers.length) % allPlayers.length]
      : null;
  const nextPlayer =
    allPlayers.length > 1 && currentIdx !== -1
      ? allPlayers[(currentIdx + 1) % allPlayers.length]
      : null;

  const joinedYear =
    player.joinedYear || new Date(player.createdAt).getFullYear();
  const yearsActive = Math.max(1, new Date().getFullYear() - joinedYear + 1);
  const firstWord = player.name.trim().split(/\s+/)[0] || player.name;
  const watermarkWord =
    firstWord.charAt(0).toUpperCase() + firstWord.slice(1).toLowerCase();

  // Split highlights on bullet/pipe or comma+space+letter (never split English "2,140" or Bangla "১০,০০০" numbers)
  const highlightItems = (player.highlights || "")
    .split(/[•|]|,(?=\s+[A-Za-z\u0985-\u09B9\u09DC-\u09DF])/)
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="flex flex-col pb-16">
      {/* 1. Stadium Floodlit Deep Green + Gold Hero */}
      <section className="pjg-vs-wave relative overflow-hidden bg-[#051C00] text-white pt-6 pb-16 sm:pt-10 sm:pb-24">
        <div className="absolute inset-0 bg-gradient-to-br from-[#062408] via-[#0E4014] to-[#091A0D] pointer-events-none" />

        {/* Giant Subtle White Watermark Name + Jersey */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-x-0 top-6 sm:top-8 flex justify-center overflow-hidden"
        >
          <span className="font-[family-name:var(--font-barlow-condensed)] font-black tracking-tight text-[20vw] sm:text-[13vw] leading-none text-white/[0.08] whitespace-nowrap">
            #{player.jerseyNumber}{watermarkWord}
          </span>
        </div>

        {/* Floating Right-Side Action Rail (Desktop) */}
        <div className="hidden md:flex flex-col fixed right-4 top-1/2 -translate-y-1/2 z-30 rounded-xl overflow-hidden bg-[#0E1610]/95 border border-white/15 shadow-2xl backdrop-blur-md">
          {prevPlayer && (
            <Link
              href={`/players/${getPlayerSlug(prevPlayer.name, prevPlayer._id)}`}
              title={prevPlayer.name}
              className="p-3 hover:bg-[#135604] text-white transition-colors flex items-center justify-center border-b border-white/10"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
          )}
          <a
            href="#share-profile"
            className="p-3 hover:bg-[#135604] text-white transition-colors flex flex-col items-center gap-1 border-b border-white/10 text-[9px] font-bold uppercase tracking-wider"
          >
            <Share2 className="w-4 h-4 text-[#ACF771]" />
            <span>Share</span>
          </a>
          <Link
            href="/#players"
            className="p-3 hover:bg-[#135604] text-white transition-colors flex flex-col items-center gap-1 border-b border-white/10 text-[9px] font-bold uppercase tracking-wider"
          >
            <Users className="w-4 h-4 text-[#ACF771]" />
            <span>Squad</span>
          </Link>
          {nextPlayer && (
            <Link
              href={`/players/${getPlayerSlug(nextPlayer.name, nextPlayer._id)}`}
              title={nextPlayer.name}
              className="p-3 hover:bg-[#135604] text-white transition-colors flex items-center justify-center"
            >
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 flex flex-col gap-8">
          {/* Top Nav Bar */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <Link
              href="/#players"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#D6E2CB] hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <T en="Back to Club Squad" bn="ক্লাব স্কোয়াডে ফিরুন" />
            </Link>

            <div className="flex items-center gap-2 flex-wrap">
              {player.isLegend && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-amber-300 to-yellow-500 text-[#183800] shadow">
                  <Crown className="w-3.5 h-3.5" />
                  <T en="Club Legend" bn="ক্লাব কিংবদন্তি" />
                </span>
              )}
              {player.isCaptain && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-400 text-[#183800] shadow">
                  <CaptainCapIcon className="w-4 h-4" />
                  <T en="Captain / Leader" bn="অধিনায়ক / লিডার" />
                </span>
              )}
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-black/45 border border-[#FACC15]/50 text-[#FDE047]">
                {player.sport} • {player.ageTrack}
              </span>
            </div>
          </div>

          {/* Hero Grid: Top Stats + Portrait & Nameplate */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            {/* Left: FCB-style 3-Stat Strip */}
            <div className="md:col-span-6 flex flex-col gap-6">
              <div className="grid grid-cols-3 gap-4 border-b border-white/15 pb-6">
                <div>
                  <span className="block text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-white/65">
                    <T en="Appearances" bn="ম্যাচ" />
                  </span>
                  <span className="font-[family-name:var(--font-barlow-condensed)] font-black text-4xl sm:text-5xl text-[#FDE047] tabular-nums leading-none mt-1 block">
                    {player.matchesPlayed}
                  </span>
                  <span className="text-[10px] text-white/50 uppercase tracking-wider mt-1 block">
                    <T en="Club Matches" bn="ক্লাব ম্যাচ" />
                  </span>
                </div>

                <div>
                  <span className="block text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-white/65">
                    <T en="Joined" bn="যোগদান" />
                  </span>
                  <span className="font-[family-name:var(--font-barlow-condensed)] font-black text-4xl sm:text-5xl text-[#FDE047] tabular-nums leading-none mt-1 block">
                    {joinedYear}
                  </span>
                  <span className="text-[10px] text-white/50 uppercase tracking-wider mt-1 block">
                    <T en="Debut Year" bn="শুরুর বছর" />
                  </span>
                </div>

                <div>
                  <span className="block text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-white/65">
                    <T en="Active" bn="সক্রিয়" />
                  </span>
                  <span className="font-[family-name:var(--font-barlow-condensed)] font-black text-4xl sm:text-5xl text-[#FDE047] tabular-nums leading-none mt-1 block">
                    {yearsActive}
                  </span>
                  <span className="text-[10px] text-white/50 uppercase tracking-wider mt-1 block">
                    {yearsActive === 1 ? (
                      <T en="Season" bn="মৌসুম" />
                    ) : (
                      <T en="Seasons" bn="মৌসুম" />
                    )}
                  </span>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#FDE047]">
                  <T en="Pragati Jubo Gosthi • Est. 1993" bn="প্রগতি যুব গোষ্ঠী • স্থাপিত ১৯৯৩" />
                </p>
                <h1 className="font-[family-name:var(--font-barlow-condensed)] font-black uppercase tracking-wide text-4xl sm:text-6xl text-white leading-none mt-1">
                  <T en={player.name} bn={player.nameBn || player.name} />
                </h1>
                <p className="text-base sm:text-lg text-[#D6E2CB] font-medium mt-2">
                  <T en={player.role} bn={player.roleBn || player.role} />
                </p>
                {player.matchStats &&
                  (player.matchStats.runs > 0 ||
                    player.matchStats.wickets > 0 ||
                    player.matchStats.catches > 0 ||
                    (player.matchStats.runOuts ?? 0) > 0 ||
                    player.matchStats.goals > 0 ||
                    player.matchStats.assists > 0 ||
                    player.matchStats.motm > 0) && (
                    <div className="flex flex-wrap items-center gap-2 mt-4">
                      {player.sport === "Football" ? (
                        <>
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-black/35 border border-[#7AC143]/50 text-[#ACF771]">
                            ⚽ {player.matchStats.goals} <T en="Goals" bn="গোল" />
                          </span>
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-black/35 border border-[#7AC143]/50 text-[#ACF771]">
                            🎯 {player.matchStats.assists} <T en="Assists" bn="অ্যাসিস্ট" />
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-black/35 border border-[#7AC143]/50 text-[#ACF771]">
                            🏏 {player.matchStats.runs} <T en="Runs" bn="রান" />
                          </span>
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-black/35 border border-[#7AC143]/50 text-[#ACF771]">
                            ⚾ {player.matchStats.wickets} <T en="Wickets" bn="উইকেট" />
                          </span>
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-black/35 border border-[#7AC143]/50 text-[#ACF771]">
                            🧤 {player.matchStats.catches} <T en="Catches" bn="ক্যাচ" />
                          </span>
                          {(player.matchStats.runOuts ?? 0) > 0 && (
                            <span className="px-3 py-1 rounded-full text-xs font-bold bg-black/35 border border-[#7AC143]/50 text-[#ACF771]">
                              🏃 {player.matchStats.runOuts} <T en="Run-Outs" bn="রান-আউট" />
                            </span>
                          )}
                        </>
                      )}
                      {player.matchStats.motm > 0 && (
                        <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-400/20 border border-amber-400/50 text-[#FDE047]">
                          🏆 {player.matchStats.motm} MOTM
                        </span>
                      )}
                    </div>
                  )}
              </div>
            </div>

            {/* Right: Player Portrait + Dark Nameplate */}
            <div className="md:col-span-6 flex justify-center md:justify-end">
              <div className="relative w-72 sm:w-80 h-[340px] sm:h-[390px] rounded-2xl overflow-hidden border-2 border-[#FACC15]/80 shadow-2xl bg-[#0B2A03]">
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#FACC15] via-[#FDE047] to-[#FACC15] z-20" />
                <Image
                  src={player.photoUrl || "/images/gallery/image_2.png"}
                  alt={player.name}
                  fill
                  priority
                  className="object-cover object-top"
                  sizes="340px"
                />
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#081009] via-[#081009]/85 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 px-4 py-3.5 text-center">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#ACF771]">
                    <T en={player.role} bn={player.roleBn || player.role} />
                  </p>
                  <p className="font-[family-name:var(--font-barlow-condensed)] font-extrabold uppercase text-2xl text-[#FDE047] tracking-wide">
                    <span className="text-[#FDE047] mr-1.5">
                      #{player.jerseyNumber}
                    </span>
                    <T en={player.name} bn={player.nameBn || player.name} />
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FCB-Style Overlapping Bio Sheet + Personal Details + Honours */}
      <div className="relative z-20 max-w-6xl mx-auto w-full px-4 sm:px-6 -mt-8">
        <div className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-2xl p-5 sm:p-10 flex flex-col gap-8">
          {/* Clean Full-Width Bio + Contact Card (Single Hero Image Above) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
            <div className="lg:col-span-8 flex flex-col gap-3">
              <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-[#7AC143]/15 border border-[#7AC143]/35 text-[11px] font-bold uppercase tracking-wider text-[#387200] dark:text-[#91DA59]">
                <Shield className="w-3.5 h-3.5" />
                <T en="Player Biography" bn="খেলোয়াড় পরিচিতি" />
              </div>

              <h2 className="font-[family-name:var(--font-barlow-condensed)] font-extrabold uppercase tracking-wide text-2xl sm:text-3xl text-[var(--text-primary)] leading-tight">
                <T
                  en={`${player.role} • #${player.jerseyNumber} ${player.name}`}
                  bn={`${player.roleBn || player.role} • #${player.jerseyNumber} ${player.nameBn || player.name}`}
                />
              </h2>

              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                {player.bio ? (
                  player.bio
                ) : (
                  <T
                    en={`${player.name} represents Pragati Jubo Gosthi in ${player.sport} (${player.ageTrack}), bringing dedication and team spirit to our Sandwip squad.`}
                    bn={`${player.nameBn || player.name} প্রগতি যুব গোষ্ঠীর হয়ে ${player.sport} দলে নিয়মিত খেলছেন এবং দলের অন্যতম নির্ভরযোগ্য সদস্য।`}
                  />
                )}
              </p>
            </div>

            {/* Profile Link & Player Contact Box */}
            <div
              id="share-profile"
              className="lg:col-span-4 rounded-2xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] p-5 flex flex-col gap-3"
            >
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                <Share2 className="w-3.5 h-3.5 text-[#7AC143]" />
                <T
                  en="Profile Link & Contact"
                  bn="প্রোফাইল লিংক ও যোগাযোগ"
                />
              </span>
              <p className="text-xs text-[var(--text-muted)]">
                <T
                  en="Copy this player's official link or connect directly."
                  bn="অফিসিয়াল প্রোফাইল লিংক কপি করুন অথবা সরাসরি যোগাযোগ করুন।"
                />
              </p>
              <PlayerShareButtons
                playerSlug={playerSlug}
                facebookUrl={player.facebookUrl}
                whatsappUrl={player.whatsappUrl}
              />
            </div>
          </div>

          {/* 4-Column Personal Details Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6 border-y border-[var(--border-subtle)] text-center sm:text-left">
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                <T en="Primary Sport" bn="মূল খেলা" />
              </span>
              <span className="text-base sm:text-lg font-bold text-[var(--text-primary)] mt-1 block">
                {player.sport}
              </span>
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                <T en="Age Division" bn="বয়স বিভাগ" />
              </span>
              <span className="text-base sm:text-lg font-bold text-[var(--text-primary)] mt-1 block">
                {player.ageTrack}
              </span>
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                <T en="Member Since" bn="যোগদান সাল" />
              </span>
              <span className="text-base sm:text-lg font-bold text-[var(--text-primary)] mt-1 block">
                {joinedYear}
              </span>
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                <T en="Home Club" bn="ক্লাব" />
              </span>
              <span className="text-base sm:text-lg font-bold text-[var(--text-primary)] mt-1 block">
                Sandwip • Est. 1993
              </span>
            </div>
          </div>

          {/* Career Stats (Manual Base + Auto-Updated from Match Scorecards) */}
          {player.matchStats && (
            <div className="flex flex-col gap-4 pb-6 border-b border-[var(--border-subtle)]">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h3 className="font-[family-name:var(--font-barlow-condensed)] font-extrabold uppercase tracking-wider text-2xl text-[var(--text-primary)]">
                  <T
                    en="Career Stats & Match Contributions"
                    bn="ক্যারিয়ার পরিসংখ্যান ও ম্যাচ রেকর্ড"
                  />
                </h3>
                <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#7AC143]/15 text-[#387200] dark:text-[#91DA59] border border-[#7AC143]/30">
                  <T
                    en={`${player.matchStats.matches} Total Match(es)`}
                    bn={`${player.matchStats.matches}টি মোট ম্যাচ`}
                  />
                </span>
              </div>

              <div
                className={`grid grid-cols-2 ${
                  player.sport === "Football" ? "sm:grid-cols-3" : "sm:grid-cols-5"
                } gap-3`}
              >
                {player.sport === "Football" ? (
                  <>
                    <div className="rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] p-3.5 text-center">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                        <T en="Goals" bn="গোল" />
                      </span>
                      <span className="font-[family-name:var(--font-barlow-condensed)] font-black text-3xl text-[#135604] dark:text-[#ACF771] tabular-nums">
                        {player.matchStats.goals}
                      </span>
                    </div>
                    <div className="rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] p-3.5 text-center">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                        <T en="Assists" bn="অ্যাসিস্ট" />
                      </span>
                      <span className="font-[family-name:var(--font-barlow-condensed)] font-black text-3xl text-[#135604] dark:text-[#ACF771] tabular-nums">
                        {player.matchStats.assists}
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] p-3.5 text-center">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                        <T en="Runs" bn="রান" />
                      </span>
                      <span className="font-[family-name:var(--font-barlow-condensed)] font-black text-3xl text-[#135604] dark:text-[#ACF771] tabular-nums">
                        {player.matchStats.runs}
                      </span>
                    </div>
                    <div className="rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] p-3.5 text-center">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                        <T en="Wickets" bn="উইকেট" />
                      </span>
                      <span className="font-[family-name:var(--font-barlow-condensed)] font-black text-3xl text-[#135604] dark:text-[#ACF771] tabular-nums">
                        {player.matchStats.wickets}
                      </span>
                    </div>
                    <div className="rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] p-3.5 text-center">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                        <T en="Catches" bn="ক্যাচ" />
                      </span>
                      <span className="font-[family-name:var(--font-barlow-condensed)] font-black text-3xl text-[#135604] dark:text-[#ACF771] tabular-nums">
                        {player.matchStats.catches}
                      </span>
                    </div>
                    <div className="rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] p-3.5 text-center">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                        <T en="Run-Outs" bn="রান-আউট" />
                      </span>
                      <span className="font-[family-name:var(--font-barlow-condensed)] font-black text-3xl text-[#135604] dark:text-[#ACF771] tabular-nums">
                        {player.matchStats.runOuts ?? 0}
                      </span>
                    </div>
                  </>
                )}
                <div className="rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] p-3.5 text-center">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    <T en="MOTM 🏆" bn="ম্যাচ সেরা 🏆" />
                  </span>
                  <span className="font-[family-name:var(--font-barlow-condensed)] font-black text-3xl text-amber-500 tabular-nums">
                    {player.matchStats.motm}
                  </span>
                </div>
              </div>

              <p className="text-[11px] text-[var(--text-muted)]">
                <T
                  en="Career totals combine historical stats entered by Club Admin and all live/completed matches scored on the website."
                  bn="ক্যারিয়ার পরিসংখ্যান ক্লাব অ্যাডমিনের যুক্ত পূর্বের রেকর্ড এবং ওয়েবসাইটের লাইভ/সম্পন্ন ম্যাচগুলোর সমন্বয়ে স্বয়ংক্রিয়ভাবে আপডেট হয়।"
                />
              </p>

              {player.matchStats.recentMatches.length > 0 && (
                <div className="rounded-2xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] p-3.5 flex flex-col gap-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    <T en="Recent Match Log" bn="সাম্প্রতিক ম্যাচের রেকর্ড" />
                  </p>
                  {player.matchStats.recentMatches.slice(0, 5).map((rm) => (
                    <div
                      key={rm.matchId}
                      className="flex items-center justify-between gap-2 text-xs py-1.5 border-b border-[var(--border-subtle)]/50 last:border-b-0"
                    >
                      <div className="min-w-0">
                        <span className="font-semibold text-[var(--text-primary)] truncate block">
                          vs {rm.opponent} {rm.isMotm ? "🏆" : ""}
                        </span>
                        <span className="text-[10px] text-[var(--text-muted)]">
                          {rm.title} •{" "}
                          {new Date(rm.matchDate).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                      <span className="font-[family-name:var(--font-source-code-pro)] font-bold text-[#387200] dark:text-[#ACF771] shrink-0">
                        {rm.sport === "Football"
                          ? `${rm.goals || 0}G • ${rm.assists || 0}A`
                          : `${rm.runs || 0}R • ${rm.wickets || 0}W • ${rm.catches || 0}C`}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* HONOURS & HIGHLIGHTS Strip (FCB-Style Dark Cards) */}
          <div className="flex flex-col gap-4">
            <h3 className="font-[family-name:var(--font-barlow-condensed)] font-extrabold uppercase tracking-wider text-2xl text-center text-[var(--text-primary)]">
              <T en="Honours & Highlights" bn="সম্মাননা ও সাফল্য" />
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {highlightItems.length > 0 ? (
                highlightItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl p-4 bg-gradient-to-br from-[#0B3502] via-[#135604] to-[#111913] text-white border border-[#7AC143]/35 flex items-center justify-between gap-3"
                  >
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-[#ACF771]">
                        <T en="Pragati Jubo Gosthi" bn="প্রগতি যুব গোষ্ঠী" />
                      </span>
                      <p className="font-bold text-sm sm:text-base text-white mt-0.5">
                        {item}
                      </p>
                    </div>
                    <Trophy className="w-6 h-6 text-[#ACF771] shrink-0" />
                  </div>
                ))
              ) : (
                <div className="sm:col-span-2 lg:col-span-3 rounded-xl p-4 bg-gradient-to-br from-[#0B3502] via-[#135604] to-[#111913] text-white border border-[#7AC143]/35 flex items-center justify-between gap-3">
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-[#ACF771]">
                      <T en="Active Club Squad" bn="সক্রিয় ক্লাব স্কোয়াড" />
                    </span>
                    <p className="font-bold text-base text-white mt-0.5">
                      <T
                        en={`${player.matchesPlayed} Official Appearances for Pragati Jubo Gosthi`}
                        bn={`প্রগতি যুব গোষ্ঠীর হয়ে ${player.matchesPlayed}টি অফিসিয়াল ম্যাচ`}
                      />
                    </p>
                  </div>
                  <Award className="w-6 h-6 text-[#ACF771] shrink-0" />
                </div>
              )}
            </div>
          </div>

          {/* Mobile Prev / Next Player Bar */}
          {(prevPlayer || nextPlayer) && (
            <div className="flex md:hidden items-center justify-between gap-3 pt-4 border-t border-[var(--border-subtle)]">
              {prevPlayer ? (
                <Link
                  href={`/players/${getPlayerSlug(prevPlayer.name, prevPlayer._id)}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)] hover:text-[#387200]"
                >
                  <ArrowLeft className="w-4 h-4" />
                  {prevPlayer.name}
                </Link>
              ) : (
                <span />
              )}
              {nextPlayer ? (
                <Link
                  href={`/players/${getPlayerSlug(nextPlayer.name, nextPlayer._id)}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)] hover:text-[#387200]"
                >
                  {nextPlayer.name}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <span />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
