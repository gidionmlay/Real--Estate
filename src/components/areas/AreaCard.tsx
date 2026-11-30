"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { AreaWithStats } from "@/lib/areaStats";
import { AREAS_MOTION } from "@/lib/motion";

type AreaCardProps = {
  area: AreaWithStats;
  index: number;
};

/**
 * Clean white-footer area card matching the screenshot: full-bleed top image,
 * map-pin + area name, and dot-separated tags below. Links to /plots filtered by area.
 */
export function AreaCard({ area, index }: AreaCardProps) {
  const [imageError, setImageError] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const cfg = AREAS_MOTION.cardReveal;

  const plotCountLabel =
    area.plotCount === 1 ? "1 plot" : `${area.plotCount} plots`;

  return (
    <motion.li
      initial={prefersReducedMotion ? false : { opacity: 0, y: cfg.initialY }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={cfg.viewport}
      transition={{
        duration: prefersReducedMotion ? 0 : cfg.duration,
        delay: prefersReducedMotion ? 0 : (index % 3) * cfg.stagger,
        ease: cfg.ease,
      }}
      className="will-change-transform"
    >
      <Link
        href={area.href}
        aria-label={`Explore ${area.name}, ${area.region} (${plotCountLabel})`}
        className="group flex flex-col overflow-hidden rounded-[var(--radius-plot-card)] border border-black/[0.04] bg-surface-white shadow-[0_1px_3px_rgba(15,30,46,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(15,30,46,0.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy"
      >
        {/* Full-bleed top landscape photo */}
        <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#DDE3E9]">
          {!imageError ? (
            <Image
              src={area.image}
              alt={`Aerial view of plots in ${area.name}, ${area.region}`}
              fill
              sizes="(min-width: 1024px) 31vw, (min-width: 768px) 46vw, 94vw"
              onError={() => setImageError(true)}
              className="object-cover transition-transform duration-300 ease-out group-hover:scale-105"
            />
          ) : (
            <div
              role="img"
              aria-label={`Aerial view of plots in ${area.name}, ${area.region}`}
              className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-[#E2E7EC] text-ink-muted"
            >
              <MapPin className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
              <span className="text-[12px] font-medium">
                {area.name}, {area.region}
              </span>
            </div>
          )}
        </div>

        {/* Clean white card footer */}
        <div className="px-5 py-4">
          <div className="flex items-center gap-1.5">
            <MapPin
              className="h-3.5 w-3.5 shrink-0 text-ink-muted/75"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <h3 className="truncate text-[15px] font-medium leading-snug text-brand-navy">
              {area.name}
            </h3>
          </div>
          <p className="mt-1.5 text-[12px] font-normal text-ink-muted">
            {area.tags.join(" · ")}
          </p>
        </div>
      </Link>
    </motion.li>
  );
}

