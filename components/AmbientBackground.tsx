import Image from "next/image";

export default function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none"
    >
      {/* Football & Cricket Legends Mural Watermark */}
      <Image
        src="/images/legends-mural.jpg"
        alt=""
        fill
        className="object-cover object-center opacity-[0.09] dark:opacity-[0.22] transition-opacity duration-300"
        priority
      />

      {/* Soft readability vignette */}
      <div className="absolute inset-0 bg-gradient-to-b from-[var(--bg-canvas)]/40 via-transparent to-[var(--bg-canvas)]/70" />

      {/* Club Heritage Side Glows (Turf Green + Crest Lime + Gold) */}
      <div className="pjg-blob-1 absolute -top-24 -left-40 w-[300px] h-[300px] sm:w-[420px] sm:h-[420px] rounded-full bg-[#7AC143]/12 dark:bg-[#7AC143]/22 blur-[110px]" />
      <div className="pjg-blob-2 absolute top-[28%] -right-40 w-[300px] h-[300px] sm:w-[420px] sm:h-[420px] rounded-full bg-[#10B981]/10 dark:bg-[#10B981]/20 blur-[110px]" />
      <div className="pjg-blob-3 absolute -bottom-24 -left-36 w-[280px] h-[280px] sm:w-[380px] sm:h-[380px] rounded-full bg-[#FBBF24]/10 dark:bg-[#FBBF24]/12 blur-[110px]" />
    </div>
  );
}
