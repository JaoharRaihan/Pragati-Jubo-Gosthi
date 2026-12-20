import Link from "next/link";
import Image from "next/image";
import { Calendar, ExternalLink, MapPin, Star, UserPlus, Users } from "lucide-react";
import {
  getApprovedMembers,
  // getFacebookPosts, // Hidden until Social & Live Updates is resumed
  getFields,
  getGalleryImages,
  getMatches,
  getPlayers,
  getSquadBanner,
} from "@/lib/data";
import CountdownTimer from "@/components/CountdownTimer";
import MatchesClient from "@/components/MatchesClient";
import PlayersClient from "@/components/PlayersClient";
import GalleryClient from "@/components/GalleryClient";
import HeritageTimeline from "@/components/HeritageTimeline";
import GroundExplorer from "@/components/GroundExplorer";
import ClubMembersSection from "@/components/ClubMembersSection";
import CoursesSection from "@/components/CoursesSection";
// import FacebookHub from "@/components/FacebookHub"; // Hidden until Social & Live Updates is resumed
import HeroVideo from "@/components/HeroVideo";
import TeamLogo from "@/components/TeamLogo";
import T from "@/components/T";

export const revalidate = 30;

export default async function HomePage() {
  const [players, matches, gallery, members, fields, squadBanner] =
    await Promise.all([
      getPlayers(),
      getMatches(),
      getGalleryImages(),
      getApprovedMembers(),
      getFields(),
      getSquadBanner(),
    ]);

  const upcomingMatches = matches.filter((m) => m.status === "upcoming");
  const liveMatch = matches.find((m) => m.status === "live");
  const nextMatch = liveMatch || upcomingMatches[0];

  return (
    <div className="flex flex-col">
      {/* Clean, Mobile-First Hero */}
      <section className="relative overflow-hidden bg-[#0B3502] text-white">
        <div className="absolute inset-0 opacity-100">
          <HeroVideo />
        </div>
        <div className="absolute inset-0 bg-gradient-to-br from-[#082901]/75 via-[#0F4803]/75 to-[#161F18]/78" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-7 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
          <div className="lg:col-span-7 flex flex-col gap-4 sm:gap-5">
            <span className="inline-flex items-center justify-center gap-1.5 self-start px-3 py-1 rounded-full bg-black/35 border border-[#FACC15]/50 text-[10px] sm:text-xs font-semibold text-[#FDE047] font-[family-name:var(--font-source-code-pro)]">
              <span className="inline-flex items-center gap-0.5 text-[#FACC15]">
                <Star className="w-3 h-3 fill-[#FACC15]" />
                <Star className="w-3 h-3 fill-[#FACC15]" />
                <Star className="w-3 h-3 fill-[#FACC15]" />
              </span>
              <span>
                <T
                  en="EST. 1993 • SOCIETY SPORTS CLUB"
                  bn="প্রতিষ্ঠিত ১৯৯৩ • সামাজিক ক্রীড়া সংঘ"
                />
              </span>
              <span className="inline-flex items-center gap-0.5 text-[#FACC15]">
                <Star className="w-3 h-3 fill-[#FACC15]" />
                <Star className="w-3 h-3 fill-[#FACC15]" />
                <Star className="w-3 h-3 fill-[#FACC15]" />
              </span>
            </span>

            <h1 className="font-[family-name:var(--font-barlow-condensed)] font-extrabold uppercase text-3xl sm:text-6xl leading-[1.04] tracking-tight text-white">
              <T en="Pragati Jubo Gosthi" bn="প্রগতি যুব গোষ্ঠী" />
            </h1>

            <p className="text-sm sm:text-lg text-[#E4EAE5] max-w-xl leading-relaxed">
              <T
                en="Where every generation plays — check upcoming match deadlines, our squad players, and old club memories all in one place."
                bn="যেখানে প্রতিটি প্রজন্ম খেলে — আসন্ন খেলার সময়সীমা, আমাদের খেলোয়াড়দের তালিকা এবং ক্লাবের পুরোনো স্মৃতি একসাথে দেখুন।"
              />
            </p>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5 sm:gap-3 pt-1">
              <a
                href="#matches"
                className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-5 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-semibold bg-[#7AC143] text-[#183800] hover:bg-[#ACF771] transition-colors min-h-[42px]"
              >
                <Calendar className="w-4 h-4 shrink-0" />
                <T en="Match Deadlines" bn="খেলার সময়সীমা" />
              </a>
              <a
                href="#players"
                className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-5 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-semibold bg-white/10 text-white border border-white/25 hover:bg-white/20 transition-colors min-h-[42px]"
              >
                <Users className="w-4 h-4 shrink-0" />
                <T
                  en={`Squad (${players.length})`}
                  bn={`খেলোয়াড় (${players.length})`}
                />
              </a>
              <a
                href="#members"
                className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-5 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-bold bg-[#FACC15] text-[#183800] hover:bg-[#FDE047] transition-colors min-h-[42px] shadow-md"
              >
                <UserPlus className="w-4 h-4 shrink-0" />
                <T en="Become a Member" bn="সদস্য হোন" />
              </a>
              <a
                href="https://www.facebook.com/profile.php?id=61597828701159"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-5 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-semibold bg-white/10 text-white border border-white/25 hover:bg-[#1877F2] hover:border-[#1877F2] transition-colors min-h-[42px]"
              >
                <ExternalLink className="w-4 h-4 shrink-0" />
                <T en="Facebook Page" bn="ফেসবুক পেজ" />
              </a>
            </div>
          </div>

          {/* Single Clean Next Match Card */}
          <div className="lg:col-span-5">
            {nextMatch ? (
              <div className="pjg-card-glow rounded-3xl bg-[#22272A]/95 border border-[#FACC15]/45 p-6 shadow-2xl flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  {nextMatch.status === "live" ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-600 text-white">
                      <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                      <T en="LIVE MATCH" bn="সরাসরি লাইভ" />
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#7AC143] text-[#183800]">
                      <T en="Next Match" bn="পরবর্তী খেলা" />
                    </span>
                  )}
                  <span className="font-[family-name:var(--font-source-code-pro)] text-xs text-[#A8F08E]">
                    {nextMatch.sport}
                  </span>
                </div>

                <div>
                  <p className="text-xs uppercase tracking-wider text-[#C1C9B8]">
                    <T
                      en={nextMatch.title}
                      bn={nextMatch.titleBn || nextMatch.title}
                    />
                  </p>
                  <div className="pjg-vs-wave relative overflow-hidden mt-2.5 grid grid-cols-[1fr_auto_1fr] items-center gap-2.5 rounded-2xl bg-gradient-to-br from-[#07260D] via-[#0B3314] to-[#081E12] border border-[#4ADE80]/55 p-3.5 shadow-lg">
                    <div className="relative z-10 flex flex-col items-center text-center gap-1.5 min-w-0">
                      <TeamLogo name="Pragati Jubo Gosthi" isHome size="md" />
                      <span className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase text-base sm:text-lg leading-tight text-white line-clamp-2">
                        <T en="Pragati Jubo Gosthi" bn="প্রগতি যুব গোষ্ঠী" />
                      </span>
                    </div>

                    <span className="relative z-10 w-9 h-9 rounded-full bg-[#135604] text-white font-[family-name:var(--font-barlow-condensed)] font-black text-xs tracking-wider flex items-center justify-center shrink-0 border border-[#7AC143]/80 shadow-[0_0_16px_rgba(122,193,67,0.45)]">
                      VS
                    </span>

                    <div className="relative z-10 flex flex-col items-center text-center gap-1.5 min-w-0">
                      <TeamLogo
                        name={nextMatch.opponent}
                        logoUrl={nextMatch.opponentLogoUrl}
                        size="md"
                      />
                      <span className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase text-base sm:text-lg leading-tight text-white line-clamp-2">
                        <T
                          en={nextMatch.opponent}
                          bn={nextMatch.opponentBn || nextMatch.opponent}
                        />
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-[#C1C9B8] mt-1 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#7AC143]" />
                    {nextMatch.venue}
                  </p>
                </div>

                {nextMatch.status === "live" ? (
                  <div className="rounded-2xl bg-black/40 border border-white/10 p-3.5 flex flex-col gap-2">
                    <div className="flex items-center justify-between text-sm font-bold text-white">
                      <span>Pragati Jubo Gosthi</span>
                      <span className="font-[family-name:var(--font-source-code-pro)] text-[#ACF771] tabular-nums">
                        {nextMatch.teamScore || "—"}{" "}
                        {nextMatch.teamOvers ? `(${nextMatch.teamOvers})` : ""}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm font-bold text-white">
                      <span>{nextMatch.opponent}</span>
                      <span className="font-[family-name:var(--font-source-code-pro)] tabular-nums">
                        {nextMatch.opponentScore || "—"}{" "}
                        {nextMatch.opponentOvers
                          ? `(${nextMatch.opponentOvers})`
                          : ""}
                      </span>
                    </div>
                    {nextMatch.liveNote && (
                      <p className="text-xs text-[#ACF771] pt-1 border-t border-white/10">
                        {nextMatch.liveNote}
                      </p>
                    )}
                  </div>
                ) : (
                  <CountdownTimer
                    targetIso={nextMatch.matchDate}
                    label="Match Starts In"
                    labelBn="খেলা শুরু হতে বাকি"
                  />
                )}

                {nextMatch._id && (
                  <Link
                    href={`/matches/${nextMatch._id}`}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold bg-[#7AC143] text-[#183800] hover:bg-[#ACF771] transition-colors"
                  >
                    <T
                      en={
                        nextMatch.status === "live"
                          ? "Watch Live Scorecard →"
                          : "View Match Center →"
                      }
                      bn={
                        nextMatch.status === "live"
                          ? "লাইভ স্কোরকার্ড দেখুন →"
                          : "ম্যাচের বিস্তারিত দেখুন →"
                      }
                    />
                  </Link>
                )}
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
      </section>

      {/* 1. Matches & Deadlines */}
      <section
        id="matches"
        className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-14 flex flex-col gap-5 sm:gap-6"
      >
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#B47B00] dark:text-[#FACC15]">
            <T en="Schedule & Deadlines" bn="সময়সূচী ও শেষ তারিখ" />
          </span>
          <h2 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase tracking-wide text-3xl sm:text-4xl text-[var(--text-primary)] mt-0.5">
            <T en="Matches & Results" bn="খেলা ও ফলাফল" />
          </h2>
        </div>

        <MatchesClient matches={matches} seeMoreHref="/matches" />
      </section>

      {/* 2. Club Players */}
      <section
        id="players"
        className="border-t border-[var(--border-subtle)]/60 py-8 sm:py-14"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col gap-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#B47B00] dark:text-[#FACC15]">
              <T en="Club Squad" bn="ক্লাব স্কোয়াড" />
            </span>
            <h2 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase tracking-wide text-3xl sm:text-4xl text-[var(--text-primary)] mt-0.5">
              <T en="Our Players" bn="আমাদের খেলোয়াড়" />
            </h2>
          </div>

          <PlayersClient
            players={players}
            squadBanner={squadBanner}
            seeMoreHref="/players"
          />
        </div>
      </section>

      {/* 3. President, Committee & Club Members (Separate from Players) */}
      <section
        id="members"
        className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-14"
      >
        <ClubMembersSection members={members} seeMoreHref="/members" />
      </section>

      {/* 4. Old Memories & Heritage */}
      <section
        id="gallery"
        className="border-t border-[var(--border-subtle)]/60 py-8 sm:py-14"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col gap-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#B47B00] dark:text-[#FACC15]">
              <T en="Club Archive" bn="ক্লাব আর্কাইভ" />
            </span>
            <h2 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase tracking-wide text-3xl sm:text-4xl text-[var(--text-primary)] mt-0.5">
              <T en="Old Memories & Trophies" bn="পুরোনো স্মৃতি ও ট্রফি" />
            </h2>
          </div>

          <HeritageTimeline />
          <GalleryClient images={gallery} seeMoreHref="/gallery" />
        </div>
      </section>

      {/* 4. Ground Zones & Timings */}
      <div
        id="grounds"
        className="border-t border-[var(--border-subtle)]/60"
      >
        <GroundExplorer fields={fields} seeMoreHref="/grounds" />
      </div>

      {/* 5. Free Online Coaching & Courses */}
      <section
        id="courses"
        className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-14 border-t border-[var(--border-subtle)]/60"
      >
        <CoursesSection seeMoreHref="/courses" />
      </section>

      {/* 6. Pragati on Facebook (Hidden for future work)
      <section
        id="facebook"
        className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-12 sm:py-16 border-t border-[var(--border-subtle)]/60"
      >
        <FacebookHub posts={facebookPosts} />
      </section>
      */}

      {/* Subtle Admin Link Card */}
      <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 pb-12">
        <div className="pjg-card-glow rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6 flex items-center justify-between gap-4 flex-wrap">
          <div>
            <p className="font-semibold text-sm sm:text-base text-[var(--text-primary)]">
              <T
                en="Club Admin Control Panel"
                bn="ক্লাব অ্যাডমিন কন্ট্রোল প্যানেল"
              />
            </p>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">
              <T
                en="Are you a club admin? Post matches, players, committee, or old photos."
                bn="আপনি কি ক্লাব অ্যাডমিন? খেলা, খেলোয়াড়, কমিটি বা পুরোনো ছবি পোস্ট করুন।"
              />
            </p>
          </div>
          <Link
            href="/admin"
            className="px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold bg-[#135604] text-white hover:bg-[#0B3502] transition-colors shrink-0"
          >
            <T en="Open Admin Control" bn="অ্যাডমিন প্যানেল খুলুন" />
          </Link>
        </div>
      </div>
    </div>
  );
}
