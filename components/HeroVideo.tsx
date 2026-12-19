"use client";

import { useEffect, useRef } from "react";

const HERO_VIDEO_SRC =
  "https://res.cloudinary.com/x8b058cz/video/upload/f_mp4,q_auto:eco,w_1280/v1797691147/pragati-jubo-gosthi/hero/hero-full-video.mp4";

export default function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Ensure mobile Safari / Chrome autoplay policy attributes are set on the DOM node.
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
          // Autoplay may be blocked (e.g., iOS Low Power Mode) until first user interaction.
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
    window.addEventListener("touchstart", handleFirstInteraction, { passive: true });
    window.addEventListener("click", handleFirstInteraction, { passive: true });

    return () => {
      video.removeEventListener("canplay", tryPlay);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("touchstart", handleFirstInteraction);
      window.removeEventListener("click", handleFirstInteraction);
    };
  }, []);

  return (
    <video
      ref={videoRef}
      autoPlay
      loop
      muted
      playsInline
      preload="metadata"
      poster="/images/hero-club-squad.jpg"
      aria-hidden="true"
      className="w-full h-full object-cover object-center pointer-events-none"
    >
      <source src={HERO_VIDEO_SRC} type="video/mp4" />
    </video>
  );
}
