"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 420);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
      className="fixed bottom-5 right-5 z-40 w-11 h-11 rounded-full bg-[#135604] text-[#ACF771] border-2 border-[#7AC143] shadow-lg hover:bg-[#2E6F1E] transition-all flex items-center justify-center cursor-pointer"
    >
      <ArrowUp className="w-5 h-5" />
    </button>
  );
}
