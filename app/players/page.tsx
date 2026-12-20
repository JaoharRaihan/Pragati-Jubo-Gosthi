import { getPlayers, getSquadBanner } from "@/lib/data";
import PlayersClient from "@/components/PlayersClient";

export const revalidate = 30;

export default async function PlayersPage() {
  const [players, squadBanner] = await Promise.all([
    getPlayers(),
    getSquadBanner(),
  ]);

  return (
    <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-12 flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#B47B00] dark:text-[#FACC15]">
          Pragati Jubo Gosthi • Est. 1993
        </span>
        <h1 className="font-[family-name:var(--font-radio-canada)] font-bold text-3xl sm:text-4xl text-[var(--text-primary)]">
          Club Players &amp; Squad Roster
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-2xl">
          Browse our active athletes across Cricket, Football, Badminton,
          Volleyball, and Hadudu. Click any player card to view their full
          profile and highlights.
        </p>
      </div>

      <PlayersClient players={players} squadBanner={squadBanner} />
    </div>
  );
}
