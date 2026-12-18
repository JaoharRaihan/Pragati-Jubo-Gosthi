"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";

interface CountdownTimerProps {
  targetIso: string;
  label: string;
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
  urgentHours = 48,
  compact = false,
}: CountdownTimerProps) {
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
        <span>{label}: Closed</span>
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
            : "bg-[#ACF771] text-[#183800]"
        }`}
      >
        <Clock className="w-3.5 h-3.5 shrink-0" />
        <span>
          {label}: {timeLeft.days}d {String(timeLeft.hours).padStart(2, "0")}h{" "}
          {String(timeLeft.minutes).padStart(2, "0")}m{" "}
          {String(timeLeft.seconds).padStart(2, "0")}s
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-semibold uppercase tracking-wider text-[#A8F08E] flex items-center gap-1.5">
        <Clock className="w-3.5 h-3.5" />
        {label}
      </span>
      <div className="grid grid-cols-4 gap-2">
        {[
          { val: timeLeft.days, unit: "Days" },
          { val: timeLeft.hours, unit: "Hrs" },
          { val: timeLeft.minutes, unit: "Min" },
          { val: timeLeft.seconds, unit: "Sec" },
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
