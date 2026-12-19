"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Maximize2,
  MessageCircle,
  Minimize2,
  Share2,
  Sparkles,
} from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import type { FacebookPost, FacebookPostType } from "@/lib/types";

const FB_PAGE_URL = "https://www.facebook.com/profile.php?id=61597828701159";
const FB_PHOTOS_URL =
  "https://www.facebook.com/profile.php?id=61597828701159&sk=photos";
const FB_VIDEOS_URL =
  "https://www.facebook.com/profile.php?id=61597828701159&sk=videos";
const FB_EVENTS_URL =
  "https://www.facebook.com/profile.php?id=61597828701159&sk=events";
const FB_MESSENGER_URL = "https://m.me/61597828701159";
const FB_SHARE_URL =
  "https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fpragati-jubo-gosthi.vercel.app%2F";

type PageTab = "timeline,events,messages" | "timeline" | "events" | "messages";

interface FacebookHubProps {
  posts: FacebookPost[];
}

function FacebookIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
    </svg>
  );
}

function getEmbedSrc(post: FacebookPost, width: number): string {
  const encoded = encodeURIComponent(post.url);
  if (post.type === "video" || post.type === "reel") {
    return `https://www.facebook.com/plugins/video.php?href=${encoded}&show_text=true&width=${width}`;
  }
  return `https://www.facebook.com/plugins/post.php?href=${encoded}&show_text=true&width=${width}`;
}

function getTypeLabel(
  type: FacebookPostType,
  t: (en: string, bn: string) => string
) {
  switch (type) {
    case "video":
      return t("Video", "ভিডিও");
    case "reel":
      return t("Reel", "রিল");
    case "photo":
      return t("Photo", "ছবি");
    case "event":
      return t("Event", "ইভেন্ট");
    default:
      return t("Post", "পোস্ট");
  }
}

function getTypeIcon(type: FacebookPostType) {
  switch (type) {
    case "video":
    case "reel":
      return <Film className="w-3.5 h-3.5" />;
    case "photo":
      return <ImageIcon className="w-3.5 h-3.5" />;
    case "event":
      return <Calendar className="w-3.5 h-3.5" />;
    default:
      return <Sparkles className="w-3.5 h-3.5" />;
  }
}

export default function FacebookHub({ posts }: FacebookHubProps) {
  const { lang, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<PageTab>("timeline,events,messages");
  const [showLiveFeed, setShowLiveFeed] = useState(true);
  const [tallTimeline, setTallTimeline] = useState(false);
  const [smallHeader, setSmallHeader] = useState(false);
  const [showAllFeatured, setShowAllFeatured] = useState(false);
  const [embedWidth, setEmbedWidth] = useState(340);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const updateWidth = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.clientWidth;
      const clamped = Math.min(500, Math.max(260, w - 32));
      setEmbedWidth(clamped);
    };

    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  const pluginHeight = tallTimeline ? 680 : 480;
  const pagePluginIframeSrc = `https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(
    FB_PAGE_URL
  )}&tabs=${encodeURIComponent(
    activeTab
  )}&width=${embedWidth}&height=${pluginHeight}&small_header=${smallHeader}&adapt_container_width=true&hide_cover=false&show_facepile=true`;

  const visibleFeatured = showAllFeatured ? posts : posts.slice(0, 2);

  return (
    <div className="flex flex-col gap-6">
      {/* Header + Quick Facebook Actions */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#387200] dark:text-[#91DA59] inline-flex items-center gap-1.5">
            <FacebookIcon className="w-3.5 h-3.5" />
            {t("Social & Live Updates", "সোশ্যাল ও লাইভ আপডেট")}
          </span>
          <h2 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase tracking-wide text-3xl sm:text-4xl text-[var(--text-primary)] mt-0.5">
            {t("Pragati on Facebook", "ফেসবুকে প্রগতি যুব গোষ্ঠী")}
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mt-1 max-w-2xl">
            {t(
              "Explore our official Facebook posts, photos, reels, events, and direct Messenger chat.",
              "আমাদের অফিসিয়াল ফেসবুকের পোস্ট, ছবি, রিল, ইভেন্ট ও সরাসরি মেসেঞ্জার চ্যাট এখান থেকেই দেখুন।"
            )}
          </p>
        </div>

        {/* 1-Tap Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={FB_PAGE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold bg-[#1877F2] text-white hover:bg-[#1464D0] transition-colors shadow-sm"
          >
            <FacebookIcon className="w-4 h-4" />
            {t("Follow Page", "পেজ ফলো করুন")}
          </a>
          <a
            href={FB_MESSENGER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold bg-[#22272A] text-white hover:bg-[#135604] transition-colors border border-white/10"
          >
            <MessageCircle className="w-4 h-4 text-[#7AC143]" />
            {t("Messenger", "মেসেঞ্জার")}
          </a>
          <a
            href={FB_SHARE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[#7AC143] transition-colors"
          >
            <Share2 className="w-4 h-4 text-[#387200] dark:text-[#91DA59]" />
            {t("Share Club", "শেয়ার করুন")}
          </a>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Official Facebook Page Plugin (Direct iframe) */}
        <div
          ref={containerRef}
          className="lg:col-span-6 pjg-card-glow rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 sm:p-5 flex flex-col gap-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#1877F2] animate-pulse" />
              <h3 className="font-bold text-sm sm:text-base text-[var(--text-primary)]">
                {t("Live Facebook Timeline", "লাইভ ফেসবুক টাইমলাইন")}
              </h3>
            </div>

            <div className="flex items-center gap-1.5">
              {showLiveFeed && (
                <button
                  type="button"
                  onClick={() => setTallTimeline((v) => !v)}
                  className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-full bg-[var(--bg-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  {tallTimeline ? (
                    <>
                      <Minimize2 className="w-3.5 h-3.5" />
                      {t("Compact", "ছোট")}
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-3.5 h-3.5" />
                      {t("Expand", "বড় করুন")}
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowLiveFeed((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-full bg-[var(--bg-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                {showLiveFeed ? (
                  <>
                    {t("Hide", "লুকান")}
                    <ChevronUp className="w-3.5 h-3.5" />
                  </>
                ) : (
                  <>
                    {t("Show", "দেখুন")}
                    <ChevronDown className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>

          {showLiveFeed && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-subtle)]">
                {(
                  [
                    {
                      id: "timeline,events,messages",
                      en: "All Tabs",
                      bn: "সবগুলো",
                    },
                    { id: "timeline", en: "Old & New", bn: "সব পোস্ট" },
                    { id: "events", en: "Events", bn: "ইভেন্ট" },
                    { id: "messages", en: "Messages", bn: "মেসেজ" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      activeTab === item.id
                        ? "bg-[#135604] text-white shadow-sm"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {t(item.en, item.bn)}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                <span>
                  {t(
                    "Note: Meta only shows public Facebook Pages here.",
                    "দ্রষ্টব্য: মেটা শুধু পাবলিক ফেসবুক পেজ এখানে দেখায়।"
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => setSmallHeader((v) => !v)}
                  className="font-semibold text-[#387200] dark:text-[#91DA59] hover:underline cursor-pointer"
                >
                  {smallHeader
                    ? t("Full Cover Header", "বড় কভার")
                    : t("Compact Header", "ছোট হেডার")}
                </button>
              </div>

              <div className="w-full flex justify-center overflow-hidden rounded-xl bg-[var(--bg-muted)] border border-[var(--border-subtle)]">
                <iframe
                  key={`${activeTab}-${embedWidth}-${pluginHeight}-${smallHeader}`}
                  src={pagePluginIframeSrc}
                  width={embedWidth}
                  height={pluginHeight}
                  style={{ border: "none", overflow: "hidden" }}
                  scrolling="no"
                  frameBorder="0"
                  allowFullScreen
                  allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                  title="Pragati Jubo Gosthi Facebook Live Feed"
                  className="max-w-full"
                />
              </div>

              <div className="flex items-center justify-between gap-2 flex-wrap text-xs text-[var(--text-muted)]">
                <span>
                  {t(
                    "Blank box? Check if your FB account is a Public Page or open directly:",
                    "বক্স খালি দেখালে সরাসরি ফেসবুকে দেখুন:"
                  )}
                </span>
                <a
                  href={FB_PAGE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#1877F2] hover:underline"
                >
                  {t(
                    "Open Facebook Posts ↗",
                    "ফেসবুক পোস্ট দেখুন ↗"
                  )}
                </a>
              </div>
            </>
          )}
        </div>

        {/* Right: Quick Club Facebook Portal + Admin-Pinned Old & Featured Posts */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          {/* Branded Facebook Quick-Portal Card (Always renders cleanly!) */}
          <div className="pjg-card-glow rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="relative w-12 h-12 rounded-2xl overflow-hidden border border-[#7AC143]/40 bg-[#0B3502] shrink-0">
                <Image
                  src="/icon.jpg"
                  alt="Pragati Jubo Gosthi"
                  fill
                  className="object-cover"
                  sizes="48px"
                />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-base text-[var(--text-primary)] truncate">
                  {t("Pragati Jubo Gosthi • Official", "প্রগতি যুব গোষ্ঠী • অফিসিয়াল")}
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  {t(
                    "Direct shortcuts to old posts, photos, reels & events on Facebook",
                    "পুরোনো পোস্ট, ছবি, রিল ও ইভেন্টের সরাসরি লিংক"
                  )}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <a
                href={FB_PAGE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] hover:border-[#1877F2] text-center transition-colors"
              >
                <FacebookIcon className="w-5 h-5 text-[#1877F2]" />
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  {t("All Posts", "সব পোস্ট")}
                </span>
              </a>

              <a
                href={FB_PHOTOS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] hover:border-[#7AC143] text-center transition-colors"
              >
                <ImageIcon className="w-5 h-5 text-[#387200] dark:text-[#91DA59]" />
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  {t("Old Photos", "পুরোনো ছবি")}
                </span>
              </a>

              <a
                href={FB_VIDEOS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] hover:border-[#7AC143] text-center transition-colors"
              >
                <Film className="w-5 h-5 text-[#387200] dark:text-[#91DA59]" />
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  {t("Reels & Videos", "রিল ও ভিডিও")}
                </span>
              </a>

              <a
                href={FB_EVENTS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] hover:border-[#7AC143] text-center transition-colors"
              >
                <Calendar className="w-5 h-5 text-[#387200] dark:text-[#91DA59]" />
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  {t("Events", "ইভেন্ট")}
                </span>
              </a>
            </div>
          </div>

          {/* Admin-Pinned Individual Posts / Reels */}
          {posts.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {visibleFeatured.map((post) => {
                  const displayTitle =
                    lang === "bn" && post.titleBn ? post.titleBn : post.title;
                  const postWidth = Math.min(340, embedWidth);

                  return (
                    <article
                      key={post._id || post.url}
                      className="pjg-card-glow rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 flex flex-col gap-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#7AC143]/15 text-[#387200] dark:text-[#91DA59]">
                          {getTypeIcon(post.type)}
                          {getTypeLabel(post.type, t)}
                        </span>
                        {post.dateLabel && (
                          <span className="text-[11px] font-medium text-[var(--text-muted)]">
                            {post.dateLabel}
                          </span>
                        )}
                      </div>

                      <h4 className="font-bold text-sm sm:text-base text-[var(--text-primary)] line-clamp-2">
                        {displayTitle}
                      </h4>

                      <div className="w-full overflow-hidden rounded-xl bg-white border border-[var(--border-subtle)] flex justify-center">
                        <iframe
                          src={getEmbedSrc(post, postWidth)}
                          width={postWidth}
                          height={
                            post.type === "video" || post.type === "reel"
                              ? 260
                              : 300
                          }
                          style={{ border: "none", overflow: "hidden" }}
                          scrolling="no"
                          frameBorder="0"
                          allowFullScreen
                          allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                          title={displayTitle}
                          className="max-w-full"
                        />
                      </div>

                      <a
                        href={post.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--bg-muted)] text-[var(--text-primary)] hover:bg-[#1877F2] hover:text-white transition-colors"
                      >
                        {t("View on Facebook", "ফেসবুকে দেখুন")}
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </article>
                  );
                })}
              </div>

              {posts.length > 2 && (
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => setShowAllFeatured((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs sm:text-sm font-semibold bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[#7AC143] transition-colors cursor-pointer"
                  >
                    {showAllFeatured ? (
                      <>
                        {t("Show Less", "কম দেখুন")}
                        <ChevronUp className="w-4 h-4" />
                      </>
                    ) : (
                      <>
                        {t(
                          `See More (${posts.length - 2} more)`,
                          `আরও দেখুন (${posts.length - 2}টি)`
                        )}
                        <ChevronDown className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 flex flex-col gap-3">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                {t(
                  "Want specific old posts pinned right here?",
                  "নির্দিষ্ট পুরোনো পোস্ট এখানে পিন করতে চান?"
                )}
              </p>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {t(
                  "In Admin → Facebook Posts, paste any individual Facebook post, photo, or reel URL (not just the profile link) and it will render as an embedded card here.",
                  "Admin → Facebook Posts ট্যাবে যেকোনো নির্দিষ্ট ফেসবুক পোস্ট, ছবি বা রিলের লিংক দিলে সেটি এখানে এমবেড কার্ড হিসেবে দেখাবে।"
                )}
              </p>
              <div>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[#135604] text-white hover:bg-[#0B3502] transition-colors"
                >
                  {t("Pin Old Post in Admin", "অ্যাডমিনে পোস্ট যোগ করুন")}
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
