"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

const HERO_VIDEO_DESKTOP =
  "https://res.cloudinary.com/x8b058cz/video/upload/f_mp4,q_auto:eco,w_960/v1797691147/pragati-jubo-gosthi/hero/hero-full-video.mp4";
const HERO_VIDEO_MOBILE =
  "https://res.cloudinary.com/x8b058cz/video/upload/f_mp4,q_auto:low,w_480/v1797691147/pragati-jubo-gosthi/hero/hero-full-video.mp4";

function subscribeToViewport(callback: () => void) {
  window.addEventListener("resize", callback);
  return () => window.removeEventListener("resize", callback);
}

function getHeroVideoSnapshot(): string | null {
  const nav = navigator as Navigator & {
    connection?: {
      saveData?: boolean;
      effectiveType?: string;
      downlink?: number;
    };
  };
  const conn = nav.connection;
  if (
    conn?.saveData ||
    conn?.effectiveType === "slow-2g" ||
    conn?.effectiveType === "2g" ||
    conn?.effectiveType === "3g" ||
    (typeof conn?.downlink === "number" && conn.downlink > 0 && conn.downlink < 1.2)
  ) {
    return null;
  }
  return window.innerWidth >= 768 ? HERO_VIDEO_DESKTOP : HERO_VIDEO_MOBILE;
}

function getHeroVideoServerSnapshot(): string | null {
  return null;
}

export default function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const videoSrc = useSyncExternalStore(
    subscribeToViewport,
    getHeroVideoSnapshot,
    getHeroVideoServerSnapshot
  );

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !videoSrc) return;

    video.muted = true;
    video.defaultMuted = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");

    const tryPlay = () => {
      if (!videoRef.current) return;
      videoRef.current.muted = true;
      const playPromise = videoRef.current.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          // Autoplay may be blocked until first user interaction.
        });
      }
    };

    tryPlay();

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        tryPlay();
      }
    };

    const handleFirstInteraction = () => {
      tryPlay();
      window.removeEventListener("touchstart", handleFirstInteraction);
      window.removeEventListener("click", handleFirstInteraction);
    };

    video.addEventListener("canplay", tryPlay);
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("touchstart", handleFirstInteraction, {
      passive: true,
    });
    window.addEventListener("click", handleFirstInteraction, { passive: true });

    return () => {
      video.removeEventListener("canplay", tryPlay);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("touchstart", handleFirstInteraction);
      window.removeEventListener("click", handleFirstInteraction);
    };
  }, [videoSrc]);

  if (!videoSrc) {
    return null;
  }

  return (
    <video
      ref={videoRef}
      key={videoSrc}
      autoPlay
      loop
      muted
      playsInline
      preload="metadata"
      aria-hidden="true"
      className="w-full h-full object-cover object-center pointer-events-none"
    >
      <source src={videoSrc} type="video/mp4" />
    </video>
  );
}
