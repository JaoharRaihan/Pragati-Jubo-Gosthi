export default function Loading() {
  return (
    <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-12 flex flex-col gap-6 animate-pulse">
      <div className="h-44 sm:h-64 rounded-3xl bg-[#135604]/15 dark:bg-white/10" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="h-36 rounded-2xl bg-[#135604]/10 dark:bg-white/5" />
        <div className="h-36 rounded-2xl bg-[#135604]/10 dark:bg-white/5" />
        <div className="h-36 rounded-2xl bg-[#135604]/10 dark:bg-white/5 hidden lg:block" />
      </div>
    </div>
  );
}
