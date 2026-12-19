"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Clock, ExternalLink, ImagePlus, MapPin, Users, X, ZoomIn } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import type { ClubField } from "@/lib/types";

function fieldDisplayRank(f: ClubField): number {
  const label = `${f.tag || ""} ${f.name || ""}`.toLowerCase();
  if (label.includes("club room") || label.includes("clubhouse")) return 0;
  if (label.includes("field 01") || label.includes("golam khalek")) return 1;
  if (label.includes("field 02") || label.includes("mustafizur")) return 2;
  return 3;
}

export default function GroundExplorer({
  fields,
  seeMoreHref,
  showAllDefault = false,
}: {
  fields: ClubField[];
  seeMoreHref?: string;
  showAllDefault?: boolean;
}) {
  const { t } = useLanguage();
  const orderedFields = [...fields].sort(
    (a, b) => fieldDisplayRank(a) - fieldDisplayRank(b)
  );
  const [activeId, setActiveId] = useState<string>(
    orderedFields[0]?._id || orderedFields[0]?.name || ""
  );
  const [zoomIndex, setZoomIndex] = useState<number | null>(null);
  const [showAllPhotos, setShowAllPhotos] = useState(showAllDefault);

  const INITIAL_PHOTO_LIMIT = 3;

  if (!orderedFields.length) return null;

  const active =
    orderedFields.find((f) => (f._id || f.name) === activeId) ||
    orderedFields[0];
  const visiblePhotos = showAllPhotos
    ? active.photos
    : (active.photos || []).slice(0, INITIAL_PHOTO_LIMIT);

  return (
    <section className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-14 flex flex-col gap-5 sm:gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#387200] dark:text-[#91DA59]">
            {t(
              "Our Fields & Club Room • Sandwip, Chattogram",
              "আমাদের মাঠ ও ক্লাব রুম • সন্দ্বীপ, চট্টগ্রাম"
            )}
          </span>
          <h2 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase tracking-wide text-3xl sm:text-4xl text-[var(--text-primary)] mt-0.5">
            {t(
              "Club Grounds, Fields & Club Room",
              "ক্লাবের মাঠ, অনুশীলন ক্ষেত্র ও ক্লাব রুম"
            )}
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-md">
          {t(
            "Select a field or our club room to view location, map directions, daily hours, and photos.",
            "অবস্থান, ম্যাপ নির্দেশনা, সময়সূচি এবং ছবি দেখতে একটি মাঠ বা ক্লাব রুম নির্বাচন করুন।"
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Field Selector */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          {orderedFields.map((field) => {
            const key = field._id || field.name;
            const isActive = key === (active._id || active.name);
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setActiveId(key);
                  setShowAllPhotos(false);
                  setZoomIndex(null);
                }}
                className={`text-left rounded-2xl p-5 border transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#135604] text-white border-[#7AC143] shadow-lg"
                    : "bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[#7AC143]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-[family-name:var(--font-source-code-pro)] text-[11px] font-semibold uppercase tracking-wider ${
                      isActive
                        ? "text-[#ACF771]"
                        : "text-[#387200] dark:text-[#91DA59]"
                    }`}
                  >
                    {t(field.tag, field.tagBn || field.tag)}
                  </span>
                  <MapPin
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? "text-[#ACF771]" : "text-[var(--text-muted)]"
                    }`}
                  />
                </div>
                <p className="font-[family-name:var(--font-radio-canada)] font-bold text-lg mt-1">
                  {t(field.name, field.nameBn || field.name)}
                </p>
                <p
                  className={`text-xs mt-1 ${
                    isActive ? "text-[#DEE4DF]" : "text-[var(--text-muted)]"
                  }`}
                >
                  {t(field.location, field.locationBn || field.location)}
                </p>
                <p
                  className={`text-xs mt-1.5 font-semibold ${
                    isActive ? "text-[#ACF771]" : "text-[#135604] dark:text-[#91D87A]"
                  }`}
                >
                  {t(field.sports, field.sportsBn || field.sports)}
                </p>
              </button>
            );
          })}
        </div>

        {/* Active Field Detail Card */}
        <div className="pjg-card-glow lg:col-span-7 rounded-3xl bg-[#22272A] text-white border border-[#7AC143]/40 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#7AC143] text-[#183800] font-[family-name:var(--font-source-code-pro)]">
                {t(active.tag, active.tagBn || active.tag)}
              </span>
              {active.mapUrl && (
                <a
                  href={active.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/10 hover:bg-[#7AC143] hover:text-[#183800] transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {t("Open Google Map", "গুগল ম্যাপ দেখুন")}
                </a>
              )}
            </div>

            <div>
              <h3 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase tracking-wide text-3xl text-white">
                {t(active.name, active.nameBn || active.name)}
              </h3>
              <p className="text-xs text-[#A8F08E] mt-1 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                {t(active.location, active.locationBn || active.location)}
              </p>
              {active.highlights && (
                <p className="text-sm text-[#DEE4DF] mt-2.5 leading-relaxed">
                  {t(active.highlights, active.highlightsBn || active.highlights)}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl bg-black/30 border border-white/10 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A8F08E] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  {t("Training Timings", "অনুশীলনের সময়")}
                </p>
                <p className="font-[family-name:var(--font-source-code-pro)] text-xs sm:text-sm text-white mt-1.5">
                  {t(active.schedule, active.scheduleBn || active.schedule)}
                </p>
              </div>
              <div className="rounded-2xl bg-black/30 border border-white/10 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A8F08E] flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" />
                  {t("Age Tracks", "বয়সভিত্তিক বিভাগ")}
                </p>
                <p className="text-xs sm:text-sm text-white mt-1.5">
                  {t(active.ageTracks, active.ageTracksBn || active.ageTracks)}
                </p>
              </div>
            </div>

            {/* Uploaded Field & Training Images */}
            {active.photos && active.photos.length > 0 && (
              <div className="pt-2 flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A8F08E]">
                    {t(
                      `Field & Training Photos (${active.photos.length})`,
                      `মাঠ ও অনুশীলনের ছবি (${active.photos.length})`
                    )}
                  </p>
                  <Link
                    href="/admin?tab=fields"
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-white/10 hover:bg-[#7AC143] hover:text-[#183800] text-[#ACF771] border border-white/15 transition-colors"
                  >
                    <ImagePlus className="w-3.5 h-3.5" />
                    {t("Add More Images", "আরও ছবি যোগ করুন")}
                  </Link>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {visiblePhotos.map((photo, i) => (
                    <button
                      key={`${photo.url}-${i}`}
                      type="button"
                      onClick={() => setZoomIndex(i)}
                      className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-white/15 bg-black/40 cursor-pointer text-left"
                    >
                      <Image
                        src={photo.url}
                        alt={photo.caption || active.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                        sizes="240px"
                      />
                      <span className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white opacity-80 group-hover:opacity-100">
                        <ZoomIn className="w-3.5 h-3.5" />
                      </span>
                      {(photo.caption || photo.uploadedAt) && (
                        <div className="absolute inset-x-0 bottom-0 bg-black/75 px-2 py-1 text-[10px] text-[#DEE4DF] truncate">
                          {photo.caption ? `${photo.caption} • ` : ""}
                          {new Date(photo.uploadedAt).toLocaleDateString(
                            "en-US",
                            { month: "short", day: "numeric", year: "numeric" }
                          )}
                        </div>
                      )}
                    </button>
                  ))}
                </div>
                {(seeMoreHref || active.photos.length > INITIAL_PHOTO_LIMIT) && (
                  <div className="flex justify-start pt-1">
                    {seeMoreHref ? (
                      <Link
                        href={seeMoreHref}
                        className="px-4 py-1.5 rounded-full text-xs font-semibold bg-white/10 hover:bg-[#7AC143] hover:text-[#183800] text-white border border-white/15 transition-colors"
                      >
                        {t(
                          "See More Grounds & Photos →",
                          "সব মাঠ ও ছবি দেখুন →"
                        )}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setShowAllPhotos((v) => !v)}
                        className="px-4 py-1.5 rounded-full text-xs font-semibold bg-white/10 hover:bg-[#7AC143] hover:text-[#183800] text-white border border-white/15 transition-colors cursor-pointer"
                      >
                        {showAllPhotos
                          ? t("Show Less", "কম দেখুন")
                          : t(
                              `See More Photos (${active.photos.length - INITIAL_PHOTO_LIMIT} more)`,
                              `আরও ছবি দেখুন (${active.photos.length - INITIAL_PHOTO_LIMIT}টি)`
                            )}
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Field Photo Lightbox */}
      {zoomIndex !== null && active.photos[zoomIndex] && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setZoomIndex(null)}
        >
          <div
            className="relative w-full max-w-4xl flex flex-col gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 text-white">
              <div className="flex items-center gap-2.5 min-w-0">
                <p className="font-semibold text-sm sm:text-base truncate">
                  {active.photos[zoomIndex].caption || active.name}
                </p>
                {active.photos.length > 1 && (
                  <span className="shrink-0 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/15 text-[#ACF771] tabular-nums">
                    {zoomIndex + 1} / {active.photos.length}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setZoomIndex(null)}
                aria-label="Close photo"
                className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="relative w-full h-[65vh] sm:h-[70vh] rounded-2xl overflow-hidden bg-black border border-white/15">
              <Image
                src={active.photos[zoomIndex].url}
                alt={active.photos[zoomIndex].caption || active.name}
                fill
                className="object-contain"
                sizes="100vw"
              />
              {active.photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setZoomIndex(
                        (zoomIndex - 1 + active.photos.length) %
                          active.photos.length
                      )
                    }
                    aria-label="Previous photo"
                    className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 p-2.5 sm:p-3 rounded-full bg-black/70 hover:bg-[#135604] text-white border border-white/20 shadow-lg cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setZoomIndex((zoomIndex + 1) % active.photos.length)
                    }
                    aria-label="Next photo"
                    className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 p-2.5 sm:p-3 rounded-full bg-black/70 hover:bg-[#135604] text-white border border-white/20 shadow-lg cursor-pointer transition-colors"
                  >
                    <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
