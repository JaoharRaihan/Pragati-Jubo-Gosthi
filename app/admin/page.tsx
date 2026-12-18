import { isAdminAuthenticated } from "@/lib/auth";
import { getGalleryImages, getMatches, getPlayers } from "@/lib/data";
import AdminDashboardClient from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authed = await isAdminAuthenticated();
  const [players, matches, gallery] = authed
    ? await Promise.all([getPlayers(), getMatches(), getGalleryImages()])
    : [[], [], []];

  return (
    <AdminDashboardClient
      initialAuthenticated={authed}
      initialPlayers={players}
      initialMatches={matches}
      initialGallery={gallery}
    />
  );
}
