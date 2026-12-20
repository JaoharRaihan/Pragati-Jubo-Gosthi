import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getMatchById } from "@/lib/data";
import MatchCenterClient from "@/components/MatchCenterClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const match = await getMatchById(id);

  if (!match) {
    return {
      title: "Match Not Found | Pragati Jubo Gosthi",
    };
  }

  const statusText =
    match.status === "live"
      ? "LIVE"
      : match.status === "completed"
      ? match.resultBadge || "Result"
      : "Upcoming";

  return {
    title: `Pragati Jubo Gosthi vs ${match.opponent} (${statusText}) | Pragati Jubo Gosthi`,
    description: `${match.title} • ${match.venue}${
      match.teamScore ? ` • Pragati ${match.teamScore}` : ""
    }${match.opponentScore ? ` vs ${match.opponentScore}` : ""}`,
  };
}

export default async function MatchDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const match = await getMatchById(id);

  if (!match) {
    notFound();
  }

  return <MatchCenterClient initialMatch={match} />;
}
