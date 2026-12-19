"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

const SITE_URL = "https://pragatijubogosthi.vercel.app";

interface PlayerShareButtonsProps {
  playerSlug: string;
  playerName: string;
  sport: string;
  jerseyNumber: number;
  role: string;
}

export default function PlayerShareButtons({
  playerSlug,
  playerName,
  sport,
  jerseyNumber,
  role,
}: PlayerShareButtonsProps) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);

  const origin =
    typeof window !== "undefined" && window.location?.origin
      ? window.location.origin
      : SITE_URL;
  const profileUrl = `${origin}/players/${playerSlug}`;
  const shareText = `${playerName} (#${jerseyNumber}) — ${sport} • ${role} | Pragati Jubo Gosthi (Est. 1993)`;

  const fbShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    profileUrl
  )}&quote=${encodeURIComponent(shareText)}`;

  const waShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `${shareText}\n${profileUrl}`
  )}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(profileUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <a
        href={fbShareUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold bg-[#1877F2] text-white hover:bg-[#1464D0] transition-colors shadow-sm"
      >
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className="w-4 h-4"
        >
          <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
        </svg>
        {t("Share on Facebook", "ফেসবুকে শেয়ার করুন")}
      </a>

      <a
        href={waShareUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold bg-[#25D366]/15 text-[#135604] dark:text-[#91DA59] border border-[#25D366]/40 hover:bg-[#25D366]/25 transition-colors"
      >
        <Share2 className="w-3.5 h-3.5" />
        WhatsApp
      </a>

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold bg-[var(--bg-surface-low)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[#7AC143] transition-colors cursor-pointer"
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5 text-[#387200] dark:text-[#91DA59]" />
            {t("Copied!", "কপি হয়েছে!")}
          </>
        ) : (
          <>
            <Copy className="w-3.5 h-3.5 text-[var(--text-muted)]" />
            {t("Copy Link", "লিংক কপি")}
          </>
        )}
      </button>
    </div>
  );
}
