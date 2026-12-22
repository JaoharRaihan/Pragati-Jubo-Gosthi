export interface ParsedStream {
  provider: "youtube" | "facebook" | "other";
  embedUrl: string | null;
  originalUrl: string;
}

export function parseLiveStreamUrl(rawUrl?: string): ParsedStream | null {
  const url = (rawUrl || "").trim();
  if (!url) return null;

  try {
    const parsed = new URL(url.startsWith("http") ? url : `https://${url}`);
    const host = parsed.hostname.toLowerCase();

    // YouTube: watch?v=, youtu.be/, live/, shorts/, embed/
    if (host.includes("youtube.com") || host.includes("youtu.be")) {
      let videoId = "";
      if (host.includes("youtu.be")) {
        videoId = parsed.pathname.replace(/^\/+/, "").split("/")[0] || "";
      } else if (parsed.searchParams.get("v")) {
        videoId = parsed.searchParams.get("v") || "";
      } else {
        const parts = parsed.pathname.split("/").filter(Boolean);
        const idx = parts.findIndex(
          (p) => p === "live" || p === "shorts" || p === "embed"
        );
        if (idx !== -1 && parts[idx + 1]) {
          videoId = parts[idx + 1];
        }
      }
      if (videoId) {
        return {
          provider: "youtube",
          embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0&playsinline=1`,
          originalUrl: parsed.toString(),
        };
      }
    }

    // Facebook: facebook.com/.../videos/..., fb.watch/...
    if (host.includes("facebook.com") || host.includes("fb.watch")) {
      return {
        provider: "facebook",
        embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(parsed.toString())}&show_text=false&autoplay=true`,
        originalUrl: parsed.toString(),
      };
    }

    return {
      provider: "other",
      embedUrl: null,
      originalUrl: parsed.toString(),
    };
  } catch {
    return null;
  }
}
