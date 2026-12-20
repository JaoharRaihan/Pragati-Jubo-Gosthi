import { getMatches } from "@/lib/data";
import MatchesClient from "@/components/MatchesClient";
import T from "@/components/T";

export const revalidate = 30;

export default async function MatchesPage() {
  const matches = await getMatches();

  return (
    <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-12 flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#387200] dark:text-[#91DA59]">
          <T
            en="Fixtures, Deadlines & Results"
            bn="খেলার সময়সূচি, শেষ সময় ও ফলাফল"
          />
        </span>
        <h1 className="font-[family-name:var(--font-radio-canada)] font-bold text-3xl sm:text-4xl text-[var(--text-primary)]">
          <T en="Match Schedule & Deadlines" bn="খেলার সময়সূচি ও শেষ সময়" />
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-2xl">
          <T
            en="Live countdowns to upcoming squad registration deadlines and match kickoffs, plus our recent tournament results."
            bn="আসন্ন খেলার দল নির্ধারণের শেষ সময়, ম্যাচ শুরুর কাউন্টডাউন, লাইভ স্কোর ও পূর্ববর্তী ফলাফল দেখুন।"
          />
        </p>
      </div>

      <MatchesClient matches={matches} showAllDefault />
    </div>
  );
}
