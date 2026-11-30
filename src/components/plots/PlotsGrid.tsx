"use client";

import { MapPinOff } from "lucide-react";
import type { Plot } from "@/types/plot";
import { PlotCard } from "@/components/plots/PlotCard";
import { Button } from "@/components/ui/Button";

type PlotsGridProps = {
  plots: Plot[];
  onClearFilters: () => void;
};

/**
 * Responsive plots grid (3 cols >=1280px, 2 cols 768-1279px, 1 col mobile)
 * with min-height to prevent layout shift when filters update.
 */
export function PlotsGrid({ plots, onClearFilters }: PlotsGridProps) {
  if (plots.length === 0) {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center rounded-[var(--radius-plot-card)] border border-black/[0.06] bg-surface-white px-6 py-16 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-section text-ink-muted">
          <MapPinOff className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        </div>
        <h3 className="mt-4 text-[16px] font-medium text-brand-navy">
          No plots match your filters
        </h3>
        <p className="mt-1.5 max-w-sm text-[13px] text-ink-muted">
          Try adjusting your region, price range, or plot type to see more
          available land across Tanzania.
        </p>
        <Button
          type="button"
          variant="dark"
          onClick={onClearFilters}
          className="mt-6 px-6 py-3 text-[13px]"
        >
          Clear filters
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-[420px] grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 content-start">
      {plots.map((plot) => (
        <PlotCard key={plot.id} plot={plot} />
      ))}
    </div>
  );
}

