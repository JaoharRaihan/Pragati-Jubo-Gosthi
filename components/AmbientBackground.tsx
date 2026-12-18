export default function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none"
    >
      {/* Balanced, gentle multi-color edge glows */}
      <div className="pjg-blob-1 absolute -top-20 -left-36 w-[280px] h-[280px] sm:w-[380px] sm:h-[380px] rounded-full bg-[#4ADE80]/16 dark:bg-[#7AC143]/10 blur-[100px]" />
      <div className="pjg-blob-2 absolute top-[20%] -right-36 w-[280px] h-[280px] sm:w-[380px] sm:h-[380px] rounded-full bg-[#38BDF8]/15 dark:bg-[#38BDF8]/9 blur-[100px]" />
      <div className="pjg-blob-3 absolute top-[55%] -left-36 w-[260px] h-[260px] sm:w-[360px] sm:h-[360px] rounded-full bg-[#FBBF24]/15 dark:bg-[#FBBF24]/8 blur-[100px]" />
      <div className="pjg-blob-1 absolute -bottom-20 -right-36 w-[260px] h-[260px] sm:w-[360px] sm:h-[360px] rounded-full bg-[#FB7185]/14 dark:bg-[#FB7185]/8 blur-[100px]" />
    </div>
  );
}
