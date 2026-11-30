"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight } from "lucide-react";
import type { Plot } from "@/types/plot";
import { formatArea, formatPlotType } from "@/lib/format";

type FeaturedPlotCardProps = {
  plot: Plot;
};

/**
 * Compact floating featured plot card centered on the bottom band of the hero.
 */
export function FeaturedPlotCard({ plot }: FeaturedPlotCardProps) {
  const typeLabel = formatPlotType(plot.type);
  const areaLabel = formatArea(plot.sizeSqm, plot.type);

  return (
    <Link
      href={`/plots/${plot.id}`}
      aria-label={`View featured ${typeLabel} plot in ${plot.region}, ${areaLabel}`}
      className="group block w-[150px] h-[215px] rounded-[var(--radius-card)] border-[3px] border-surface-white bg-surface-white shadow-[0_14px_34px_rgba(0,0,0,0.22)] transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white overflow-hidden"
    >
      <div
        key={plot.id}
        className="animate-card-fade flex h-full w-full flex-col"
      >
        {/* Top thumbnail with small inset from the white border */}
        <div className="relative h-[106px] w-full shrink-0 overflow-hidden rounded-[var(--radius-thumb)]">
          <Image
            src={plot.image}
            alt={`${plot.title} in ${plot.area}, ${plot.region}`}
            fill
            sizes="150px"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>

        {/* Card metadata */}
        <div className="flex flex-1 flex-col justify-between px-2.5 pt-2.5 pb-2">
          <div>
            <p className="text-[17px] font-medium leading-tight tracking-[-0.02em] text-ink-primary truncate">
              {typeLabel}
            </p>
            <p className="mt-0.5 text-[14px] leading-snug text-ink-muted truncate">
              {areaLabel}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] leading-none text-ink-muted truncate">
              {plot.region}
            </span>
            <ArrowDownRight
              className="h-4 w-4 shrink-0 text-ink-primary transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    </Link>
  );
}
