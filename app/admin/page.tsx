import { isAdminAuthenticated } from "@/lib/auth";
import {
  getAllMembersAdmin,
  getFacebookPosts,
  getFields,
  getGalleryImages,
  getMatches,
  getPlayers,
} from "@/lib/data";
import AdminDashboardClient from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authed = await isAdminAuthenticated();
  const [players, matches, gallery, members, fields, facebookPosts] = authed
    ? await Promise.all([
        getPlayers(),
        getMatches(),
        getGalleryImages(),
        getAllMembersAdmin(),
        getFields(),
        getFacebookPosts(),
      ])
    : [[], [], [], [], [], []];

  return (
    <AdminDashboardClient
      initialAuthenticated={authed}
      initialPlayers={players}
      initialMatches={matches}
      initialGallery={gallery}
      initialMembers={members}
      initialFields={fields}
      initialFacebookPosts={facebookPosts}
    />
  );
}
