export default function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none"
    >
      {/* Left-top Crest Lime glow */}
      <div className="pjg-blob-1 absolute -top-24 -left-32 w-[360px] h-[360px] sm:w-[520px] sm:h-[520px] rounded-full bg-[#7AC143]/25 dark:bg-[#7AC143]/15 blur-3xl" />

      {/* Right-middle Cocktail Emerald-Teal glow */}
      <div className="pjg-blob-2 absolute top-[32%] -right-32 w-[380px] h-[380px] sm:w-[560px] sm:h-[560px] rounded-full bg-gradient-to-br from-[#34D399]/25 via-[#7AC143]/20 to-[#FBBF24]/15 dark:from-[#10B981]/18 dark:to-[#7AC143]/12 blur-3xl" />

      {/* Left-bottom Warm Turf & Gold glow */}
      <div className="pjg-blob-3 absolute -bottom-28 -left-24 w-[340px] h-[340px] sm:w-[500px] sm:h-[500px] rounded-full bg-gradient-to-tr from-[#135604]/20 via-[#ACF771]/25 to-[#38BDF8]/15 dark:from-[#2E6F1E]/20 dark:to-[#7AC143]/10 blur-3xl" />
    </div>
  );
}
