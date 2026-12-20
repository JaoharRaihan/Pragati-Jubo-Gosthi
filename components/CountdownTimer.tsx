"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

interface CountdownTimerProps {
  targetIso: string;
  label: string;
  labelBn?: string;
  urgentHours?: number;
  compact?: boolean;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
  totalHours: number;
}

function calcTimeLeft(targetIso: string): TimeLeft {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (diff <= 0 || Number.isNaN(diff)) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      expired: true,
      totalHours: 0,
    };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return {
    days,
    hours,
    minutes,
    seconds,
    expired: false,
    totalHours: diff / 3600000,
  };
}

export default function CountdownTimer({
  targetIso,
  label,
  labelBn,
  urgentHours = 48,
  compact = false,
}: CountdownTimerProps) {
  const { t } = useLanguage();
  const displayLabel = labelBn ? t(label, labelBn) : label;
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() =>
    calcTimeLeft(targetIso)
  );

  useEffect(() => {
    setTimeLeft(calcTimeLeft(targetIso));
    const timer = setInterval(() => {
      setTimeLeft(calcTimeLeft(targetIso));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetIso]);

  if (timeLeft.expired) {
    return (
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FFDAD6] text-[#93000A]">
        <Clock className="w-3.5 h-3.5" />
        <span>
          {displayLabel}: {t("Closed", "সময় শেষ")}
        </span>
      </div>
    );
  }

  const isUrgent = timeLeft.totalHours <= urgentHours;

  if (compact) {
    return (
      <div
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tabular-nums font-[family-name:var(--font-source-code-pro)] ${
          isUrgent
            ? "bg-[#FFDAD6] text-[#93000A]"
            : "bg-[#FDE047] text-[#183800] border border-[#FACC15]"
        }`}
      >
        <Clock className="w-3.5 h-3.5 shrink-0" />
        <span>
          {displayLabel}: {timeLeft.days}
          {t("d", "দিন")} {String(timeLeft.hours).padStart(2, "0")}
          {t("h", "ঘ")} {String(timeLeft.minutes).padStart(2, "0")}
          {t("m", "মি")} {String(timeLeft.seconds).padStart(2, "0")}
          {t("s", "সে")}
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-semibold uppercase tracking-wider text-[#A8F08E] flex items-center gap-1.5">
        <Clock className="w-3.5 h-3.5" />
        {displayLabel}
      </span>
      <div className="grid grid-cols-4 gap-2">
        {[
          { val: timeLeft.days, unit: t("Days", "দিন") },
          { val: timeLeft.hours, unit: t("Hrs", "ঘণ্টা") },
          { val: timeLeft.minutes, unit: t("Min", "মিনিট") },
          { val: timeLeft.seconds, unit: t("Sec", "সেকেন্ড") },
        ].map((item) => (
          <div
            key={item.unit}
            className="rounded-xl bg-black/30 border border-white/15 px-2.5 py-2 text-center"
          >
            <div className="font-[family-name:var(--font-source-code-pro)] font-bold text-lg sm:text-xl text-white tabular-nums">
              {String(item.val).padStart(2, "0")}
            </div>
            <div className="text-[10px] uppercase tracking-wider text-[#C1C9B8]">
              {item.unit}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
