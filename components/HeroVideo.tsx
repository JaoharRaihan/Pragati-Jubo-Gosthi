"use client";

import { useEffect, useRef, useState } from "react";

const HERO_VIDEO_DESKTOP =
  "https://res.cloudinary.com/x8b058cz/video/upload/f_mp4,q_auto:eco,w_1280/v1797691147/pragati-jubo-gosthi/hero/hero-full-video.mp4";
const HERO_VIDEO_MOBILE =
  "https://res.cloudinary.com/x8b058cz/video/upload/f_mp4,q_auto:eco,w_720/v1797691147/pragati-jubo-gosthi/hero/hero-full-video.mp4";

export default function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoSrc, setVideoSrc] = useState<string | null>(HERO_VIDEO_MOBILE);

  useEffect(() => {
    const nav = navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    };
    const conn = nav.connection;
    if (
      conn?.saveData ||
      conn?.effectiveType === "slow-2g" ||
      conn?.effectiveType === "2g"
    ) {
      setVideoSrc(null);
      return;
    }
    setVideoSrc(
      window.innerWidth >= 768 ? HERO_VIDEO_DESKTOP : HERO_VIDEO_MOBILE
    );
  }, []);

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
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src="/images/hero-club-squad.jpg"
        alt=""
        aria-hidden="true"
        className="w-full h-full object-cover object-center pointer-events-none"
      />
    );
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
      poster="/images/hero-club-squad.jpg"
      aria-hidden="true"
      className="w-full h-full object-cover object-center pointer-events-none"
    >
      <source src={videoSrc} type="video/mp4" />
    </video>
  );
}
