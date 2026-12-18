import Link from "next/link";
import Image from "next/image";

export default function Footer() {
  return (
    <footer className="bg-[#22272A] text-[#ECF2ED] border-t border-[#41493C]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10 rounded-full overflow-hidden border-2 border-[#7AC143]">
              <Image
                src="/images/crest.jpg"
                alt="Pragati Jubo Gosthi Crest"
                fill
                className="object-cover"
                sizes="40px"
              />
            </div>
            <div>
              <p className="font-[family-name:var(--font-radio-canada)] font-bold text-lg">
                Pragati Jubo Gosthi
              </p>
              <p className="font-[family-name:var(--font-source-code-pro)] text-xs text-[#91DA59]">
                EST. 1993 • TURF &amp; HERITAGE
              </p>
            </div>
          </div>
          <p className="text-sm text-[#C1C9B8] leading-relaxed">
            Where every generation plays — Cricket, Football, Badminton,
            Volleyball, Hadudu, and community athletics since 1993.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="font-[family-name:var(--font-radio-canada)] font-semibold text-sm uppercase tracking-wider text-[#91DA59]">
            Club Hub
          </h3>
          <div className="grid grid-cols-2 gap-2 text-sm text-[#C1C9B8]">
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <Link href="/players" className="hover:text-white transition-colors">
              Squad Roster
            </Link>
            <Link href="/matches" className="hover:text-white transition-colors">
              Match Deadlines
            </Link>
            <Link href="/gallery" className="hover:text-white transition-colors">
              Old Memories
            </Link>
            <Link href="/admin" className="hover:text-white transition-colors">
              Admin Control
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="font-[family-name:var(--font-radio-canada)] font-semibold text-sm uppercase tracking-wider text-[#91DA59]">
            Home Ground
          </h3>
          <p className="text-sm text-[#C1C9B8]">
            Pragati Central Turf Ground &amp; Covered Court B
          </p>
          <p className="font-[family-name:var(--font-source-code-pro)] text-xs text-[#A8F08E]">
            Open Daily: 06:00 AM – 10:00 PM
          </p>
        </div>
      </div>

      <div className="border-t border-[#343B37] py-4 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#8B9384]">
          <p>© {new Date().getFullYear()} Pragati Jubo Gosthi. Est. 1993.</p>
          <p>Built for our society players &amp; supporters.</p>
        </div>
      </div>
    </footer>
  );
}
