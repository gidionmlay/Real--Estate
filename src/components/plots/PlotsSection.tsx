"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";
import type { Plot, PlotFilters, PlotType } from "@/types/plot";
import {
  countActiveFilters,
  DEFAULT_FILTERS,
  filterPlots,
  parseFiltersFromSearchParams,
  serializeFiltersToSearchParams,
} from "@/lib/filterPlots";
import { PlotsHeader } from "@/components/plots/PlotsHeader";
import { FiltersSidebar } from "@/components/plots/FiltersSidebar";
import { PlotsGrid } from "@/components/plots/PlotsGrid";
import { MobileFiltersDrawer } from "@/components/plots/MobileFiltersDrawer";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export type PlotsSectionProps = {
  plots: Plot[];
  eyebrow?: string;
  heading?: string;
  /** Optional cap for the home page featured grid; omitted on /plots. */
  maxItems?: number;
  /** Show the centered "View All Plots" CTA below the grid (home page only). */
  showViewAllButton?: boolean;
};

function PlotsSectionInner({
  plots,
  eyebrow = "Plots",
  heading = "Featured plots in Tanzania",
  maxItems,
  showViewAllButton = false,
}: PlotsSectionProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const searchParamsKey = searchParams.toString();
  const urlFilters = useMemo(
    () => parseFiltersFromSearchParams(new URLSearchParams(searchParamsKey)),
    [searchParamsKey]
  );

  // Optimistic draft keyed by current URL query provides instant 60fps updates
  // while dragging the price slider, automatically yielding to URL changes on navigation.
  const [draft, setDraft] = useState<{ key: string; value: PlotFilters } | null>(
    null
  );
  const filters = draft && draft.key === searchParamsKey ? draft.value : urlFilters;
  const urlSyncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (urlSyncTimerRef.current) {
        clearTimeout(urlSyncTimerRef.current);
      }
    };
  }, []);

  const updateFilters = useCallback(
    (next: PlotFilters) => {
      setDraft({ key: searchParamsKey, value: next });

      if (urlSyncTimerRef.current) {
        clearTimeout(urlSyncTimerRef.current);
      }

      urlSyncTimerRef.current = setTimeout(() => {
        const nextParams = serializeFiltersToSearchParams(next);
        const query = nextParams.toString();
        const target = query ? `${pathname}?${query}` : pathname;
        router.replace(target, { scroll: false });
      }, 120);
    },
    [pathname, router, searchParamsKey]
  );

  const clearFilters = useCallback(() => {
    updateFilters(DEFAULT_FILTERS);
  }, [updateFilters]);

  const activeFilterCount = useMemo(
    () => countActiveFilters(filters),
    [filters]
  );

  // Compute counts per plot type across the dataset
  const typeCounts = useMemo(() => {
    const counts: Record<PlotType, number> = {
      residential: 0,
      commercial: 0,
      agricultural: 0,
      beachfront: 0,
      industrial: 0,
      "mixed-use": 0,
    };
    for (const plot of plots) {
      counts[plot.type] += 1;
    }
    return counts;
  }, [plots]);

  const filteredPlots = useMemo(
    () => filterPlots(plots, filters),
    [plots, filters]
  );

  const displayedPlots = useMemo(() => {
    if (typeof maxItems === "number") {
      return filteredPlots.slice(0, maxItems);
    }
    return filteredPlots;
  }, [filteredPlots, maxItems]);

  const isTruncated = filteredPlots.length > displayedPlots.length;

  return (
    <section
      id="featured-plots"
      aria-label={heading}
      className="w-full bg-surface-section py-16 md:py-20"
    >
      <div className="mx-auto w-full max-w-[var(--spacing-container-max)] px-6 md:px-10">
        {/* Centered header + ALL / RENT / SALE tabs */}
        <PlotsHeader
          eyebrow={eyebrow}
          heading={heading}
          listing={filters.listing}
          onListingChange={(listing) => updateFilters({ ...filters, listing })}
        />

        {/* Two-column layout on desktop (>=1024px) */}
        <div className="mt-10 lg:mt-12 flex flex-col lg:flex-row lg:items-start lg:gap-8">
          {/* Desktop sticky sidebar (280px) */}
          <div className="hidden lg:block lg:w-[280px] lg:shrink-0 lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto lg:pr-1 plots-scroll-area">
            <FiltersSidebar
              filters={filters}
              typeCounts={typeCounts}
              activeFilterCount={activeFilterCount}
              onChange={updateFilters}
              onClear={clearFilters}
            />
          </div>

          {/* Right column: toolbar + independently scrollable plot cards + optional View All Plots CTA */}
          <div className="min-w-0 flex-1">
            {/* Result count & mobile Filters trigger */}
            <div className="mb-4 flex items-center justify-between gap-3">
              <p
                aria-live="polite"
                className="text-[13px] font-medium text-ink-muted"
              >
                {isTruncated
                  ? `Showing ${displayedPlots.length} of ${filteredPlots.length} plots`
                  : `Showing ${filteredPlots.length} ${
                      filteredPlots.length === 1 ? "plot" : "plots"
                    }`}
              </p>

              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="inline-flex lg:hidden items-center gap-2 rounded-[var(--radius-button)] border border-black/10 bg-surface-white px-3.5 py-2 text-[13px] font-medium text-brand-navy shadow-xs hover:bg-white/90 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy"
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                <span>Filters</span>
                {activeFilterCount > 0 && (
                  <Badge variant="count">{activeFilterCount}</Badge>
                )}
              </button>
            </div>

            {/* Independently scrollable plot cards viewport on desktop */}
            <div
              aria-label="Property plots list"
              className="lg:max-h-[calc(100vh-11rem)] lg:overflow-y-auto lg:pr-2 lg:pb-2 scroll-smooth plots-scroll-area"
            >
              <PlotsGrid plots={displayedPlots} onClearFilters={clearFilters} />
            </div>

            {showViewAllButton && (
              <div className="mt-8 flex justify-center">
                <Button
                  href="/plots"
                  variant="dark"
                  className="px-9 py-4 text-[15px] leading-none shadow-sm"
                >
                  View All Plots
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile bottom-sheet filter drawer (<1024px) */}
      <MobileFiltersDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        filters={filters}
        typeCounts={typeCounts}
        activeFilterCount={activeFilterCount}
        resultCount={filteredPlots.length}
        onChange={updateFilters}
        onClear={clearFilters}
      />
    </section>
  );
}

/**
 * Plots listing section with Suspense boundary for Next.js App Router useSearchParams().
 */
export function PlotsSection(props: PlotsSectionProps) {
  return (
    <Suspense
      fallback={
        <section className="w-full bg-surface-section py-16 md:py-20">
          <div className="mx-auto w-full max-w-[var(--spacing-container-max)] px-6 md:px-10">
            <div className="h-[520px] rounded-[var(--radius-plot-card)] bg-white/60 animate-pulse" />
          </div>
        </section>
      }
    >
      <PlotsSectionInner {...props} />
    </Suspense>
  );
}

