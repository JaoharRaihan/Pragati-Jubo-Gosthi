import { getApprovedMembers } from "@/lib/data";
import ClubMembersSection from "@/components/ClubMembersSection";

export const dynamic = "force-dynamic";

export default async function MembersPage() {
  const members = await getApprovedMembers();

  return (
    <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-12">
      <ClubMembersSection members={members} showAllDefault />
    </div>
  );
}
