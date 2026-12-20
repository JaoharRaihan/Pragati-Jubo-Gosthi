"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCw, WifiOff } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("App error boundary:", error);
  }, [error]);

  return (
    <div className="max-w-lg mx-auto w-full px-4 py-16 text-center flex flex-col items-center gap-4">
      <div className="w-14 h-14 rounded-full bg-[#135604]/15 text-[#135604] dark:text-[#91DA59] flex items-center justify-center">
        <WifiOff className="w-7 h-7" />
      </div>
      <h1 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase text-3xl text-[var(--text-primary)]">
        Connection Was Slow
      </h1>
      <p className="text-sm text-[var(--text-muted)] leading-relaxed">
        The page took too long to load on your network. Tap retry below to reload
        immediately.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-[#135604] text-white hover:bg-[#2E6F1E] cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          Retry Page
        </button>
        <Link
          href="/"
          className="px-5 py-2.5 rounded-full text-sm font-semibold bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[#7AC143]"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
