import Image from "next/image";

function getMonogram(name: string): string {
  const words = (name || "OP")
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return (words[0] || "OP").slice(0, 2).toUpperCase();
}

export default function TeamLogo({
  name,
  logoUrl,
  isHome = false,
  size = "md",
}: {
  name: string;
  logoUrl?: string;
  isHome?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const sizeClass =
    size === "sm"
      ? "w-7 h-7 text-[10px]"
      : size === "lg"
      ? "w-11 h-11 text-sm"
      : "w-8 h-8 text-xs";

  if (isHome) {
    return (
      <div
        className={`relative ${sizeClass} rounded-full overflow-hidden border border-[#7AC143]/70 bg-white shrink-0`}
      >
        <Image
          src="/images/crest.jpg"
          alt="Pragati Jubo Gosthi"
          fill
          className="object-cover"
          sizes="44px"
        />
      </div>
    );
  }

  if (logoUrl && logoUrl.trim()) {
    return (
      <div
        className={`relative ${sizeClass} rounded-full overflow-hidden border border-white/25 bg-white shrink-0`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoUrl.trim()}
          alt={name}
          className="w-full h-full object-cover"
          loading="lazy"
          decoding="async"
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${sizeClass} rounded-full bg-[#0F5C4D] text-white font-bold flex items-center justify-center border border-white/20 shrink-0 tracking-tight`}
    >
      {getMonogram(name)}
    </div>
  );
}
