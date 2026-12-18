import { Calendar, Flame, Shield, Trophy } from "lucide-react";

interface MatchdayTickerProps {
  nextMatchLabel?: string;
  latestResultLabel?: string;
  playerCount: number;
}

export default function MatchdayTicker({
  nextMatchLabel,
  latestResultLabel,
  playerCount,
}: MatchdayTickerProps) {
  const items = [
    {
      icon: Flame,
      text: nextMatchLabel || "UPCOMING FIXTURES & SQUAD DEADLINES LIVE",
    },
    {
      icon: Trophy,
      text: latestResultLabel || "DISTRICT CRICKET CHAMPIONS • EST. 1993",
    },
    {
      icon: Shield,
      text: `${playerCount}+ ACTIVE PLAYERS • CRICKET • FOOTBALL • BADMINTON • VOLLEYBALL • HADUDU`,
    },
    {
      icon: Calendar,
      text: "ALL AGES WELCOME: KIDS (6–12) • YOUTH (13–19) • ADULTS (20–49) • SENIORS (50+)",
    },
  ];

  return (
    <div
      className="pjg-marquee-wrap overflow-hidden bg-[#22272A] text-[#ECF2ED] border-y border-[#7AC143]/40 py-2.5 select-none"
      aria-label="Club announcements ticker"
    >
      <div className="pjg-marquee-track">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex items-center gap-8 pr-8">
            {items.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={`${dup}-${idx}`}
                  className="flex items-center gap-2.5 whitespace-nowrap font-[family-name:var(--font-source-code-pro)] text-xs font-semibold tracking-wider uppercase"
                >
                  <Icon className="w-3.5 h-3.5 text-[#7AC143] shrink-0" />
                  <span>{item.text}</span>
                  <span className="text-[#7AC143] ml-4" aria-hidden="true">
                    •
                  </span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
