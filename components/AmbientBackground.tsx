export default function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none"
    >
      {/* Very soft, eye-friendly pastel side glows */}
      <div className="pjg-blob-1 absolute -top-20 -left-40 w-[340px] h-[340px] sm:w-[460px] sm:h-[460px] rounded-full bg-[#86EFAC]/15 dark:bg-[#7AC143]/10 blur-[120px]" />
      <div className="pjg-blob-2 absolute top-[18%] -right-40 w-[340px] h-[340px] sm:w-[460px] sm:h-[460px] rounded-full bg-[#7DD3FC]/15 dark:bg-[#38BDF8]/8 blur-[120px]" />
      <div className="pjg-blob-3 absolute top-[55%] -left-40 w-[320px] h-[320px] sm:w-[420px] sm:h-[420px] rounded-full bg-[#FDE68A]/18 dark:bg-[#FBBF24]/8 blur-[120px]" />
      <div className="pjg-blob-1 absolute -bottom-24 -right-36 w-[320px] h-[320px] sm:w-[420px] sm:h-[420px] rounded-full bg-[#A7F3D0]/15 dark:bg-[#10B981]/10 blur-[120px]" />
    </div>
  );
}
