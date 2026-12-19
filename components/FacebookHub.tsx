"use client";

import { useEffect, useRef, useState } from "react";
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
const FB_MESSENGER_URL = "https://m.me/61597828701159";
const FB_SHARE_URL =
  "https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fpragati-jubo-gosthi.vercel.app%2F";

type PageTab = "timeline,events,messages" | "timeline" | "events" | "messages";

interface FacebookHubProps {
  posts: FacebookPost[];
}

declare global {
  interface Window {
    FB?: {
      XFBML?: {
        parse: (node?: HTMLElement | null) => void;
      };
    };
  }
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
  const [sdkLoaded, setSdkLoaded] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const xfbmlRef = useRef<HTMLDivElement | null>(null);

  // Responsive width calculation (Meta Page Plugin supports 180px - 500px)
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

  // Load official Facebook JavaScript SDK once for XFBML fb-page rendering
  useEffect(() => {
    if (typeof window === "undefined") return;

    if (!document.getElementById("fb-root")) {
      const fbRoot = document.createElement("div");
      fbRoot.id = "fb-root";
      document.body.prepend(fbRoot);
    }

    if (window.FB?.XFBML) {
      setSdkLoaded(true);
      window.FB.XFBML.parse(xfbmlRef.current);
      return;
    }

    if (!document.getElementById("facebook-jssdk")) {
      const script = document.createElement("script");
      script.id = "facebook-jssdk";
      script.async = true;
      script.defer = true;
      script.crossOrigin = "anonymous";
      script.src =
        "https://connect.facebook.net/en_US/sdk.js#xfbml=1&version=v21.0";
      script.onload = () => {
        setSdkLoaded(true);
        window.FB?.XFBML?.parse(xfbmlRef.current);
      };
      document.body.appendChild(script);
    }
  }, []);

  // Re-parse XFBML whenever tab, height, width, or header mode changes
  useEffect(() => {
    if (showLiveFeed && sdkLoaded && window.FB?.XFBML && xfbmlRef.current) {
      window.FB.XFBML.parse(xfbmlRef.current);
    }
  }, [activeTab, tallTimeline, smallHeader, embedWidth, showLiveFeed, sdkLoaded]);

  const pluginHeight = tallTimeline ? 720 : 520;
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
              "Scroll our live Facebook timeline for old & new posts, upcoming events, and direct Messenger chat — powered by Meta Page Plugin.",
              "আমাদের অফিসিয়াল ফেসবুক পেজের পুরোনো ও নতুন সব পোস্ট, ইভেন্ট ও সরাসরি মেসেঞ্জার চ্যাট এখান থেকেই দেখুন।"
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

      {/* Main Grid: Live Page Plugin (Old & New Timeline) + Featured Posts/Reels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Official Meta Page Plugin (Timeline + Events + Messages) */}
        <div
          ref={containerRef}
          className={`${
            posts.length > 0 ? "lg:col-span-5" : "lg:col-span-7"
          } pjg-card-glow rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 sm:p-5 flex flex-col gap-4`}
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
                  title={t("Toggle taller view for old posts", "বড় ভিউ")}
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
              {/* Tab Switcher */}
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

              {/* Header size toggle */}
              <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                <span>
                  {t(
                    "Scroll inside to view older club posts",
                    "পুরোনো পোস্ট দেখতে নিচে স্ক্রল করুন"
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

              {/* Official Meta Page Plugin (XFBML when SDK ready, iframe fallback) */}
              <div
                ref={xfbmlRef}
                className="w-full flex justify-center overflow-hidden rounded-xl bg-white border border-[var(--border-subtle)] min-h-[300px]"
              >
                {sdkLoaded ? (
                  <div
                    key={`${activeTab}-${embedWidth}-${pluginHeight}-${smallHeader}`}
                    className="fb-page"
                    data-href={FB_PAGE_URL}
                    data-tabs={activeTab}
                    data-width={String(embedWidth)}
                    data-height={String(pluginHeight)}
                    data-small-header={String(smallHeader)}
                    data-adapt-container-width="true"
                    data-hide-cover="false"
                    data-show-facepile="true"
                  >
                    <blockquote
                      cite={FB_PAGE_URL}
                      className="fb-xfbml-parse-ignore p-4 text-sm text-gray-700"
                    >
                      <a
                        href={FB_PAGE_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#1877F2] font-semibold underline"
                      >
                        Pragati Jubo Gosthi on Facebook
                      </a>
                    </blockquote>
                  </div>
                ) : (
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
                )}
              </div>

              <div className="flex items-center justify-between gap-2 flex-wrap text-xs text-[var(--text-muted)]">
                <span>
                  {t(
                    "Blocked by browser privacy shield?",
                    "ব্রাউজারে না দেখালে:"
                  )}
                </span>
                <a
                  href={FB_PAGE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#1877F2] hover:underline"
                >
                  {t(
                    "View All Old & New Posts on Facebook ↗",
                    "ফেসবুকে সব পুরোনো ও নতুন পোস্ট দেখুন ↗"
                  )}
                </a>
              </div>
            </>
          )}
        </div>

        {/* Right: Admin-Pinned Old & Featured FB Posts / Reels */}
        <div
          className={`${
            posts.length > 0 ? "lg:col-span-7" : "lg:col-span-5"
          } flex flex-col gap-4`}
        >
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
            <div className="pjg-card-glow rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6 flex flex-col gap-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#1877F2]/15 text-[#1877F2] flex items-center justify-center shrink-0">
                  <FacebookIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-[var(--text-primary)]">
                    {t(
                      "Old Posts, Photos & Reels Archive",
                      "পুরোনো পোস্ট, ছবি ও রিল আর্কাইভ"
                    )}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    {t(
                      "Pin specific old Facebook posts or reels from Admin",
                      "অ্যাডমিন থেকে নির্দিষ্ট পুরোনো পোস্ট বা রিল পিন করুন"
                    )}
                  </p>
                </div>
              </div>

              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {t(
                  "All public timeline posts appear automatically in the Live Facebook Timeline on the left. Club admins can also pin specific old tournament posts, photos, or reels here so they appear as dedicated highlight cards.",
                  "বাম পাশের লাইভ ফেসবুক টাইমলাইনে সব পাবলিক পোস্ট স্বয়ংক্রিয়ভাবে দেখা যায়। এছাড়া ক্লাব অ্যাডমিন চাইলে পুরোনো টুর্নামেন্টের নির্দিষ্ট পোস্ট, ছবি বা রিল এখানে হাইলাইট কার্ড হিসেবে পিন করতে পারবেন।"
                )}
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <a
                  href={FB_PAGE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[#1877F2] text-white hover:bg-[#1464D0] transition-colors"
                >
                  {t("Browse Old Posts on FB", "ফেসবুকে পুরোনো পোস্ট দেখুন")}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[var(--bg-muted)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[#7AC143] transition-colors"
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
