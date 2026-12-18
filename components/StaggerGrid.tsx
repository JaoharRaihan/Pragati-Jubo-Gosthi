"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

interface StaggerGridProps {
  children: React.ReactNode;
  className?: string;
  immediate?: boolean;
}

export default function StaggerGrid({
  children,
  className = "",
  immediate = false,
}: StaggerGridProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const targets = el.querySelectorAll(":scope > *");
      if (!targets.length) return;

      gsap.from(targets, {
        opacity: 0,
        y: 20,
        scale: 0.95,
        duration: 0.45,
        stagger: {
          each: 0.07,
          from: "start",
          grid: "auto",
        },
        ease: "back.out(1.4)",
        clearProps: "transform,opacity",
        ...(immediate
          ? {}
          : {
              scrollTrigger: {
                trigger: el,
                start: "top 86%",
                once: true,
              },
            }),
      });
    }, containerRef);

    return () => ctx.revert();
  }, [immediate]);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}
