"use client";

import { useState } from "react";
import {
  Calendar,
  FileCheck,
  Info,
  Landmark,
  Maximize2,
  Navigation,
  Route,
} from "lucide-react";
import type { Plot } from "@/types/plot";
import {
  formatAreaDetail,
  formatListingDate,
  formatPlotType,
  formatRoadAccess,
  formatTitleDeedShort,
  getTitleDeedExplanation,
} from "@/lib/format";

type PlotFactsProps = {
  plot: Plot;
};

export function PlotFacts({ plot }: PlotFactsProps) {
  const [tooltipOpen, setTooltipOpen] = useState(false);

  const deedExplanation = getTitleDeedExplanation(plot.titleDeed);

  return (
    <section aria-labelledby="facts-heading" className="py-8">
      <h2
        id="facts-heading"
        className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted"
      >
        Key facts
      </h2>

      <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
        {/* Plot size */}
        <div className="rounded-[16px] border border-black/[0.06] bg-surface-white p-4">
          <dt className="flex items-center gap-2 text-[12px] font-medium text-ink-muted">
            <Maximize2 className="h-4 w-4 shrink-0 text-brand-navy/70" aria-hidden="true" />
            <span>Plot size</span>
          </dt>
          <dd className="mt-2 text-[15px] font-semibold text-brand-navy tabular-nums">
            {formatAreaDetail(plot.sizeSqm)}
          </dd>
        </div>

        {/* Plot type */}
        <div className="rounded-[16px] border border-black/[0.06] bg-surface-white p-4">
          <dt className="flex items-center gap-2 text-[12px] font-medium text-ink-muted">
            <Landmark className="h-4 w-4 shrink-0 text-brand-navy/70" aria-hidden="true" />
            <span>Plot type</span>
          </dt>
          <dd className="mt-2 text-[15px] font-semibold text-brand-navy">
            {formatPlotType(plot.type)}
          </dd>
        </div>

        {/* Title deed with plain-language tooltip */}
        <div className="relative rounded-[16px] border border-black/[0.06] bg-surface-white p-4">
          <dt className="flex items-center justify-between gap-1 text-[12px] font-medium text-ink-muted">
            <span className="inline-flex items-center gap-2">
              <FileCheck
                className="h-4 w-4 shrink-0 text-brand-navy/70"
                aria-hidden="true"
              />
              <span>Title deed</span>
            </span>
            <button
              type="button"
              onClick={() => setTooltipOpen((prev) => !prev)}
              onMouseEnter={() => setTooltipOpen(true)}
              onMouseLeave={() => setTooltipOpen(false)}
              onFocus={() => setTooltipOpen(true)}
              onBlur={() => setTooltipOpen(false)}
              aria-label="What does this title deed mean?"
              aria-expanded={tooltipOpen}
              aria-describedby="title-deed-tooltip"
              className="inline-flex h-6 w-6 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-black/[0.05] hover:text-brand-navy cursor-pointer focus-visible:outline-2 focus-visible:outline-brand-navy"
            >
              <Info className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </dt>
          <dd className="mt-2 text-[15px] font-semibold text-brand-navy">
            {formatTitleDeedShort(plot.titleDeed)}
          </dd>

          <div
              id="title-deed-tooltip"
              role="tooltip"
              hidden={!tooltipOpen}
              className="absolute left-0 sm:left-auto sm:right-0 bottom-full z-20 mb-2 w-[min(240px,78vw)] rounded-[12px] bg-brand-navy p-3 text-[12.5px] leading-relaxed text-hero-text shadow-lg"
            >
              {deedExplanation}
            </div>
        </div>

        {/* Road access */}
        <div className="rounded-[16px] border border-black/[0.06] bg-surface-white p-4">
          <dt className="flex items-center gap-2 text-[12px] font-medium text-ink-muted">
            <Route className="h-4 w-4 shrink-0 text-brand-navy/70" aria-hidden="true" />
            <span>Road access</span>
          </dt>
          <dd className="mt-2 text-[15px] font-semibold text-brand-navy">
            {formatRoadAccess(plot.roadAccess)}
          </dd>
        </div>

        {/* Distance to town (optional) */}
        {plot.distanceToTownKm !== undefined && (
          <div className="rounded-[16px] border border-black/[0.06] bg-surface-white p-4">
            <dt className="flex items-center gap-2 text-[12px] font-medium text-ink-muted">
              <Navigation
                className="h-4 w-4 shrink-0 text-brand-navy/70"
                aria-hidden="true"
              />
              <span>Distance to town</span>
            </dt>
            <dd className="mt-2 text-[15px] font-semibold text-brand-navy tabular-nums">
              {plot.distanceToTownKm} km
            </dd>
          </div>
        )}

        {/* Listing date */}
        <div className="rounded-[16px] border border-black/[0.06] bg-surface-white p-4">
          <dt className="flex items-center gap-2 text-[12px] font-medium text-ink-muted">
            <Calendar
              className="h-4 w-4 shrink-0 text-brand-navy/70"
              aria-hidden="true"
            />
            <span>Listed on</span>
          </dt>
          <dd className="mt-2 text-[15px] font-semibold text-brand-navy">
            {formatListingDate(plot.createdAt)}
          </dd>
        </div>
      </dl>
    </section>
  );
}

