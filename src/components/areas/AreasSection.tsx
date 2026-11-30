"use client";

import { useMemo } from "react";
import type { Plot } from "@/types/plot";
import { areas } from "@/data/areas";
import { buildAreasWithStats } from "@/lib/areaStats";
import { AreaCard } from "@/components/areas/AreaCard";

type AreasSectionProps = {
  plots: Plot[];
};

/**
 * "Explore the right area" sub-section below Showreel, matching the split header
 * and 3x2 white-footer area card layout.
 */
export function AreasSection({ plots }: AreasSectionProps) {
  const areasWithStats = useMemo(
    () => buildAreasWithStats(plots, areas),
    [plots]
  );

  return (
    <section
      id="areas"
      aria-labelledby="explore-areas-heading"
      className="w-full bg-surface-section pb-20 pt-4 md:pb-28 md:pt-6"
    >
      <div className="mx-auto w-full max-w-[var(--spacing-container-max)] px-6 md:px-10">
        {/* Split header: Area + heading on left, descriptive note on right */}
        <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="text-[12px] font-medium tracking-[0.01em] text-ink-muted">
              Area
            </span>
            <h2
              id="explore-areas-heading"
              className="mt-1 text-[34px] sm:text-[42px] lg:text-[48px] font-normal leading-[1.06] tracking-[-0.03em] text-brand-navy"
            >
              Explore the right area
            </h2>
          </div>

          <p className="max-w-[240px] text-[13.5px] leading-[1.45] text-ink-slate md:text-left">
            Browse sample areas by region, plot type and price. Boundaries are
            indicative.
          </p>
        </header>

        {/* 3x2 area card grid */}
        <ul className="mt-9 md:mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {areasWithStats.map((area, index) => (
            <AreaCard key={area.slug} area={area} index={index} />
          ))}
        </ul>
      </div>
    </section>
  );
}

