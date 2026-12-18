"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, Sun, Moon, ShieldCheck } from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/players", label: "Players" },
  { href: "/matches", label: "Matches" },
  { href: "/gallery", label: "Gallery" },
];

export default function Navbar() {
  const pathname = usePathname();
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative w-10 h-10 rounded-full overflow-hidden border-2 border-[#7AC143] shrink-0 bg-[#22272A]">
            <Image
              src="/images/crest.jpg"
              alt="Pragati Jubo Gosthi Crest"
              fill
              className="object-cover"
              sizes="40px"
            />
          </div>
          <div className="leading-tight">
            <span className="font-[family-name:var(--font-radio-canada)] font-bold text-base sm:text-lg tracking-tight block text-[var(--text-primary)] group-hover:text-[#135604] dark:group-hover:text-[#91D87A] transition-colors">
              Pragati Jubo Gosthi
            </span>
            <span className="font-[family-name:var(--font-source-code-pro)] text-[11px] font-semibold uppercase tracking-wider text-[#387200] dark:text-[#91DA59]">
              Est. 1993 • Society Sports Club
            </span>
          </div>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1"
        >
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                  active
                    ? "bg-[#135604] text-white dark:bg-[#91D87A] dark:text-[#063900]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-low)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle light or stadium night mode"
            className="p-2.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-low)] text-[var(--text-primary)] hover:border-[#7AC143] transition-colors"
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
            className="md:hidden p-2.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-low)] text-[var(--text-primary)]"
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
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`px-4 py-2.5 rounded-xl text-sm font-semibold ${
                  active
                    ? "bg-[#135604] text-white dark:bg-[#91D87A] dark:text-[#063900]"
                    : "text-[var(--text-primary)] bg-[var(--bg-surface-low)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/admin"
            onClick={() => setMobileOpen(false)}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#22272A] text-white flex items-center gap-2"
          >
            <ShieldCheck className="w-4 h-4 text-[#7AC143]" />
            Admin Control Panel
          </Link>
        </div>
      )}
    </header>
  );
}
