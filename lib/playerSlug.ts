export function getPlayerSlug(name: string, fallbackId?: string): string {
  const cleaned = (name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  return cleaned || fallbackId || "player";
}

export function getMemberSlug(name: string, fallbackId?: string): string {
  const cleaned = (name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  return cleaned || fallbackId || "member";
}
