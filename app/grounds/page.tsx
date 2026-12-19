import { getFields } from "@/lib/data";
import GroundExplorer from "@/components/GroundExplorer";

export const dynamic = "force-dynamic";

export default async function GroundsPage() {
  const fields = await getFields();

  return (
    <div className="w-full py-4">
      <GroundExplorer fields={fields} showAllDefault />
    </div>
  );
}
