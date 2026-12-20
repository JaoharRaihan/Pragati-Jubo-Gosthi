"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Calendar, ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import type { GalleryImage } from "@/lib/types";
import { useLanguage } from "./LanguageProvider";
import { translateFilter } from "@/lib/translateLabel";

export default function GalleryClient({
  images,
  seeMoreHref,
  showAllDefault = false,
}: {
  images: GalleryImage[];
  seeMoreHref?: string;
  showAllDefault?: boolean;
}) {
  const { lang, t } = useLanguage();
  const [yearFilter, setYearFilter] = useState<string>("All");
  const [sportFilter, setSportFilter] = useState<string>("All");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState<number>(0);
  const [showAll, setShowAll] = useState(showAllDefault);

  const INITIAL_LIMIT = 4;

  // Group both new multi-image posts (imageUrls[]) and legacy "(i/N)" batch uploads into single memory cards
  const groupedImages = useMemo(() => {
    type GroupedGalleryItem = GalleryImage & { allPhotos: string[] };
    const result: GroupedGalleryItem[] = [];
    const batchMap = new Map<string, GroupedGalleryItem>();

    for (const img of images) {
      const photos =
        img.imageUrls && img.imageUrls.length > 0
          ? img.imageUrls
          : [img.imageUrl];

      const batchRegex = /\s*\(\d+\/\d+\)\s*$/;
      const titleHasBatch = batchRegex.test(img.title || "");
      const titleBnHasBatch = batchRegex.test(img.titleBn || "");

      if ((titleHasBatch || titleBnHasBatch) && photos.length === 1) {
        const baseTitle = (img.title || "").replace(batchRegex, "").trim();
        const baseTitleBn = (img.titleBn || "").replace(batchRegex, "").trim();
        const key = `${baseTitle}__${baseTitleBn}__${img.year}__${img.event}__${img.sport}`;
        const existing = batchMap.get(key);
        if (existing) {
          existing.allPhotos.push(photos[0]);
          continue;
        }
        const entry: GroupedGalleryItem = {
          ...img,
          title: baseTitle,
          titleBn: baseTitleBn || img.titleBn,
          allPhotos: [...photos],
        };
        batchMap.set(key, entry);
        result.push(entry);
      } else {
        result.push({
          ...img,
          allPhotos: photos,
        });
      }
    }

    return result;
  }, [images]);

  const years = useMemo(() => {
    const set = Array.from(new Set(images.map((i) => String(i.year)))).sort(
      (a, b) => Number(b) - Number(a)
    );
    return ["All", ...set];
  }, [images]);

  const sports = useMemo(() => {
    const set = Array.from(new Set(images.map((i) => i.sport)));
    return ["All", ...set];
  }, [images]);

  const filtered = useMemo(() => {
    return groupedImages.filter((img) => {
      const matchYear = yearFilter === "All" || String(img.year) === yearFilter;
      const matchSport = sportFilter === "All" || img.sport === sportFilter;
      return matchYear && matchSport;
    });
  }, [groupedImages, yearFilter, sportFilter]);

  const visible = showAll ? filtered : filtered.slice(0, INITIAL_LIMIT);

  const activeItem = activeIndex !== null ? filtered[activeIndex] : null;
  const activePhotos = activeItem?.allPhotos || [];
  const currentPhotoSrc =
    activePhotos[activePhotoIndex] || activeItem?.imageUrl || "";

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") {
        if (activePhotos.length > 1) {
          setActivePhotoIndex((p) => (p + 1) % activePhotos.length);
        } else {
          setActiveIndex((idx) =>
            idx === null ? null : (idx + 1) % filtered.length
          );
          setActivePhotoIndex(0);
        }
      }
      if (e.key === "ArrowLeft") {
        if (activePhotos.length > 1) {
          setActivePhotoIndex(
            (p) => (p - 1 + activePhotos.length) % activePhotos.length
          );
        } else {
          setActiveIndex((idx) =>
            idx === null ? null : (idx - 1 + filtered.length) % filtered.length
          );
          setActivePhotoIndex(0);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, filtered.length, activePhotos.length]);

  return (
    <div className="flex flex-col gap-8">
      {/* Filters — shown only on dedicated /gallery screen */}
      {!seeMoreHref && (
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mr-1">
            {t("Year:", "সাল:")}
          </span>
          {years.map((y) => (
            <button
              key={y}
              type="button"
              onClick={() => {
                setYearFilter(y);
                setActiveIndex(null);
                setShowAll(false);
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold font-[family-name:var(--font-source-code-pro)] transition-all ${
                yearFilter === y
                  ? "bg-[#135604] text-white dark:bg-[#91D87A] dark:text-[#063900]"
                  : "bg-[var(--bg-surface-low)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              {y === "All" ? translateFilter("All", lang) : y}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mr-1">
            {t("Sport:", "খেলা:")}
          </span>
          {sports.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setSportFilter(s);
                setActiveIndex(null);
                setShowAll(false);
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                sportFilter === s
                  ? "bg-[#7AC143] text-[#183800]"
                  : "bg-[var(--bg-surface-low)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              {translateFilter(s, lang)}
            </button>
          ))}
        </div>
      </div>
      )}

      {/* Gallery Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <p className="text-[var(--text-muted)]">
            No archived photos match this filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visible.map((item, idx) => (
            <button
              key={item._id || item.title}
              type="button"
              onClick={() => {
                setActiveIndex(idx);
                setActivePhotoIndex(0);
              }}
              className="pjg-card-glow group text-left rounded-2xl overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#7AC143] transition-all flex flex-col cursor-pointer"
            >
              <div className="relative h-60 w-full bg-[#22272A] overflow-hidden">
                <Image
                  src={item.imageUrl}
                  alt={item.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <div className="absolute top-3 left-3 flex gap-2">
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-black/70 text-[#ACF771] font-[family-name:var(--font-source-code-pro)]">
                    {item.year}
                  </span>
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#135604]/90 text-white">
                    {item.sport}
                  </span>
                </div>
                {item.allPhotos.length > 1 && (
                  <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-black/75 text-white border border-[#7AC143]/50">
                    <Images className="w-3.5 h-3.5 text-[#ACF771]" />
                    {item.allPhotos.length}
                  </span>
                )}
              </div>
              <div className="p-4 flex flex-col gap-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#387200] dark:text-[#91DA59] inline-flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {item.event}
                </span>
                <h3 className="font-[family-name:var(--font-radio-canada)] font-bold text-lg text-[var(--text-primary)]">
                  {t(item.title, item.titleBn || item.title)}
                </h3>
                {(item.caption || item.captionBn) && (
                  <p className="text-xs text-[var(--text-muted)] line-clamp-2">
                    {t(item.caption, item.captionBn || item.caption)}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {filtered.length > INITIAL_LIMIT && (
        <div className="flex justify-center">
          {seeMoreHref ? (
            <Link
              href={seeMoreHref}
              className="px-6 py-2.5 rounded-full text-sm font-semibold bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#7AC143] text-[var(--text-primary)] transition-colors"
            >
              {t(
                `See More Memories (${filtered.length - INITIAL_LIMIT} more) →`,
                `আরও স্মৃতি দেখুন (${filtered.length - INITIAL_LIMIT}টি) →`
              )}
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              className="px-6 py-2.5 rounded-full text-sm font-semibold bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#7AC143] text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              {showAll
                ? t("Show Less", "কম দেখুন")
                : t(
                    `See More Memories (${filtered.length - INITIAL_LIMIT} more)`,
                    `আরও স্মৃতি দেখুন (${filtered.length - INITIAL_LIMIT}টি)`
                  )}
            </button>
          )}
        </div>
      )}

      {/* Lightbox */}
      {activeItem && activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="relative w-full max-w-4xl flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between text-white">
              <div>
                <span className="text-xs font-[family-name:var(--font-source-code-pro)] text-[#91DA59]">
                  {activeItem.year} • {activeItem.event} • {activeItem.sport}
                </span>
                <h2 className="font-[family-name:var(--font-radio-canada)] font-bold text-xl">
                  {t(activeItem.title, activeItem.titleBn || activeItem.title)}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Close lightbox"
                className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative w-full h-[48vh] sm:h-[58vh] rounded-2xl overflow-hidden bg-black border border-white/15">
              <Image
                src={currentPhotoSrc}
                alt={activeItem.title}
                fill
                className="object-contain"
                sizes="100vw"
              />
              {activePhotos.length > 1 && (
                <>
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold bg-black/70 text-[#ACF771] border border-white/15">
                    {activePhotoIndex + 1} / {activePhotos.length}
                  </span>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() =>
                      setActivePhotoIndex(
                        (activePhotoIndex - 1 + activePhotos.length) %
                          activePhotos.length
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-3 rounded-full bg-black/60 hover:bg-black text-white cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() =>
                      setActivePhotoIndex(
                        (activePhotoIndex + 1) % activePhotos.length
                      )
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-3 rounded-full bg-black/60 hover:bg-black text-white cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {activePhotos.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-28 overflow-y-auto p-1">
                {activePhotos.map((src, pIdx) => (
                  <button
                    key={`${src}-${pIdx}`}
                    type="button"
                    onClick={() => setActivePhotoIndex(pIdx)}
                    className={`relative aspect-[4/3] rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                      pIdx === activePhotoIndex
                        ? "border-[#7AC143] scale-[1.03]"
                        : "border-white/15 opacity-70 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={src}
                      alt={`${activeItem.title} ${pIdx + 1}`}
                      fill
                      className="object-cover"
                      sizes="140px"
                    />
                  </button>
                ))}
              </div>
            )}

            {(activeItem.caption || activeItem.captionBn) && (
              <p className="text-sm text-[#DEE4DF] text-center">
                {t(activeItem.caption, activeItem.captionBn || activeItem.caption)}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
