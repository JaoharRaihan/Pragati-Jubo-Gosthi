export default function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none"
    >
      {/* Top-Left: Crest Lime */}
      <div className="pjg-blob-1 absolute -top-16 -left-36 w-[320px] h-[320px] sm:w-[460px] sm:h-[460px] rounded-full bg-[#7AC143]/28 dark:bg-[#7AC143]/15 blur-[100px]" />

      {/* Top-Right: Jersey Sky Blue */}
      <div className="pjg-blob-2 absolute top-[8%] -right-36 w-[320px] h-[320px] sm:w-[480px] sm:h-[480px] rounded-full bg-[#38BDF8]/25 dark:bg-[#38BDF8]/12 blur-[110px]" />

      {/* Mid-Left: Turf Emerald Mint */}
      <div className="pjg-blob-3 absolute top-[42%] -left-40 w-[300px] h-[300px] sm:w-[440px] sm:h-[440px] rounded-full bg-[#34D399]/24 dark:bg-[#10B981]/14 blur-[110px]" />

      {/* Mid-Right: Championship Gold */}
      <div className="pjg-blob-1 absolute top-[55%] -right-36 w-[300px] h-[300px] sm:w-[440px] sm:h-[440px] rounded-full bg-[#FBBF24]/22 dark:bg-[#FBBF24]/10 blur-[110px]" />

      {/* Bottom-Left: Soft Coral / Sunset */}
      <div className="pjg-blob-2 absolute -bottom-24 -left-32 w-[300px] h-[300px] sm:w-[420px] sm:h-[420px] rounded-full bg-[#FB7185]/18 dark:bg-[#FB7185]/10 blur-[110px]" />

      {/* Bottom-Right: Crest Lime & Teal */}
      <div className="pjg-blob-3 absolute -bottom-24 -right-32 w-[300px] h-[300px] sm:w-[440px] sm:h-[440px] rounded-full bg-[#7AC143]/24 dark:bg-[#7AC143]/12 blur-[110px]" />
    </div>
  );
}
