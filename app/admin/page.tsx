import { isAdminAuthenticated } from "@/lib/auth";
import {
  getAllMembersAdmin,
  getFields,
  getGalleryImages,
  getMatches,
  getPlayers,
} from "@/lib/data";
import AdminDashboardClient from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authed = await isAdminAuthenticated();
  const [players, matches, gallery, members, fields] = authed
    ? await Promise.all([
        getPlayers(),
        getMatches(),
        getGalleryImages(),
        getAllMembersAdmin(),
        getFields(),
      ])
    : [[], [], [], [], []];

  return (
    <AdminDashboardClient
      initialAuthenticated={authed}
      initialPlayers={players}
      initialMatches={matches}
      initialGallery={gallery}
      initialMembers={members}
      initialFields={fields}
    />
  );
}
