import { isAdminAuthenticated } from "@/lib/auth";
import {
  getAllMembersAdmin,
  getFields,
  getGalleryImages,
  getMatches,
  getPlayers,
  getSquadBanner,
} from "@/lib/data";
import AdminDashboardClient from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authed = await isAdminAuthenticated();
  const [players, matches, gallery, members, fields, squadBanner] = authed
    ? await Promise.all([
        getPlayers(),
        getMatches(),
        getGalleryImages(),
        getAllMembersAdmin(),
        getFields(),
        getSquadBanner(),
      ])
    : [[], [], [], [], [], undefined];

  return (
    <AdminDashboardClient
      initialAuthenticated={authed}
      initialPlayers={players}
      initialMatches={matches}
      initialGallery={gallery}
      initialMembers={members}
      initialFields={fields}
      initialSquadBanner={squadBanner}
    />
  );
}
