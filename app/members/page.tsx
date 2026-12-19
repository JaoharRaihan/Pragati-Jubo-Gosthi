import { getApprovedMembers } from "@/lib/data";
import ClubMembersSection from "@/components/ClubMembersSection";
import T from "@/components/T";

export const dynamic = "force-dynamic";

export default async function MembersPage() {
  const members = await getApprovedMembers();

  return (
    <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-12 flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#387200] dark:text-[#91DA59]">
          <T
            en="Leadership & Membership • Unity, Service, Progress"
            bn="নেতৃত্ব ও সদস্যপদ • ঐক্য, সেবা, প্রগতি"
          />
        </span>
        <h1 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase tracking-wide text-3xl sm:text-4xl text-[var(--text-primary)]">
          <T
            en="President, Committee & Club Members"
            bn="সভাপতি, কমিটি ও ক্লাব সদস্যবৃন্দ"
          />
        </h1>
      </div>

      <ClubMembersSection members={members} showAllDefault />
    </div>
  );
}
