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
  Users,
} from "lucide-react";
import { getApprovedMembers, getMemberById } from "@/lib/data";
import { getMemberSlug } from "@/lib/playerSlug";
import PlayerShareButtons from "@/components/PlayerShareButtons";
import T from "@/components/T";
import type { MemberTier } from "@/lib/types";

export const dynamic = "force-dynamic";

const SITE_URL = "https://pragatijubogosthi.vercel.app";

function getTierLabels(tier: MemberTier): { en: string; bn: string } {
  switch (tier) {
    case "president":
      return { en: "Club President", bn: "ক্লাব সভাপতি" };
    case "advisory":
      return { en: "Advisory Council", bn: "সম্মানিত উপদেষ্টা পরিষদ" };
    case "committee":
      return { en: "Executive Committee", bn: "নির্বাহী কমিটি" };
    default:
      return { en: "Club Member", bn: "ক্লাব সদস্য" };
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const member = await getMemberById(id);

  if (!member) {
    return {
      title: "Member Not Found | Pragati Jubo Gosthi",
    };
  }

  const slug = getMemberSlug(member.fullName, member._id || id);
  const tierLabel = getTierLabels(member.tier).en;
  const title = `${member.fullName} • ${member.designation} | Pragati Jubo Gosthi`;
  const description = `${member.designation} (${tierLabel}) • ${member.membershipType} • Official Leadership & Membership profile of Pragati Jubo Gosthi (Est. 1993), Sandwip.`;
  const ogImage = member.photoUrl?.startsWith("http")
    ? member.photoUrl
    : `${SITE_URL}${member.photoUrl || "/images/gallery/image_5.png"}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/members/${slug}`,
      siteName: "Pragati Jubo Gosthi",
      type: "profile",
      images: [
        {
          url: ogImage,
          width: 800,
          height: 800,
          alt: member.fullName,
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

export default async function MemberProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [member, allMembers] = await Promise.all([
    getMemberById(id),
    getApprovedMembers(),
  ]);

  if (!member) {
    notFound();
  }

  const memberSlug = getMemberSlug(member.fullName, member._id || id);
  const currentIdx = allMembers.findIndex(
    (m) =>
      (m._id || "") === (member._id || id) ||
      getMemberSlug(m.fullName, m._id) === memberSlug
  );
  const prevMember =
    allMembers.length > 1 && currentIdx !== -1
      ? allMembers[(currentIdx - 1 + allMembers.length) % allMembers.length]
      : null;
  const nextMember =
    allMembers.length > 1 && currentIdx !== -1
      ? allMembers[(currentIdx + 1) % allMembers.length]
      : null;

  const joinedYear =
    member.joinedYear || new Date(member.createdAt).getFullYear();
  const yearsActive = Math.max(1, new Date().getFullYear() - joinedYear + 1);
  const tierLabels = getTierLabels(member.tier);
  const watermarkWord = (
    member.fullName.trim().split(/\s+/)[0] ||
    member.serialNo ||
    "MEMBER"
  ).toUpperCase();

  return (
    <div className="flex flex-col pb-16">
      {/* 1. Full-Bleed Deep Green Leadership & Member Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#051C00] via-[#0F4803] to-[#111913] text-white pt-6 pb-16 sm:pt-10 sm:pb-24">
        {/* Giant Watermark */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-x-0 top-6 sm:top-8 flex justify-center overflow-hidden"
        >
          <span className="font-[family-name:var(--font-barlow-condensed)] font-black uppercase tracking-tight text-[18vw] sm:text-[12vw] leading-none text-white/[0.06] whitespace-nowrap">
            {member.serialNo ? `${member.serialNo} ` : ""}
            {watermarkWord}
          </span>
        </div>

        {/* Floating Right-Side Action Rail (Desktop) */}
        <div className="hidden md:flex flex-col fixed right-4 top-1/2 -translate-y-1/2 z-30 rounded-xl overflow-hidden bg-[#0E1610]/95 border border-white/15 shadow-2xl backdrop-blur-md">
          {prevMember && (
            <Link
              href={`/members/${getMemberSlug(prevMember.fullName, prevMember._id)}`}
              title={prevMember.fullName}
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
            href="/members"
            className="p-3 hover:bg-[#135604] text-white transition-colors flex flex-col items-center gap-1 border-b border-white/10 text-[9px] font-bold uppercase tracking-wider"
          >
            <Users className="w-4 h-4 text-[#ACF771]" />
            <span>Roster</span>
          </Link>
          {nextMember && (
            <Link
              href={`/members/${getMemberSlug(nextMember.fullName, nextMember._id)}`}
              title={nextMember.fullName}
              className="p-3 hover:bg-[#135604] text-white transition-colors flex items-center justify-center"
            >
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 flex flex-col gap-8">
          {/* Top Nav Bar */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <Link
              href="/members"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#D6E2CB] hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <T
                en="Back to Committee & Members"
                bn="কমিটি ও সদস্য তালিকায় ফিরুন"
              />
            </Link>

            <div className="flex items-center gap-2 flex-wrap">
              {member.tier === "president" && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-amber-300 to-yellow-500 text-[#183800] shadow">
                  <Crown className="w-3.5 h-3.5" />
                  <T en="Club President" bn="ক্লাব সভাপতি" />
                </span>
              )}
              {member.tier === "advisory" && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-400 text-[#183800]">
                  <Award className="w-3.5 h-3.5" />
                  <T en="Advisory Council" bn="উপদেষ্টা মণ্ডলী" />
                </span>
              )}
              {member.tier === "committee" && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-[#ACF771] text-[#183800]">
                  <Shield className="w-3.5 h-3.5" />
                  <T en="Executive Committee" bn="নির্বাহী কমিটি" />
                </span>
              )}
              {member.tier === "member" && (
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-black/40 border border-[#7AC143]/50 text-[#ACF771]">
                  <T en={tierLabels.en} bn={tierLabels.bn} />
                </span>
              )}
            </div>
          </div>

          {/* Hero Grid: Top Stats + Portrait & Nameplate */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            {/* Left: 3-Stat Strip */}
            <div className="md:col-span-6 flex flex-col gap-6">
              <div className="grid grid-cols-3 gap-4 border-b border-white/15 pb-6">
                <div>
                  <span className="block text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-white/65">
                    <T en="Member ID" bn="সদস্য নং" />
                  </span>
                  <span className="font-[family-name:var(--font-barlow-condensed)] font-black text-3xl sm:text-4xl text-[#ACF771] tabular-nums leading-none mt-1.5 block">
                    {member.serialNo || "PJG"}
                  </span>
                  <span className="text-[10px] text-white/50 uppercase tracking-wider mt-1 block">
                    <T en="Official Serial" bn="অফিসিয়াল সিরিয়াল" />
                  </span>
                </div>

                <div>
                  <span className="block text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-white/65">
                    <T en="Joined" bn="যোগদান" />
                  </span>
                  <span className="font-[family-name:var(--font-barlow-condensed)] font-black text-3xl sm:text-4xl text-[#ACF771] tabular-nums leading-none mt-1.5 block">
                    {joinedYear}
                  </span>
                  <span className="text-[10px] text-white/50 uppercase tracking-wider mt-1 block">
                    <T en="Member Since" bn="সদস্যপদ সাল" />
                  </span>
                </div>

                <div>
                  <span className="block text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-white/65">
                    <T en="Active" bn="সক্রিয়" />
                  </span>
                  <span className="font-[family-name:var(--font-barlow-condensed)] font-black text-3xl sm:text-4xl text-[#ACF771] tabular-nums leading-none mt-1.5 block">
                    {yearsActive}
                  </span>
                  <span className="text-[10px] text-white/50 uppercase tracking-wider mt-1 block">
                    {yearsActive === 1 ? (
                      <T en="Year" bn="বছর" />
                    ) : (
                      <T en="Years" bn="বছর" />
                    )}
                  </span>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#ACF771]">
                  <T
                    en="Pragati Jubo Gosthi • Unity, Service, Progress"
                    bn="প্রগতি যুব গোষ্ঠী • ঐক্য, সেবা, প্রগতি"
                  />
                </p>
                <h1 className="font-[family-name:var(--font-barlow-condensed)] font-black uppercase tracking-wide text-4xl sm:text-5xl text-white leading-tight mt-1">
                  <T
                    en={member.fullName}
                    bn={member.fullNameBn || member.fullName}
                  />
                </h1>
                <p className="text-base sm:text-lg text-[#D6E2CB] font-medium mt-2">
                  <T
                    en={member.designation}
                    bn={member.designationBn || member.designation}
                  />
                </p>
              </div>
            </div>

            {/* Right: Member Portrait + Dark Nameplate */}
            <div className="md:col-span-6 flex justify-center md:justify-end">
              <div className="relative w-72 sm:w-80 h-[340px] sm:h-[390px] rounded-2xl overflow-hidden border border-[#7AC143]/50 shadow-2xl bg-[#0B2A03]">
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#7AC143] via-[#ACF771] to-[#7AC143] z-20" />
                <Image
                  src={member.photoUrl || "/images/gallery/image_5.png"}
                  alt={member.fullName}
                  fill
                  priority
                  className="object-cover object-top"
                  sizes="340px"
                />
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#081009] via-[#081009]/85 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 px-4 py-3.5 text-center">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#ACF771]">
                    <T
                      en={member.designation}
                      bn={member.designationBn || member.designation}
                    />
                  </p>
                  <p className="font-[family-name:var(--font-barlow-condensed)] font-extrabold uppercase text-2xl text-white tracking-wide">
                    <T
                      en={member.fullName}
                      bn={member.fullNameBn || member.fullName}
                    />
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Overlapping Bio Sheet + Personal Details + Share Link */}
      <div className="relative z-20 max-w-5xl mx-auto w-full px-4 sm:px-6 -mt-8">
        <div className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-2xl p-5 sm:p-10 flex flex-col gap-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
            <div className="lg:col-span-8 flex flex-col gap-3">
              <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-[#7AC143]/15 border border-[#7AC143]/35 text-[11px] font-bold uppercase tracking-wider text-[#387200] dark:text-[#91DA59]">
                <Shield className="w-3.5 h-3.5" />
                <T
                  en="Leadership & Membership Profile"
                  bn="নেতৃত্ব ও সদস্য পরিচিতি"
                />
              </div>

              <h2 className="font-[family-name:var(--font-barlow-condensed)] font-extrabold uppercase tracking-wide text-2xl sm:text-3xl text-[var(--text-primary)] leading-tight">
                <T
                  en={`${member.designation} • ${member.fullName}`}
                  bn={`${member.designationBn || member.designation} • ${member.fullNameBn || member.fullName}`}
                />
              </h2>

              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                {member.bio ? (
                  member.bio
                ) : (
                  <T
                    en={`${member.fullName} serves Pragati Jubo Gosthi as ${member.designation} (${member.membershipType}), contributing to club leadership, community unity, and youth sports in Bauria, Sandwip.`}
                    bn={`${member.fullNameBn || member.fullName} প্রগতি যুব গোষ্ঠীর ${member.designationBn || member.designation} হিসেবে দায়িত্ব পালন করছেন এবং বাউরিয়া, সন্দ্বীপে ক্লাবের ঐক্য, সেবা ও ক্রীড়া উন্নয়নে ভূমিকা রাখছেন।`}
                  />
                )}
              </p>
            </div>

            {/* Profile Link & Contact Box */}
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
                  en="Copy this official profile link to share anywhere."
                  bn="যেকোনো জায়গায় শেয়ার করতে অফিসিয়াল প্রোফাইল লিংক কপি করুন।"
                />
              </p>
              <PlayerShareButtons
                playerSlug={memberSlug}
                basePath="members"
                facebookUrl={member.facebookUrl}
                whatsappUrl={member.whatsappUrl}
              />
            </div>
          </div>

          {/* 4-Column Personal Details Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6 border-y border-[var(--border-subtle)] text-center sm:text-left">
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                <T en="Council / Tier" bn="পরিষদ / স্তর" />
              </span>
              <span className="text-base sm:text-lg font-bold text-[var(--text-primary)] mt-1 block">
                <T en={tierLabels.en} bn={tierLabels.bn} />
              </span>
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                <T en="Designation" bn="পদবি" />
              </span>
              <span className="text-base sm:text-lg font-bold text-[var(--text-primary)] mt-1 block">
                <T
                  en={member.designation}
                  bn={member.designationBn || member.designation}
                />
              </span>
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                <T en="Membership Type" bn="সদস্যপদ ধরন" />
              </span>
              <span className="text-base sm:text-lg font-bold text-[var(--text-primary)] mt-1 block">
                {member.membershipType}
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

          {/* Official Recognition Banner */}
          <div className="rounded-xl p-4 sm:p-5 bg-gradient-to-br from-[#0B3502] via-[#135604] to-[#111913] text-white border border-[#7AC143]/35 flex items-center justify-between gap-3">
            <div>
              <span className="block text-[10px] uppercase tracking-wider text-[#ACF771]">
                <T
                  en="Official Club Directory • 2025–2026"
                  bn="অফিসিয়াল ক্লাব ডিরেক্টরি • ২০২৫–২০২৬"
                />
              </span>
              <p className="font-bold text-sm sm:text-base text-white mt-0.5">
                <T
                  en={`${member.fullName} — Verified ${tierLabels.en} of Pragati Jubo Gosthi`}
                  bn={`${member.fullNameBn || member.fullName} — প্রগতি যুব গোষ্ঠীর যাচাইকৃত ${tierLabels.bn}`}
                />
              </p>
            </div>
            <Crown className="w-6 h-6 text-[#ACF771] shrink-0" />
          </div>

          {/* Mobile Prev / Next Member Bar */}
          {(prevMember || nextMember) && (
            <div className="flex md:hidden items-center justify-between gap-3 pt-4 border-t border-[var(--border-subtle)]">
              {prevMember ? (
                <Link
                  href={`/members/${getMemberSlug(prevMember.fullName, prevMember._id)}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)] hover:text-[#387200]"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <T
                    en={prevMember.fullName}
                    bn={prevMember.fullNameBn || prevMember.fullName}
                  />
                </Link>
              ) : (
                <span />
              )}
              {nextMember ? (
                <Link
                  href={`/members/${getMemberSlug(nextMember.fullName, nextMember._id)}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)] hover:text-[#387200]"
                >
                  <T
                    en={nextMember.fullName}
                    bn={nextMember.fullNameBn || nextMember.fullName}
                  />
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
