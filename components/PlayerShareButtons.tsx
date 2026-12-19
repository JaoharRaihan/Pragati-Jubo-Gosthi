"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, MessageCircle } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

const SITE_URL = "https://pragatijubogosthi.vercel.app";

interface PlayerShareButtonsProps {
  playerSlug: string;
  basePath?: "players" | "members";
  facebookUrl?: string;
  whatsappUrl?: string;
}

function normalizeWhatsAppHref(raw?: string): string | null {
  const val = (raw || "").trim();
  if (!val) return null;
  if (/^https?:\/\//i.test(val)) return val;
  const digits = val.replace(/[^\d]/g, "");
  if (!digits) return null;
  // Normalize Bangladeshi local 01... numbers to 8801...
  const intl = digits.startsWith("0") ? `88${digits}` : digits;
  return `https://wa.me/${intl}`;
}

export default function PlayerShareButtons({
  playerSlug,
  basePath = "players",
  facebookUrl,
  whatsappUrl,
}: PlayerShareButtonsProps) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);

  const origin =
    typeof window !== "undefined" && window.location?.origin
      ? window.location.origin
      : SITE_URL;
  const profileUrl = `${origin}/${basePath}/${playerSlug}`;

  const fbHref =
    facebookUrl && /^https?:\/\//i.test(facebookUrl.trim())
      ? facebookUrl.trim()
      : null;
  const waHref = normalizeWhatsAppHref(whatsappUrl);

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
    <div className="flex flex-wrap items-center gap-2.5">
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold bg-[var(--bg-surface-low)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[#7AC143] transition-colors cursor-pointer"
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5 text-[#387200] dark:text-[#91DA59]" />
            {t("Copied!", "কপি হয়েছে!")}
          </>
        ) : (
          <>
            <Copy className="w-3.5 h-3.5 text-[var(--text-muted)]" />
            {t("Copy Profile Link", "প্রোফাইল লিংক কপি করুন")}
          </>
        )}
      </button>

      {fbHref && (
        <a
          href={fbHref}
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
          {t("Facebook Profile", "ফেসবুক প্রোফাইল")}
          <ExternalLink className="w-3 h-3 opacity-80" />
        </a>
      )}

      {waHref && (
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold bg-[#25D366]/15 text-[#135604] dark:text-[#91DA59] border border-[#25D366]/40 hover:bg-[#25D366]/25 transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          WhatsApp
          <ExternalLink className="w-3 h-3 opacity-80" />
        </a>
      )}
    </div>
  );
}
