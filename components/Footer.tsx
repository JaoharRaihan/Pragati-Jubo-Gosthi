"use client";

import Link from "next/link";
import Image from "next/image";
import { useLanguage } from "./LanguageProvider";

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="bg-[#22272A] text-[#ECF2ED] border-t border-[#41493C]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10 rounded-full overflow-hidden border-2 border-[#7AC143]">
              <Image
                src="/images/crest.jpg"
                alt="Pragati Jubo Gosthi Crest"
                fill
                className="object-cover"
                sizes="40px"
              />
            </div>
            <div>
              <p className="font-[family-name:var(--font-radio-canada)] font-bold text-lg">
                {t("Pragati Jubo Gosthi", "প্রগতি যুব গোষ্ঠী")}
              </p>
              <p className="font-[family-name:var(--font-source-code-pro)] text-xs text-[#91DA59]">
                {t("EST. 1993 • TURF & HERITAGE", "প্রতিষ্ঠিত ১৯৯৩ • ক্রীড়া ও ঐতিহ্য")}
              </p>
            </div>
          </div>
          <p className="text-sm text-[#C1C9B8] leading-relaxed">
            {t(
              "Youth Unity, Social Progress — Unity, Service, Progress since 1993.",
              "যুব ঐক্য, সামাজিক প্রগতি — ১৯৯৩ সাল থেকে ঐক্য, সেবা ও প্রগতি।"
            )}
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="font-[family-name:var(--font-radio-canada)] font-semibold text-sm uppercase tracking-wider text-[#91DA59]">
            {t("Club Hub", "ক্লাব মেনু")}
          </h3>
          <div className="grid grid-cols-2 gap-2 text-sm text-[#C1C9B8]">
            <Link href="/" className="hover:text-white transition-colors">
              {t("Home", "হোম")}
            </Link>
            <Link href="/#players" className="hover:text-white transition-colors">
              {t("Squad Roster", "খেলোয়াড়")}
            </Link>
            <Link href="/#matches" className="hover:text-white transition-colors">
              {t("Match Deadlines", "খেলার সময়সূচী")}
            </Link>
            <Link href="/#gallery" className="hover:text-white transition-colors">
              {t("Old Memories", "পুরোনো স্মৃতি")}
            </Link>
            <Link href="/#members" className="hover:text-white transition-colors">
              {t("Committee", "কমিটি")}
            </Link>
            <Link href="/admin" className="hover:text-white transition-colors">
              {t("Admin Control", "অ্যাডমিন")}
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="font-[family-name:var(--font-radio-canada)] font-semibold text-sm uppercase tracking-wider text-[#91DA59]">
            {t("Club Address", "ক্লাবের ঠিকানা")}
          </h3>
          <p className="text-sm text-[#C1C9B8]">
            {t(
              "Moulovi Bazar, Kuchiamora, Bauria, Sandwip, Chattagram",
              "মৌলভী বাজার, কুচিয়ামোড়া, বাউরিয়া, সন্দ্বীপ, চট্টগ্রাম"
            )}
          </p>
          <p className="font-[family-name:var(--font-source-code-pro)] text-xs text-[#A8F08E]">
            {t(
              "Est. 1993 • Open Daily: 06:00 AM – 10:00 PM",
              "প্রতিষ্ঠিত ১৯৯৩ • প্রতিদিন: সকাল ৬টা – রাত ১০টা"
            )}
          </p>
          <a
            href="https://www.facebook.com/profile.php?id=61597828701159"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-[#ACF771] hover:underline self-start mt-1"
          >
            {t("Official Facebook Page ↗", "অফিসিয়াল ফেসবুক পেজ ↗")}
          </a>
        </div>
      </div>

      {/* Hometown Gift & Dedication from Riza • Binary Club */}
      <div className="border-t border-[#343B37] bg-[#191E1B] px-4 sm:px-6 py-6">
        <div className="max-w-7xl mx-auto rounded-2xl bg-gradient-to-r from-[#0B3502]/60 via-[#135604]/35 to-[#22272A] border border-[#7AC143]/30 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <a
              href="https://binary-poets.github.io/"
              target="_blank"
              rel="noopener noreferrer"
              className="relative w-12 h-12 rounded-xl overflow-hidden bg-white/95 border border-[#7AC143]/50 shrink-0 p-1 hover:scale-105 transition-transform"
              title="Binary Club"
            >
              <Image
                src="/images/gallery/preload1.png"
                alt="Binary Club Logo"
                fill
                className="object-contain p-1"
                sizes="48px"
              />
            </a>
            <div className="flex flex-col gap-1">
              <p className="text-xs sm:text-sm text-[#ECF2ED] leading-relaxed">
                {t(
                  "With deep love and respect for my hometown people of Bauria, Sandwip, our respected elders, and the next generation of athletes — this platform is a heartfelt gift to Pragati Jubo Gosthi.",
                  "প্রিয় জন্মভূমি বাউরিয়া, সন্দ্বীপের মানুষ, সম্মানিত মুরুব্বি ও আগামী প্রজন্মের খেলোয়াড়দের প্রতি গভীর ভালোবাসা ও শ্রদ্ধা জানিয়ে প্রগতি যুব গোষ্ঠীর জন্য এই ওয়েবসাইটটি ভালোবাসার উপহার।"
                )}
              </p>
              <p className="text-xs font-semibold text-[#ACF771]">
                {t(
                  "— Gifted with pride by Riza • Binary Club",
                  "— শ্রদ্ধা ও ভালোবাসায়, রিজা • বাইনারি ক্লাব (Binary Club)"
                )}
              </p>
            </div>
          </div>

          <a
            href="https://binary-poets.github.io/"
            target="_blank"
            rel="noopener noreferrer"
            className="self-start md:self-center shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-[#7AC143] text-[#183800] hover:bg-[#ACF771] transition-colors"
          >
            {t("Visit Binary Club ↗", "Binary Club দেখুন ↗")}
          </a>
        </div>
      </div>

      <div className="border-t border-[#343B37] py-4 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#8B9384]">
          <p>
            © {new Date().getFullYear()}{" "}
            {t("Pragati Jubo Gosthi. Est. 1993.", "প্রগতি যুব গোষ্ঠী। প্রতিষ্ঠিত ১৯৯৩।")}
          </p>
          <p>
            {t(
              "Built by Riza (Binary Club) for our hometown players & supporters.",
              "নিজ জন্মভূমির খেলোয়াড় ও সমর্থকদের জন্য রিজা (Binary Club) কর্তৃক নির্মিত।"
            )}
          </p>
        </div>
      </div>
    </footer>
  );
}
