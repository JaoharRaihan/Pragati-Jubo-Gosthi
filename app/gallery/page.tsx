import { getGalleryImages } from "@/lib/data";
import GalleryClient from "@/components/GalleryClient";
import HeritageTimeline from "@/components/HeritageTimeline";

export const revalidate = 30;

export default async function GalleryPage() {
  const images = await getGalleryImages();

  return (
    <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-12 flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#387200] dark:text-[#91DA59]">
          Heritage &amp; Memories
        </span>
        <h1 className="font-[family-name:var(--font-radio-canada)] font-bold text-3xl sm:text-4xl text-[var(--text-primary)]">
          Old Club Images &amp; Trophy Gallery
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-2xl">
          Relive classic society tournaments, trophy lifts, and weekend ground
          moments from over three decades of Pragati Jubo Gosthi.
        </p>
      </div>

      <HeritageTimeline />

      <GalleryClient images={images} showAllDefault />
    </div>
  );
}
