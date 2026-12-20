import { revalidatePath } from "next/cache";

export function revalidateClubPaths(extraPaths: string[] = []) {
  try {
    revalidatePath("/");
    revalidatePath("/matches");
    revalidatePath("/players");
    revalidatePath("/members");
    revalidatePath("/gallery");
    revalidatePath("/grounds");
    for (const p of extraPaths) {
      revalidatePath(p);
    }
  } catch {
    // Ignore revalidation errors outside request context
  }
}
