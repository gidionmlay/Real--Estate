"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const SLIDES = [
  {
    src: "/images/hero/slide-1.jpg",
    alt: "Aerial view of surveyed land plots with paved access roads",
    position: "object-[center_38%]",
  },
  {
    src: "/images/hero/slide-2.jpg",
    alt: "Aerial view of open farmland stretching to the horizon",
    position: "object-center",
  },
  {
    src: "/images/hero/slide-3.jpg",
    alt: "Green farmland plots in a valley below forested hills",
    position: "object-center",
  },
] as const;

const SLIDE_INTERVAL_MS = 6000;

/**
 * Full-bleed crossfading background slideshow showing plot / open-land areas only.
 * Static first slide when the user prefers reduced motion or the tab is hidden.
 */
export function HeroSlides() {
  const [index, setIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [prefersReducedMotion]);

  const slide = SLIDES[index];

  return (
    <div className="absolute inset-0 z-0 bg-brand-navy">
      <AnimatePresence initial={false}>
        <motion.div
          key={slide.src}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 1.2, ease: "easeInOut" }}
          className="absolute inset-0"
        >
          <Image
            src={slide.src}
            alt={slide.alt}
            fill
            priority={index === 0}
            sizes="100vw"
            className={`object-cover ${slide.position}`}
          />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
