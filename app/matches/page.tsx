import { getMatches } from "@/lib/data";
import MatchesClient from "@/components/MatchesClient";

export const dynamic = "force-dynamic";

export default async function MatchesPage() {
  const matches = await getMatches();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#387200] dark:text-[#91DA59]">
          Fixtures, Deadlines &amp; Results
        </span>
        <h1 className="font-[family-name:var(--font-radio-canada)] font-bold text-3xl sm:text-4xl text-[var(--text-primary)]">
          Match Schedule &amp; Deadlines
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-2xl">
          Live countdowns to upcoming squad registration deadlines and match
          kickoffs, plus our recent tournament results.
        </p>
      </div>

      <MatchesClient matches={matches} showAllDefault />
    </div>
  );
}
