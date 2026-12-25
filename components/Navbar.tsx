"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";

const THEME_EVENT = "pjg-theme-change";

function subscribeTheme(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(THEME_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(THEME_EVENT, callback);
  };
}

function getThemeSnapshot(): boolean {
  try {
    return localStorage.getItem("pjg-theme") === "dark";
  } catch {
    return false;
  }
}

function getThemeServerSnapshot(): boolean {
  return false;
}
import { Languages, Menu, X, Sun, Moon } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const isDark = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot
  );
  const pathname = usePathname();
  const { lang, toggleLang, t } = useLanguage();

  const navLinks = [
    { href: "/matches", label: t("Matches", "খেলা") },
    { href: "/players", label: t("Players", "খেলোয়াড়") },
    { href: "/members", label: t("Committee", "কমিটি") },
    { href: "/gallery", label: t("Memories", "স্মৃতি") },
    { href: "/grounds", label: t("Grounds", "মাঠ") },
    { href: "/courses", label: t("Courses", "কোর্স") },
  ];

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  const toggleTheme = () => {
    const next = !isDark;
    queueMicrotask(() => window.dispatchEvent(new Event(THEME_EVENT)));
    try {
      if (next) {
        document.documentElement.classList.add("dark");
        localStorage.setItem("pjg-theme", "dark");
      } else {
        document.documentElement.classList.remove("dark");
        localStorage.setItem("pjg-theme", "light");
      }
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5 group min-w-0">
          <div className="relative w-9 h-9 rounded-full overflow-hidden border-2 border-[#FACC15]/80 shrink-0 bg-[#22272A]">
            <Image
              src="/images/crest.jpg"
              alt="Pragati Jubo Gosthi Crest"
              fill
              className="object-cover"
              sizes="36px"
            />
          </div>
          <div className="leading-tight truncate">
            <span className="font-[family-name:var(--font-radio-canada)] font-bold text-sm sm:text-base tracking-tight block text-[var(--text-primary)] truncate">
              {t("Pragati Jubo Gosthi", "প্রগতি যুব গোষ্ঠী")}
            </span>
            <span className="font-[family-name:var(--font-source-code-pro)] text-[10px] font-semibold uppercase tracking-wider text-[#387200] dark:text-[#91DA59]">
              {t("Est. 1993", "প্রতিষ্ঠিত ১৯৯৩")}
            </span>
          </div>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1"
        >
          {navLinks.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                  active
                    ? "bg-[#135604] text-white"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-low)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {/* Bangla / English Translator Toggle */}
          <button
            type="button"
            onClick={toggleLang}
            aria-label="Switch language between English and Bangla"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-surface-low)] text-[var(--text-primary)] hover:border-[#7AC143] transition-colors cursor-pointer"
          >
            <Languages className="w-3.5 h-3.5 text-[#7AC143]" />
            <span>{lang === "en" ? "বাংলা" : "EN"}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2.5 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-low)] text-[var(--text-primary)] hover:border-[#7AC143] transition-colors cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className="md:hidden p-2.5 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-low)] text-[var(--text-primary)] cursor-pointer"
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
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="px-4 py-3 rounded-xl text-sm font-semibold text-[var(--text-primary)] bg-[var(--bg-surface-low)]"
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
