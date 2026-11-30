"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Play, X } from "lucide-react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { DISCOVER_MOTION, DISCOVER_VIEWPORT, MOTION_EASE_OUT } from "@/lib/motion";

const POSTER_SRC = "/images/showreel/poster.jpg";
const FALLBACK_POSTER_SRC = "/images/hero.jpg";
const VIDEO_SRC = "/videos/showreel.mp4";

/**
 * Showreel section featuring editorial mixed sans/italic-serif display typography
 * and a cinematic rounded video showcase with interactive playback.
 */
export function ShowreelSection() {
  const frameRef = useRef<HTMLDivElement>(null);
  const [posterSrc, setPosterSrc] = useState(POSTER_SRC);
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoMissing, setVideoMissing] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: frameRef,
    offset: ["start end", "end start"],
  });

  const imageY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [-18, 18]
  );

  useEffect(() => {
    if (!isPlaying) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsPlaying(false);
        setVideoMissing(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isPlaying]);

  const headerCfg = DISCOVER_MOTION.header;

  return (
    <section
      id="showreel"
      aria-labelledby="showreel-heading"
      className="w-full bg-surface-section py-20 md:py-28"
    >
      <div className="mx-auto w-full max-w-[var(--spacing-container-max)] px-6 md:px-10">
        {/* Centered header: Showreel label + mixed sans / italic-serif headline */}
        <header className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <motion.span
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, y: headerCfg.initialY }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={DISCOVER_VIEWPORT}
            transition={{
              duration: prefersReducedMotion ? 0 : headerCfg.duration,
              ease: headerCfg.ease,
            }}
            className="text-[12px] font-medium tracking-[0.01em] text-ink-muted will-change-transform"
          >
            Showreel
          </motion.span>

          <motion.h2
            id="showreel-heading"
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, y: headerCfg.initialY }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={DISCOVER_VIEWPORT}
            transition={{
              duration: prefersReducedMotion ? 0 : headerCfg.duration,
              delay: prefersReducedMotion ? 0 : headerCfg.stagger,
              ease: headerCfg.ease,
            }}
            className="mt-2.5 text-[36px] sm:text-[48px] lg:text-[58px] font-normal leading-[1.06] tracking-[-0.035em] text-brand-navy will-change-transform"
          >
            Real estate choice
            <br />
            <span className="font-serif italic font-normal tracking-[-0.01em] text-[1.08em] pr-1.5">
              should feel
            </span>{" "}
            inspiring
          </motion.h2>
        </header>

        {/* Cinematic rounded video showcase */}
        <motion.div
          ref={frameRef}
          initial={
            prefersReducedMotion
              ? false
              : { opacity: 0, y: 32, scale: 0.97 }
          }
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.75,
            ease: MOTION_EASE_OUT,
          }}
          className="mt-10 md:mt-14 relative aspect-[16/9] lg:aspect-[16/8.6] w-full overflow-hidden rounded-[var(--radius-step-card)] bg-brand-navy will-change-transform"
        >
          {!isPlaying ? (
            <button
              type="button"
              onClick={() => {
                setVideoMissing(false);
                setIsPlaying(true);
              }}
              aria-label="Play Kelly's Real Estate showreel"
              className="group relative block h-full w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-navy"
            >
              <motion.div
                style={{ y: imageY }}
                className="relative -top-[18px] h-[calc(100%+36px)] w-full will-change-transform"
              >
                <Image
                  src={posterSrc}
                  alt="Golden-hour coastal architectural showcase for Kelly's Real Estate showreel"
                  fill
                  sizes="(min-width: 1440px) 1360px, 94vw"
                  onError={() => {
                    if (posterSrc !== FALLBACK_POSTER_SRC) {
                      setPosterSrc(FALLBACK_POSTER_SRC);
                    }
                  }}
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                />
              </motion.div>

              {/* Subtle vignette to ensure play button clarity */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-black/10 transition-colors duration-300 group-hover:bg-black/20"
              />

              {/* Centered circular glass play button */}
              <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 inline-flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-black/45 text-hero-text backdrop-blur-md border border-white/20 transition-transform duration-200 ease-out group-hover:scale-110 group-hover:bg-black/60">
                <Play
                  className="h-5 w-5 sm:h-6 sm:w-6 translate-x-[1px] fill-current"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </span>
            </button>
          ) : (
            <div className="relative flex h-full w-full items-center justify-center bg-brand-navy">
              {!videoMissing ? (
                <video
                  src={VIDEO_SRC}
                  poster={posterSrc}
                  controls
                  autoPlay
                  playsInline
                  onError={() => setVideoMissing(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="relative flex h-full w-full flex-col items-center justify-center px-6 text-center text-hero-text">
                  <Image
                    src={posterSrc}
                    alt=""
                    fill
                    sizes="(min-width: 1440px) 1360px, 94vw"
                    className="object-cover opacity-35"
                  />
                  <div className="relative z-10 max-w-md space-y-2">
                    <p className="text-[18px] font-medium">
                      Showreel video ready to connect
                    </p>
                    <p className="text-[13px] text-white/75">
                      Add your video file at{" "}
                      <code className="rounded bg-white/10 px-1.5 py-0.5 text-[12px]">
                        public/videos/showreel.mp4
                      </code>{" "}
                      to enable inline playback.
                    </p>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setVideoMissing(false);
                }}
                aria-label="Close showreel player"
                className="absolute top-4 right-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-hero-text backdrop-blur-md border border-white/20 transition-colors hover:bg-black/75 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}

