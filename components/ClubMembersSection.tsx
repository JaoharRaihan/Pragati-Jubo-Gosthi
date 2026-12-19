"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  Crown,
  Shield,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import type { ClubMember } from "@/lib/types";
import { compressImageFile, formatBytes } from "@/lib/compressImage";
import { useLanguage } from "./LanguageProvider";

export default function ClubMembersSection({
  members,
  seeMoreHref,
  showAllDefault = false,
}: {
  members: ClubMember[];
  seeMoreHref?: string;
  showAllDefault?: boolean;
}) {
  const { t } = useLanguage();
  const [joinOpen, setJoinOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<ClubMember | null>(null);
  const [showAllAdvisory, setShowAllAdvisory] = useState(showAllDefault);
  const [showAllCommittee, setShowAllCommittee] = useState(showAllDefault);
  const [showAllMembers, setShowAllMembers] = useState(showAllDefault);
  const [rosterView, setRosterView] = useState<"table" | "cards">(
    showAllDefault ? "table" : "cards"
  );
  const INITIAL_COMMITTEE_LIMIT = 3;
  const INITIAL_MEMBER_LIMIT = 4;

  // Join form fields matching the official সদস্য ফরম
  const [fullName, setFullName] = useState("");
  const [fatherOrHusbandName, setFatherOrHusbandName] = useState("");
  const [motherName, setMotherName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [nidNumber, setNidNumber] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [permanentAddress, setPermanentAddress] = useState("");
  const [presentAddress, setPresentAddress] = useState("");
  const [membershipType, setMembershipType] = useState<
    "Lifetime Member (আজীবন সদস্য)" | "General Member (সাধারণ সদস্য)"
  >("Lifetime Member (আজীবন সদস্য)");
  const [agreed, setAgreed] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>("");
  const [compressInfo, setCompressInfo] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const presidents = members.filter((m) => m.tier === "president");
  const advisory = members.filter((m) => m.tier === "advisory");
  const committee = members.filter((m) => m.tier === "committee");
  const clubMembers = members.filter((m) => m.tier === "member");
  const visibleAdvisory = showAllAdvisory
    ? advisory
    : advisory.slice(0, INITIAL_COMMITTEE_LIMIT);
  const visibleCommittee = showAllCommittee
    ? committee
    : committee.slice(0, INITIAL_COMMITTEE_LIMIT);
  const visibleMembers = showAllMembers
    ? clubMembers
    : clubMembers.slice(0, INITIAL_MEMBER_LIMIT);

  const handleSelectPhoto = async (file: File | null) => {
    if (!file) {
      setPhotoFile(null);
      setPhotoPreview("");
      setCompressInfo("");
      return;
    }
    const res = await compressImageFile(file, {
      maxDimension: 800,
      quality: 0.78,
    });
    setPhotoFile(res.file);
    setPhotoPreview(URL.createObjectURL(res.file));
    setCompressInfo(
      `Compressed: ${formatBytes(res.originalBytes)} → ${formatBytes(res.compressedBytes)}`
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreed) {
      setSubmitMsg({
        type: "err",
        text: "Please accept the club declaration (অঙ্গীকার) before submitting.",
      });
      return;
    }
    setSubmitting(true);
    setSubmitMsg(null);
    try {
      let photoUrl = "/images/gallery/image_5.png";
      if (photoFile) {
        const fd = new FormData();
        fd.append("file", photoFile);
        const upRes = await fetch("/api/upload/public", {
          method: "POST",
          body: fd,
        });
        if (!upRes.ok) {
          const err = await upRes.json();
          throw new Error(err.error || "Photo upload failed");
        }
        const uploaded = await upRes.json();
        photoUrl = uploaded.url;
      }

      const res = await fetch("/api/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          fatherOrHusbandName,
          motherName,
          dateOfBirth,
          nidNumber,
          mobileNumber,
          permanentAddress,
          presentAddress,
          membershipType,
          feeAmount:
            membershipType === "Lifetime Member (আজীবন সদস্য)" ? "500" : "200",
          photoUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Submission failed");

      setSubmitMsg({
        type: "ok",
        text: "Application submitted! Once approved by our Admin, your profile will appear in the Club Members directory.",
      });
      setFullName("");
      setFatherOrHusbandName("");
      setMotherName("");
      setDateOfBirth("");
      setNidNumber("");
      setMobileNumber("");
      setPermanentAddress("");
      setPresentAddress("");
      setPhotoFile(null);
      setCompressInfo("");
      setAgreed(false);
    } catch (err) {
      setSubmitMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to submit form.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-10">
      {/* Header + Join CTA */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#387200] dark:text-[#91DA59]">
            {t(
              "Leadership & Membership • Unity, Service, Progress",
              "নেতৃত্ব ও সদস্যপদ • ঐক্য, সেবা, প্রগতি"
            )}
          </span>
          <h2 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase tracking-wide text-3xl sm:text-4xl text-[var(--text-primary)] mt-0.5">
            {t(
              "President, Committee & Club Members",
              "সভাপতি, কমিটি ও ক্লাব সদস্যবৃন্দ"
            )}
          </h2>
          <p className="text-sm text-[var(--text-muted)] mt-1 max-w-2xl">
            {t(
              "Official club leadership and approved members of Pragati Jubo Gosthi (separate from match-day players).",
              "প্রগতি যুব গোষ্ঠীর অফিসিয়াল নেতৃত্ব ও অনুমোদিত সদস্যবৃন্দ (খেলোয়াড়দের তালিকা থেকে আলাদা)।"
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setJoinOpen(true);
            setSubmitMsg(null);
          }}
          className="inline-flex items-center gap-2 self-start px-5 py-3 rounded-full text-sm font-semibold bg-[#135604] text-white hover:bg-[#2E6F1E] transition-colors cursor-pointer min-h-[44px] shadow-md"
        >
          <UserPlus className="w-4 h-4 text-[#ACF771]" />
          {t("Become a Member", "ক্লাবের সদস্য হোন")}
        </button>
      </div>

      {/* Dedicated Become a Member Invitation Card */}
      <div className="pjg-card-glow rounded-3xl bg-gradient-to-r from-[#135604] to-[#22272A] text-white p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 border border-[#7AC143]/40">
        <div className="flex flex-col gap-1.5 max-w-xl">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#ACF771]">
            {t("Official Membership • Est. 1993", "অফিসিয়াল সদস্যপদ • প্রতিষ্ঠিত ১৯৯৩")}
          </span>
          <h3 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase tracking-wide text-2xl sm:text-3xl">
            {t(
              "Become a Member of Pragati Jubo Gosthi",
              "প্রগতি যুব গোষ্ঠীর সদস্য হোন"
            )}
          </h3>
          <p className="text-xs sm:text-sm text-[#DEE4DF] leading-relaxed">
            {t(
              "Fill out the official membership form (সদস্য ফরম). Your application goes directly to our Club Admin for review and appears under Club Members once approved.",
              "অফিসিয়াল সদস্য ফরম পূরণ করুন। আপনার আবেদন সরাসরি অ্যাডমিন প্যানেলে জমা হবে এবং অনুমোদনের পর ক্লাব সদস্য তালিকায় যুক্ত হবে।"
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setJoinOpen(true);
            setSubmitMsg(null);
          }}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold bg-[#7AC143] text-[#183800] hover:bg-[#ACF771] transition-colors cursor-pointer shrink-0 min-h-[44px]"
        >
          <UserPlus className="w-4 h-4" />
          {t("Open Membership Form", "সদস্য ফরম খুলুন")}
        </button>
      </div>

      {/* Official View Mode Toggle on /members */}
      {showAllDefault && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4">
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10 rounded-full overflow-hidden border border-[#7AC143]/60 shrink-0">
              <Image
                src="/icon.jpg"
                alt="Pragati Jubo Gosthi"
                fill
                className="object-cover"
                sizes="40px"
              />
            </div>
            <div>
              <p className="font-bold text-sm text-[var(--text-primary)]">
                {t(
                  "Pragati Jubo Gosthi • Official 2025–2026 Roster",
                  "প্রগতি যুবগোষ্ঠী • অফিসিয়াল ২০২৫–২০২৬ তালিকা"
                )}
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                {t(
                  "Moulovi Bazar, Bauria, Sandwip, Chattogram • Est. 1993",
                  "মৌলভীবাজার, বাউরিয়া, সন্দ্বীপ, চট্টগ্রাম • স্থাপিত ১৯৯৩"
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-full bg-[var(--bg-surface-low)] border border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => setRosterView("table")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                rosterView === "table"
                  ? "bg-[#135604] text-white"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              {t("Official Roster", "অফিসিয়াল তালিকা")}
            </button>
            <button
              type="button"
              onClick={() => setRosterView("cards")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                rosterView === "cards"
                  ? "bg-[#135604] text-white"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              {t("Photo Cards", "ছবি কার্ড")}
            </button>
          </div>
        </div>
      )}

      {/* Official Letterhead Roster Tables (when on /members in table mode) */}
      {showAllDefault && rosterView === "table" ? (
        <div className="flex flex-col gap-8">
          {/* Sheet 1: Executive Committee 2025-2026 */}
          <div className="rounded-3xl overflow-hidden bg-[var(--bg-surface)] border-2 border-[#135604]/50 shadow-xl">
            <div className="bg-gradient-to-r from-[#0B3502] via-[#135604] to-[#1D6B08] text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="relative w-14 h-14 rounded-full overflow-hidden border-2 border-[#ACF771] shrink-0 bg-white">
                  <Image
                    src="/icon.jpg"
                    alt="Pragati Jubo Gosthi"
                    fill
                    className="object-cover"
                    sizes="56px"
                  />
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-[#ACF771] tracking-wider">
                    {t("Service • Unity • Progress", "সেবা • ঐক্য • প্রগতি")}
                  </p>
                  <h3 className="font-[family-name:var(--font-barlow-condensed)] font-black uppercase text-2xl sm:text-3xl tracking-wide">
                    {t("Executive Committee: 2025–2026", "নির্বাহী কমিটি: ২০২৫-২০২৬")}
                  </h3>
                  <p className="text-xs text-[#D6E2CB]">
                    {t(
                      "Moulovi Bazar, Bauria, Sandwip, Chattogram • Est. 1993",
                      "ঠিকানা: মৌলভীবাজার, বাউরিয়া, সন্দ্বীপ, চট্টগ্রাম।"
                    )}
                  </p>
                </div>
              </div>
              <div className="text-xs bg-black/30 border border-white/15 rounded-xl px-3.5 py-2.5 text-[#D6E2CB] space-y-0.5">
                <p>
                  <strong className="text-[#ACF771]">
                    {t("Committee Term:", "কমিটির মেয়াদ:")}
                  </strong>{" "}
                  {t("2 Years", "২ বছর")}
                </p>
                <p>
                  <strong className="text-[#ACF771]">
                    {t("Approved Date:", "অনুমোদনের তারিখ:")}
                  </strong>{" "}
                  {t("10/01/2025", "১০/০১/২০২৫ ইং")}
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-[var(--bg-surface-low)] border-b border-[var(--border-subtle)] text-[11px] sm:text-xs uppercase tracking-wider text-[var(--text-muted)]">
                    <th className="py-2.5 px-2.5 sm:px-4 w-12 sm:w-16 whitespace-nowrap">{t("SL", "ক্র: নং")}</th>
                    <th className="py-2.5 px-2 sm:px-3 w-12 sm:w-16 whitespace-nowrap">{t("Photo", "ছবি")}</th>
                    <th className="py-2.5 px-2.5 sm:px-4">{t("Designation", "পদবি")}</th>
                    <th className="py-2.5 px-2.5 sm:px-4">{t("Name", "নাম")}</th>
                  </tr>
                </thead>
                <tbody>
                  {[...presidents, ...committee].map((m, idx) => (
                    <tr
                      key={m._id || m.fullName}
                      onClick={() => setSelectedMember(m)}
                      className="border-b border-[var(--border-subtle)]/70 hover:bg-[#7AC143]/10 transition-colors cursor-pointer"
                    >
                      <td className="py-2.5 px-2.5 sm:px-4 font-[family-name:var(--font-source-code-pro)] font-bold text-[#387200] dark:text-[#91DA59] whitespace-nowrap">
                        {String(idx + 1).padStart(2, "0")}
                      </td>
                      <td className="py-2 px-2 sm:px-3">
                        <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden border border-[#7AC143]/60 bg-[#22272A]">
                          <Image
                            src={m.photoUrl}
                            alt={m.fullName}
                            fill
                            className="object-cover object-top"
                            sizes="40px"
                          />
                        </div>
                      </td>
                      <td className="py-2.5 px-2.5 sm:px-4 font-semibold text-[var(--text-primary)]">
                        {t(m.designation, m.designationBn || m.designation)}
                      </td>
                      <td className="py-2.5 px-2.5 sm:px-4 font-bold text-[var(--text-primary)]">
                        {t(m.fullName, m.fullNameBn || m.fullName)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Sheet 2: Respected Advisory Council */}
          {advisory.length > 0 && (
            <div className="rounded-3xl overflow-hidden bg-[var(--bg-surface)] border-2 border-amber-500/50 shadow-xl">
              <div className="bg-gradient-to-r from-[#0B3502] via-[#135604] to-[#1D6B08] text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="relative w-14 h-14 rounded-full overflow-hidden border-2 border-amber-400 shrink-0 bg-white">
                    <Image
                      src="/icon.jpg"
                      alt="Pragati Jubo Gosthi"
                      fill
                      className="object-cover"
                      sizes="56px"
                    />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-amber-300 tracking-wider">
                      {t("Service • Unity • Progress", "সেবা • ঐক্য • প্রগতি")}
                    </p>
                    <h3 className="font-[family-name:var(--font-barlow-condensed)] font-black uppercase text-2xl sm:text-3xl tracking-wide">
                      {t("Respected Advisory Council", "সম্মানিত উপদেষ্টা মণ্ডলী")}
                    </h3>
                    <p className="text-xs text-[#D6E2CB]">
                      {t(
                        "Moulovi Bazar, Bauria, Sandwip, Chattogram • Est. 1993",
                        "ঠিকানা: মৌলভীবাজার, বাউরিয়া, সন্দ্বীপ, চট্টগ্রাম।"
                      )}
                    </p>
                  </div>
                </div>
                <span className="self-start sm:self-center px-3.5 py-1.5 rounded-full text-xs font-bold bg-amber-400 text-[#183800]">
                  {t(
                    `${advisory.length} Respected Advisors`,
                    `${advisory.length}জন সম্মানিত উপদেষ্টা`
                  )}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-[var(--bg-surface-low)] border-b border-[var(--border-subtle)] text-[11px] sm:text-xs uppercase tracking-wider text-[var(--text-muted)]">
                      <th className="py-2.5 px-2.5 sm:px-4 w-12 sm:w-16 whitespace-nowrap">{t("SL", "ক্রমিক")}</th>
                      <th className="py-2.5 px-2 sm:px-3 w-12 sm:w-16 whitespace-nowrap">{t("Photo", "ছবি")}</th>
                      <th className="py-2.5 px-2.5 sm:px-4">{t("Designation", "পদবি")}</th>
                      <th className="py-2.5 px-2.5 sm:px-4">{t("Name", "নাম")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {advisory.map((m, idx) => (
                      <tr
                        key={m._id || m.fullName}
                        onClick={() => setSelectedMember(m)}
                        className="border-b border-[var(--border-subtle)]/70 hover:bg-amber-400/10 transition-colors cursor-pointer"
                      >
                        <td className="py-2.5 px-2.5 sm:px-4 font-[family-name:var(--font-source-code-pro)] font-bold text-amber-600 dark:text-amber-400 whitespace-nowrap">
                          {String(idx + 1).padStart(2, "0")}
                        </td>
                        <td className="py-2 px-2 sm:px-3">
                          <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden border border-amber-400/70 bg-[#22272A]">
                            <Image
                              src={m.photoUrl}
                              alt={m.fullName}
                              fill
                              className="object-cover object-top"
                              sizes="40px"
                            />
                          </div>
                        </td>
                        <td className="py-2.5 px-2.5 sm:px-4 font-semibold text-[var(--text-primary)]">
                          {t(m.designation, m.designationBn || m.designation)}
                        </td>
                        <td className="py-2.5 px-2.5 sm:px-4 font-bold text-[var(--text-primary)]">
                          {t(m.fullName, m.fullNameBn || m.fullName)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ) : (
        <>
          {/* 1. Club President */}
      {presidents.length > 0 && (
        <div className="flex flex-col gap-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#387200] dark:text-[#91DA59] flex items-center gap-1.5">
            <Crown className="w-4 h-4 text-[#7AC143]" />
            {t("Club President (সভাপতি)", "ক্লাব সভাপতি")}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {presidents.map((m) => (
              <button
                key={m._id || m.fullName}
                type="button"
                onClick={() => setSelectedMember(m)}
                className="pjg-card-glow text-left rounded-3xl bg-[var(--bg-surface)] border-2 border-[#7AC143]/60 hover:border-[#135604] p-5 flex items-center gap-4 transition-all cursor-pointer"
              >
                <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border-2 border-[#7AC143]/70 shrink-0 bg-[#22272A]">
                  <Image
                    src={m.photoUrl}
                    alt={m.fullName}
                    fill
                    className="object-cover object-top"
                    sizes="96px"
                  />
                </div>
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#135604] text-[#ACF771]">
                    <Crown className="w-3 h-3" />
                    {t(m.designation, m.designationBn || m.designation)}
                  </span>
                  <h4 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase tracking-wide text-2xl text-[var(--text-primary)] mt-1 truncate">
                    {t(m.fullName, m.fullNameBn || m.fullName)}
                  </h4>
                  <p className="text-xs text-[var(--text-muted)]">
                    {m.membershipType} • {m.serialNo} •{" "}
                    {m.joinedYear || new Date(m.createdAt).getFullYear()}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 2. Respected Advisory Council */}
      {advisory.length > 0 && (
        <div className="flex flex-col gap-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#387200] dark:text-[#91DA59] flex items-center gap-1.5">
            <Award className="w-4 h-4 text-amber-500" />
            {t(
              "Respected Advisory Council (সম্মানিত উপদেষ্টা পরিষদ)",
              "সম্মানিত উপদেষ্টা পরিষদ"
            )}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleAdvisory.map((m) => (
              <button
                key={m._id || m.fullName}
                type="button"
                onClick={() => setSelectedMember(m)}
                className="pjg-card-glow text-left rounded-2xl bg-[var(--bg-surface)] border border-amber-400/50 hover:border-[#7AC143] p-4 flex items-center gap-4 transition-all cursor-pointer"
              >
                <div className="relative w-16 h-16 rounded-2xl overflow-hidden border-2 border-amber-400/70 shrink-0 bg-[#22272A]">
                  <Image
                    src={m.photoUrl}
                    alt={m.fullName}
                    fill
                    className="object-cover object-top"
                    sizes="64px"
                  />
                </div>
                <div className="min-w-0">
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-400 text-[#183800]">
                    {t(m.designation, m.designationBn || m.designation)}
                  </span>
                  <h4 className="font-[family-name:var(--font-radio-canada)] font-bold text-base text-[var(--text-primary)] mt-1 truncate">
                    {t(m.fullName, m.fullNameBn || m.fullName)}
                  </h4>
                  <p className="text-[11px] text-[var(--text-muted)] truncate">
                    {m.serialNo} •{" "}
                    {m.joinedYear || new Date(m.createdAt).getFullYear()}
                  </p>
                </div>
              </button>
            ))}
          </div>

          {advisory.length > INITIAL_COMMITTEE_LIMIT && (
            <div className="flex justify-center pt-1">
              {seeMoreHref ? (
                <Link
                  href={seeMoreHref}
                  className="px-6 py-2.5 rounded-full text-sm font-semibold bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#7AC143] text-[var(--text-primary)] transition-colors"
                >
                  {t(
                    `See More Advisory Council (${advisory.length - INITIAL_COMMITTEE_LIMIT} more) →`,
                    `আরও উপদেষ্টা দেখুন (${advisory.length - INITIAL_COMMITTEE_LIMIT}জন) →`
                  )}
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowAllAdvisory((v) => !v)}
                  className="px-6 py-2.5 rounded-full text-sm font-semibold bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#7AC143] text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  {showAllAdvisory
                    ? t("Show Less", "কম দেখুন")
                    : t(
                        `See More Advisory Council (${advisory.length - INITIAL_COMMITTEE_LIMIT} more)`,
                        `আরও উপদেষ্টা দেখুন (${advisory.length - INITIAL_COMMITTEE_LIMIT}জন)`
                      )}
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* 3. Executive Committee */}
      {committee.length > 0 && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#387200] dark:text-[#91DA59] flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-[#7AC143]" />
              {t(
                "Executive Committee (2025–2026)",
                "নির্বাহী কমিটি (২০২৫–২০২৬)"
              )}
            </h3>
            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-[var(--text-muted)]">
              {t(
                "Term: 2 Years • Approved: 10/01/2025",
                "মেয়াদ: ২ বছর • অনুমোদনের তারিখ: ১০/০১/২০২৫ ইং"
              )}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleCommittee.map((m) => (
              <button
                key={m._id || m.fullName}
                type="button"
                onClick={() => setSelectedMember(m)}
                className="pjg-card-glow text-left rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#7AC143] p-4 flex items-center gap-4 transition-all cursor-pointer"
              >
                <div className="relative w-16 h-16 rounded-2xl overflow-hidden border border-[#7AC143]/60 shrink-0 bg-[#22272A]">
                  <Image
                    src={m.photoUrl}
                    alt={m.fullName}
                    fill
                    className="object-cover object-top"
                    sizes="64px"
                  />
                </div>
                <div className="min-w-0">
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#135604] text-[#ACF771]">
                    {t(m.designation, m.designationBn || m.designation)}
                  </span>
                  <h4 className="font-[family-name:var(--font-radio-canada)] font-bold text-base text-[var(--text-primary)] mt-1 truncate">
                    {t(m.fullName, m.fullNameBn || m.fullName)}
                  </h4>
                  <p className="text-[11px] text-[var(--text-muted)] truncate">
                    {m.serialNo} •{" "}
                    {m.joinedYear || new Date(m.createdAt).getFullYear()}
                  </p>
                </div>
              </button>
            ))}
          </div>

          {committee.length > INITIAL_COMMITTEE_LIMIT && (
            <div className="flex justify-center pt-1">
              {seeMoreHref ? (
                <Link
                  href={seeMoreHref}
                  className="px-6 py-2.5 rounded-full text-sm font-semibold bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#7AC143] text-[var(--text-primary)] transition-colors"
                >
                  {t(
                    `See More Committee (${committee.length - INITIAL_COMMITTEE_LIMIT} more) →`,
                    `আরও কমিটি দেখুন (${committee.length - INITIAL_COMMITTEE_LIMIT}জন) →`
                  )}
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowAllCommittee((v) => !v)}
                  className="px-6 py-2.5 rounded-full text-sm font-semibold bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#7AC143] text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  {showAllCommittee
                    ? t("Show Less", "কম দেখুন")
                    : t(
                        `See More Committee (${committee.length - INITIAL_COMMITTEE_LIMIT} more)`,
                        `আরও কমিটি দেখুন (${committee.length - INITIAL_COMMITTEE_LIMIT}জন)`
                      )}
                </button>
              )}
            </div>
          )}
        </div>
      )}
        </>
      )}

      {/* 3. Approved Club Members */}
      <div className="flex flex-col gap-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#387200] dark:text-[#91DA59] flex items-center gap-1.5">
          <Users className="w-4 h-4 text-[#7AC143]" />
          {t(
            `Club Members (${clubMembers.length})`,
            `ক্লাব সদস্যবৃন্দ (${clubMembers.length})`
          )}
        </h3>
        {clubMembers.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">
            No general members listed yet. Use the Join Club form to apply!
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {visibleMembers.map((m) => (
              <button
                key={m._id || m.fullName}
                type="button"
                onClick={() => setSelectedMember(m)}
                className="pjg-card-glow text-left rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#7AC143] p-4 flex items-center gap-3.5 transition-all cursor-pointer"
              >
                <div className="relative w-14 h-14 rounded-xl overflow-hidden border border-[var(--border-subtle)] shrink-0 bg-[#22272A]">
                  <Image
                    src={m.photoUrl}
                    alt={m.fullName}
                    fill
                    className="object-cover object-top"
                    sizes="56px"
                  />
                </div>
                <div className="min-w-0">
                  <h4 className="font-[family-name:var(--font-radio-canada)] font-bold text-sm text-[var(--text-primary)] truncate">
                    {t(m.fullName, m.fullNameBn || m.fullName)}
                  </h4>
                  <p className="text-[11px] font-semibold text-[#387200] dark:text-[#91DA59] truncate">
                    {t(m.designation, m.designationBn || m.designation)}
                  </p>
                  <p className="font-[family-name:var(--font-source-code-pro)] text-[10px] text-[var(--text-muted)]">
                    {m.serialNo} •{" "}
                    {m.joinedYear || new Date(m.createdAt).getFullYear()}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}

        {clubMembers.length > INITIAL_MEMBER_LIMIT && (
          <div className="flex justify-center pt-2">
            {seeMoreHref ? (
              <Link
                href={seeMoreHref}
                className="px-6 py-2.5 rounded-full text-sm font-semibold bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#7AC143] text-[var(--text-primary)] transition-colors"
              >
                {t(
                  `See More Members (${clubMembers.length - INITIAL_MEMBER_LIMIT} more) →`,
                  `আরও সদস্য দেখুন (${clubMembers.length - INITIAL_MEMBER_LIMIT}জন) →`
                )}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setShowAllMembers((v) => !v)}
                className="px-6 py-2.5 rounded-full text-sm font-semibold bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#7AC143] text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                {showAllMembers
                  ? t("Show Less", "কম দেখুন")
                  : t(
                      `See More Members (${clubMembers.length - INITIAL_MEMBER_LIMIT} more)`,
                      `আরও সদস্য দেখুন (${clubMembers.length - INITIAL_MEMBER_LIMIT}জন)`
                    )}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Member Photo Modal */}
      {selectedMember && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedMember(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl overflow-hidden bg-[var(--bg-surface)] border-2 border-[#7AC143]/60 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-80 sm:h-96 w-full bg-[#111512]">
              <Image
                src={selectedMember.photoUrl}
                alt={selectedMember.fullName}
                fill
                className="object-contain"
                sizes="512px"
              />
              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                aria-label="Close member photo"
                className="absolute top-3 right-3 p-2.5 rounded-full bg-black/60 text-white hover:bg-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 flex flex-col gap-1">
              <span className="inline-block self-start px-3 py-0.5 rounded-full text-xs font-semibold bg-[#135604] text-[#ACF771]">
                {selectedMember.designation}
              </span>
              <h3 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase text-2xl text-[var(--text-primary)] mt-1">
                {selectedMember.fullName}
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                {selectedMember.membershipType} • {selectedMember.serialNo} •{" "}
                {selectedMember.joinedYear ||
                  new Date(selectedMember.createdAt).getFullYear()}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Join Club Modal (সদস্য ফরম) */}
      {joinOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setJoinOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-3xl bg-[var(--bg-surface)] border-2 border-[#7AC143]/50 p-6 sm:p-8 shadow-2xl my-8 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#387200] dark:text-[#91DA59]">
                  Pragati Jubo Gosthi • Est. 1993
                </span>
                <h3 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase text-2xl sm:text-3xl text-[var(--text-primary)]">
                  Club Membership Form (সদস্য ফরম)
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Moulovi Bazar, Kuchiamora, Bauria, Sandwip, Chattagram
                </p>
              </div>
              <button
                type="button"
                onClick={() => setJoinOpen(false)}
                aria-label="Close form"
                className="p-2 rounded-full bg-[var(--bg-surface-low)] text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
              {submitMsg && (
                <div
                  className={`px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 ${
                    submitMsg.type === "ok"
                      ? "bg-[#ACF771] text-[#183800]"
                      : "bg-[#FFDAD6] text-[#93000A]"
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  {submitMsg.text}
                </div>
              )}

              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#135604] dark:text-[#91D87A]">
                  {t("1. Personal Information", "১. ব্যক্তিগত তথ্য")}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder={t("Full Name (পূর্ণ নাম) *", "পূর্ণ নাম *")}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder={t(
                    "Father's / Husband's Name (পিতা/স্বামীর নাম) *",
                    "পিতা/স্বামীর নাম *"
                  )}
                  value={fatherOrHusbandName}
                  onChange={(e) => setFatherOrHusbandName(e.target.value)}
                  className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder={t("Mother's Name (মাতার নাম) *", "মাতার নাম *")}
                  value={motherName}
                  onChange={(e) => setMotherName(e.target.value)}
                  className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder={t(
                    "Date of Birth (e.g. 18/11/2001) *",
                    "জন্ম তারিখ (যেমন: ১৮/১১/২০০১) *"
                  )}
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder={t("NID Number (জাতীয় পরিচয়পত্র নং) *", "জাতীয় পরিচয়পত্র নং *")}
                  value={nidNumber}
                  onChange={(e) => setNidNumber(e.target.value)}
                  className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
                />
                <input
                  type="tel"
                  required
                  placeholder={t("Mobile Number (মোবাইল নম্বর) *", "মোবাইল নম্বর *")}
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
                />
              </div>

              <input
                type="text"
                required
                placeholder={t("Permanent Address (স্থায়ী ঠিকানা) *", "স্থায়ী ঠিকানা *")}
                value={permanentAddress}
                onChange={(e) => setPermanentAddress(e.target.value)}
                className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
              />

              <input
                type="text"
                required
                placeholder={t("Present Address (বর্তমান ঠিকানা) *", "বর্তমান ঠিকানা *")}
                value={presentAddress}
                onChange={(e) => setPresentAddress(e.target.value)}
                className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
              />

              <span className="text-xs font-bold uppercase tracking-wider text-[#135604] dark:text-[#91D87A] pt-1">
                {t("2. Membership Type & Photo", "২. সদস্যের ধরন ও ছবি")}
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                <select
                  value={membershipType}
                  onChange={(e) =>
                    setMembershipType(
                      e.target.value as
                        | "Lifetime Member (আজীবন সদস্য)"
                        | "General Member (সাধারণ সদস্য)"
                    )
                  }
                  className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] text-sm"
                >
                  <option value="Lifetime Member (আজীবন সদস্য)">
                    Lifetime Member (আজীবন সদস্য) — 500/-
                  </option>
                  <option value="General Member (সাধারণ সদস্য)">
                    General Member (সাধারণ সদস্য)
                  </option>
                </select>

                <div className="flex items-center gap-3">
                  {photoPreview && (
                    <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-[#7AC143] shrink-0">
                      <Image
                        src={photoPreview}
                        alt="Photo preview"
                        fill
                        className="object-cover object-top"
                      />
                    </div>
                  )}
                  <label className="flex flex-col gap-1 text-xs font-semibold text-[var(--text-muted)] min-w-0">
                    {t("Passport Photo (auto-compressed)", "পাসপোর্ট ছবি (অটো-কমপ্রেসড)")}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        handleSelectPhoto(e.target.files?.[0] || null)
                      }
                      className="text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-[#7AC143] file:text-[#183800]"
                    />
                    {compressInfo && (
                      <span className="text-[11px] text-[#135604] dark:text-[#91D87A]">
                        {compressInfo}
                      </span>
                    )}
                  </label>
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-[var(--text-muted)] bg-[var(--bg-surface-low)] p-3 rounded-xl">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-0.5"
                />
                <span>
                  আমি সজ্ঞানে ঘোষণা করছি যে, উপরে প্রদত্ত সকল তথ্য সত্য ও নির্ভুল। আমি প্রগতি যুব গোষ্ঠীর গঠনতন্ত্র, নিয়ম-শৃঙ্খলা ও সকল ক্রীড়া ও সামাজিক কার্যক্রম নিষ্ঠার সাথে মেনে চলার অঙ্গীকার করছি।
                </span>
              </label>

              <p className="text-[11px] text-[var(--text-muted)]">
                Note: Your NID, mobile number, and address are kept private and
                only visible to Club Admins.
              </p>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-full text-sm font-semibold bg-[#135604] text-white hover:bg-[#2E6F1E] disabled:opacity-60 cursor-pointer"
              >
                {submitting
                  ? "Submitting Application..."
                  : "Submit Membership Form"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
