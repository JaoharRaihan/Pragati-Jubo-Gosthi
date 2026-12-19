import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Award,
  Calendar,
  MapPin,
  Shield,
  Trophy,
  UserCheck,
} from "lucide-react";
import { getPlayerById } from "@/lib/data";
import PlayerShareButtons from "@/components/PlayerShareButtons";
import T from "@/components/T";

export const dynamic = "force-dynamic";

const SITE_URL = "https://pragati-jubo-gosthi.vercel.app";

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
      url: `${SITE_URL}/players/${id}`,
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
  const player = await getPlayerById(id);

  if (!player) {
    notFound();
  }

  const joinedYear =
    player.joinedYear || new Date(player.createdAt).getFullYear();
  const yearsActive = Math.max(1, new Date().getFullYear() - joinedYear + 1);

  return (
    <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <Link
          href="/#players"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <T en="Back to Club Squad" bn="ক্লাব স্কোয়াডে ফিরুন" />
        </Link>

        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#7AC143]/15 text-[#387200] dark:text-[#91DA59] border border-[#7AC143]/30">
          <T
            en="Pragati Jubo Gosthi • Official Player Card"
            bn="প্রগতি যুব গোষ্ঠী • অফিসিয়াল খেলোয়াড় কার্ড"
          />
        </span>
      </div>

      {/* Main Player Card */}
      <article className="pjg-card-glow rounded-3xl overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-xl">
        {/* Hero Banner */}
        <div className="relative h-72 sm:h-96 w-full bg-[#161F18]">
          <Image
            src={player.photoUrl || "/images/gallery/image_2.png"}
            alt={player.name}
            fill
            priority
            className="object-cover object-top"
            sizes="(max-width: 768px) 100vw, 896px"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-black/20" />

          {/* Top Badges */}
          <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#7AC143] text-[#183800]">
                {player.sport}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-black/65 text-white border border-white/15">
                {player.ageTrack}
              </span>
              {player.isCaptain && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-400 text-[#183800]">
                  <UserCheck className="w-3.5 h-3.5" />
                  <T en="Captain / Leader" bn="অধিনায়ক / লিডার" />
                </span>
              )}
            </div>

            <div className="px-3.5 py-1.5 rounded-2xl bg-black/75 border border-[#7AC143]/50 font-[family-name:var(--font-source-code-pro)] font-bold text-2xl sm:text-3xl text-[#7AC143] tabular-nums">
              #{player.jerseyNumber}
            </div>
          </div>

          {/* Bottom Name & Role */}
          <div className="absolute bottom-5 left-5 right-5">
            <h1 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase tracking-wide text-3xl sm:text-5xl text-white">
              <T en={player.name} bn={player.nameBn || player.name} />
            </h1>
            <p className="text-sm sm:text-base text-[#D6E2CB] font-medium mt-1">
              <T en={player.role} bn={player.roleBn || player.role} />
            </p>
          </div>
        </div>

        {/* Details Body */}
        <div className="p-5 sm:p-8 flex flex-col gap-6">
          {/* Stat Tiles */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5 text-[#7AC143]" />
                <T en="Matches" bn="ম্যাচ" />
              </p>
              <p className="font-[family-name:var(--font-source-code-pro)] font-bold text-2xl text-[var(--text-primary)] tabular-nums mt-1">
                {player.matchesPlayed}
              </p>
            </div>

            <div className="rounded-2xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#7AC143]" />
                <T en="Joined" bn="যোগদান" />
              </p>
              <p className="font-[family-name:var(--font-source-code-pro)] font-bold text-2xl text-[var(--text-primary)] tabular-nums mt-1">
                {joinedYear}
              </p>
            </div>

            <div className="rounded-2xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-[#7AC143]" />
                <T en="Active" bn="সক্রিয়" />
              </p>
              <p className="font-[family-name:var(--font-source-code-pro)] font-bold text-2xl text-[var(--text-primary)] tabular-nums mt-1">
                {yearsActive}{" "}
                <span className="text-xs font-sans font-semibold text-[var(--text-muted)]">
                  {yearsActive === 1 ? "yr" : "yrs"}
                </span>
              </p>
            </div>

            <div className="rounded-2xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#7AC143]" />
                <T en="Club" bn="ক্লাব" />
              </p>
              <p className="text-xs sm:text-sm font-bold text-[var(--text-primary)] mt-1.5">
                Sandwip • Est. 1993
              </p>
            </div>
          </div>

          {/* Key Highlights */}
          {(player.highlights || player.highlightsBn) && (
            <div className="rounded-2xl bg-[#7AC143]/12 border border-[#7AC143]/35 p-4 flex items-start gap-3">
              <Award className="w-5 h-5 text-[#387200] dark:text-[#91DA59] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#387200] dark:text-[#91DA59]">
                  <T en="Career Highlights" bn="উল্লেখযোগ্য সাফল্য" />
                </p>
                <p className="text-sm sm:text-base font-bold text-[var(--text-primary)] mt-0.5">
                  <T
                    en={player.highlights}
                    bn={player.highlightsBn || player.highlights}
                  />
                </p>
              </div>
            </div>
          )}

          {/* Bio */}
          {player.bio && (
            <div className="rounded-2xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] p-4 sm:p-5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2 flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-[#7AC143]" />
                <T
                  en="Player Bio & Club Contribution"
                  bn="খেলোয়াড় পরিচিতি ও অবদান"
                />
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-primary)] leading-relaxed">
                {player.bio}
              </p>
            </div>
          )}

          {/* Share Section */}
          <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                <T
                  en="Share This Player Profile"
                  bn="এই খেলোয়াড় প্রোফাইল শেয়ার করুন"
                />
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                <T
                  en="Post directly to Facebook with player photo & stats preview."
                  bn="খেলোয়াড়ের ছবি ও তথ্যসহ সরাসরি ফেসবুকে শেয়ার করুন।"
                />
              </p>
            </div>

            <PlayerShareButtons
              playerId={player._id || id}
              playerName={player.name}
              sport={player.sport}
              jerseyNumber={player.jerseyNumber}
              role={player.role}
            />
          </div>
        </div>
      </article>
    </div>
  );
}
