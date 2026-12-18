"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Menu, X, Sun, Moon, ShieldCheck } from "lucide-react";

const NAV_LINKS = [
  { href: "/#matches", label: "Matches" },
  { href: "/#players", label: "Players" },
  { href: "/#members", label: "Committee" },
  { href: "/#gallery", label: "Memories" },
  { href: "/#grounds", label: "Grounds" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("pjg-theme");
    if (saved === "dark") {
      document.documentElement.classList.add("dark");
      setIsDark(true);
    }
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    if (next) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("pjg-theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("pjg-theme", "light");
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5 group min-w-0">
          <div className="relative w-9 h-9 rounded-full overflow-hidden border-2 border-[#7AC143] shrink-0 bg-[#22272A]">
            <Image
              src="/images/crest.jpg"
              alt="Pragati Jubo Gosthi Crest"
              fill
              className="object-cover"
              sizes="36px"
            />
          </div>
          <div className="leading-tight truncate">
            <span className="font-[family-name:var(--font-radio-canada)] font-bold text-base tracking-tight block text-[var(--text-primary)] truncate">
              Pragati Jubo Gosthi
            </span>
            <span className="font-[family-name:var(--font-source-code-pro)] text-[10px] font-semibold uppercase tracking-wider text-[#387200] dark:text-[#91DA59]">
              Est. 1993
            </span>
          </div>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="px-4 py-2 rounded-full text-sm font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-low)] transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-low)] text-[var(--text-primary)] hover:border-[#7AC143] transition-colors cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <Link
            href="/admin"
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold bg-[#22272A] text-white hover:bg-[#135604] border border-[#7AC143]/40 transition-colors"
          >
            <ShieldCheck className="w-4 h-4 text-[#7AC143]" />
            Admin
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className="md:hidden p-2.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-low)] text-[var(--text-primary)] cursor-pointer"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-4 flex flex-col gap-2">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="px-4 py-3 rounded-xl text-sm font-semibold text-[var(--text-primary)] bg-[var(--bg-surface-low)]"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/admin"
            onClick={() => setMobileOpen(false)}
            className="px-4 py-3 rounded-xl text-sm font-semibold bg-[#22272A] text-white flex items-center gap-2"
          >
            <ShieldCheck className="w-4 h-4 text-[#7AC143]" />
            Admin Control Panel
          </Link>
        </div>
      )}
    </header>
  );
}
