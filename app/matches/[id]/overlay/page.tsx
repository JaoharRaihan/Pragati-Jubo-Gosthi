import { notFound } from "next/navigation";
import { getMatchById } from "@/lib/data";
import BroadcastOverlayClient from "@/components/BroadcastOverlayClient";

export const dynamic = "force-dynamic";

export default async function MatchOverlayPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const match = await getMatchById(id);
  if (!match) notFound();

  return (
    <div className="min-h-screen w-full bg-transparent">
      <BroadcastOverlayClient initialMatch={match} />
    </div>
  );
}
