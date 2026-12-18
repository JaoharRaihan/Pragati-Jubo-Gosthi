export default function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none"
    >
      {/* Ultra-subtle edge whispers */}
      <div className="pjg-blob-1 absolute -top-24 -left-48 w-[240px] h-[240px] sm:w-[320px] sm:h-[320px] rounded-full bg-[#86EFAC]/8 dark:bg-[#7AC143]/6 blur-[120px]" />
      <div className="pjg-blob-2 absolute top-[24%] -right-48 w-[240px] h-[240px] sm:w-[320px] sm:h-[320px] rounded-full bg-[#7DD3FC]/8 dark:bg-[#38BDF8]/5 blur-[120px]" />
      <div className="pjg-blob-3 absolute top-[62%] -left-48 w-[220px] h-[220px] sm:w-[300px] sm:h-[300px] rounded-full bg-[#FDE68A]/9 dark:bg-[#FBBF24]/5 blur-[120px]" />
      <div className="pjg-blob-1 absolute -bottom-24 -right-48 w-[220px] h-[220px] sm:w-[300px] sm:h-[300px] rounded-full bg-[#A7F3D0]/8 dark:bg-[#10B981]/6 blur-[120px]" />
    </div>
  );
}
