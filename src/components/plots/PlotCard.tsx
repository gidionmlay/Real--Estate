"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FileCheck, MapPin, Maximize2, Route } from "lucide-react";
import type { Plot } from "@/types/plot";
import { Badge } from "@/components/ui/Badge";
import {
  formatArea,
  formatPlotType,
  formatPriceCompact,
  formatPriceFull,
  formatRoadAccess,
  formatTitleDeedFull,
  formatTitleDeedShort,
} from "@/lib/format";

type PlotCardProps = {
  plot: Plot;
};

/**
 * Land plot listing card matching the marketplace screenshot with plot-specific stats.
 */
export function PlotCard({ plot }: PlotCardProps) {
  const [imageError, setImageError] = useState(false);

  const areaLabel = formatArea(plot.sizeSqm, plot.type);
  const roadLabel = formatRoadAccess(plot.roadAccess);
  const deedShort = formatTitleDeedShort(plot.titleDeed);
  const deedFull = formatTitleDeedFull(plot.titleDeed);
  const priceCompact = formatPriceCompact(plot.price, plot.listing);
  const priceFull = formatPriceFull(plot.price, plot.listing);

  return (
    <Link
      href={`/plots/${plot.id}`}
      className="group flex flex-col overflow-hidden rounded-[var(--radius-plot-card)] border border-black/[0.05] bg-surface-white shadow-[0_1px_3px_rgba(15,30,46,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(15,30,46,0.09)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy"
    >
      {/* Inset 16:10 image with rounded corners and top-right badges */}
      <div className="p-2 pb-0">
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-plot-thumb)] bg-[#E5E7EB]">
          {!imageError ? (
            <Image
              src={plot.image}
              alt={`${plot.title} in ${plot.area}, ${plot.region}`}
              fill
              sizes="(min-width: 1280px) 340px, (min-width: 768px) 45vw, 100vw"
              onError={() => setImageError(true)}
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div
              role="img"
              aria-label={`Plot preview placeholder for ${plot.area}, ${plot.region}`}
              className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-[#E5E7EB] text-[#9CA3AF]"
            >
              <MapPin className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
              <span className="text-[11px] font-medium text-[#6B7280]">
                {plot.area}, {plot.region}
              </span>
            </div>
          )}

          {/* Top-right type & listing status pills */}
          <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
            <Badge variant="type">{formatPlotType(plot.type)}</Badge>
            <Badge variant="status">
              {plot.listing === "sale" ? "SALE" : "RENT"}
            </Badge>
          </div>
        </div>
      </div>

      {/* Card body */}
      <div className="flex flex-1 flex-col px-3 pt-3 pb-3.5">
        <h3 className="truncate text-[13.5px] font-medium leading-snug text-brand-navy">
          {plot.title}
        </h3>

        <p className="mt-1 flex items-center gap-1 text-[12px] text-ink-muted">
          <MapPin
            className="h-3.5 w-3.5 shrink-0 text-ink-muted/80"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span className="truncate">
            {plot.area}, {plot.region}
          </span>
        </p>

        <div
          aria-hidden="true"
          className="my-3 h-px w-full bg-black/[0.06]"
        />

        {/* Bottom row: 3 plot stats on left, compact TZS price on right */}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-ink-muted min-w-0">
            <span
              title={`Plot size: ${areaLabel}`}
              aria-label={`Plot size: ${areaLabel}`}
              className="inline-flex items-center gap-1 whitespace-nowrap"
            >
              <Maximize2
                className="h-3 w-3 shrink-0 text-ink-muted/80"
                strokeWidth={1.6}
                aria-hidden="true"
              />
              <span>{areaLabel}</span>
            </span>

            <span
              title={`Road access: ${roadLabel}`}
              aria-label={`Road access: ${roadLabel}`}
              className="inline-flex items-center gap-1 whitespace-nowrap"
            >
              <Route
                className="h-3 w-3 shrink-0 text-ink-muted/80"
                strokeWidth={1.6}
                aria-hidden="true"
              />
              <span>{roadLabel}</span>
            </span>

            <span
              title={`Title status: ${deedFull}`}
              aria-label={`Title status: ${deedFull}`}
              className="inline-flex items-center gap-1 whitespace-nowrap"
            >
              <FileCheck
                className="h-3 w-3 shrink-0 text-ink-muted/80"
                strokeWidth={1.6}
                aria-hidden="true"
              />
              <span>{deedShort}</span>
            </span>
          </div>

          <span
            title={priceFull}
            aria-label={priceFull}
            className="shrink-0 whitespace-nowrap text-[12.5px] font-semibold text-brand-navy tabular-nums"
          >
            {priceCompact}
          </span>
        </div>
      </div>
    </Link>
  );
}

