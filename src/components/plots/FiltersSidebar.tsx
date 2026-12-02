"use client";

import { useId } from "react";
import { Search } from "lucide-react";
import type {
  PlotFilterFeature,
  PlotFilters,
  PlotListing,
  PlotSortOption,
  PlotTitleDeed,
  PlotType,
} from "@/types/plot";
import { TANZANIA_REGIONS } from "@/data/plots";
import { Checkbox } from "@/components/ui/Checkbox";
import { FilterGroup } from "@/components/ui/FilterGroup";
import { RangeSlider } from "@/components/ui/RangeSlider";
import {
  formatNumberInput,
  formatPriceCompact,
  parseNumberInput,
} from "@/lib/format";

type FiltersSidebarProps = {
  filters: PlotFilters;
  typeCounts: Record<PlotType, number>;
  activeFilterCount: number;
  onChange: (next: PlotFilters) => void;
  onClear: () => void;
  /** When true, omits outer card chrome/sticky wrapper for embedding inside MobileFiltersDrawer. */
  embedded?: boolean;
};

const PLOT_TYPE_OPTIONS: { value: PlotType; label: string }[] = [
  { value: "residential", label: "Residential" },
  { value: "commercial", label: "Commercial" },
  { value: "agricultural", label: "Agricultural" },
  { value: "beachfront", label: "Beachfront" },
  { value: "industrial", label: "Industrial" },
  { value: "mixed-use", label: "Mixed Use" },
];

const LISTING_OPTIONS: { value: "all" | PlotListing; label: string }[] = [
  { value: "all", label: "All" },
  { value: "sale", label: "For sale" },
  { value: "rent", label: "For rent" },
];

const TITLE_DEED_OPTIONS: { value: PlotTitleDeed; label: string }[] = [
  { value: "title-deed", label: "Title deed (Granted right of occupancy)" },
  { value: "customary", label: "Customary" },
  { value: "village", label: "Village land" },
];

const FEATURE_OPTIONS: { value: PlotFilterFeature; label: string }[] = [
  { value: "water", label: "Water available" },
  { value: "electricity", label: "Electricity" },
  { value: "tarmac", label: "Tarmac road access" },
  { value: "fenced", label: "Fenced" },
  { value: "near-beach", label: "Near the beach" },
];

const SORT_OPTIONS: { value: PlotSortOption; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "distance-asc", label: "Closest to town & services" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "size-desc", label: "Size: large to small" },
];

const INPUT_CLASSES =
  "w-full rounded-[10px] border border-black/10 bg-surface-section/60 px-3 py-2 text-[13px] text-brand-navy placeholder:text-ink-muted/75 transition-colors focus:border-brand-navy/40 focus:bg-surface-white focus:outline-none";

/**
 * Reusable plot filter controls used in both the desktop sticky sidebar and mobile drawer.
 */
export function FiltersSidebar({
  filters,
  typeCounts,
  activeFilterCount,
  onChange,
  onClear,
  embedded = false,
}: FiltersSidebarProps) {
  const uid = useId();
  const searchId = `${uid}-search`;
  const regionId = `${uid}-region`;
  const minPriceId = `${uid}-min-price`;
  const maxPriceId = `${uid}-max-price`;
  const minSizeId = `${uid}-min-size`;
  const maxSizeId = `${uid}-max-size`;
  const sortId = `${uid}-sort`;
  const listingGroupName = `${uid}-listing`;

  const isRent = filters.listing === "rent";
  const sliderMin = 0;
  const sliderMax = isRent ? 10_000_000 : 500_000_000;
  const sliderStep = isRent ? 200_000 : 5_000_000;
  const minPricePlaceholder = isRent ? "1,000,000" : "50,000,000";
  const maxPricePlaceholder = isRent ? "10,000,000" : "500,000,000";

  const toggleType = (type: PlotType, checked: boolean) => {
    const types = checked
      ? [...filters.types, type]
      : filters.types.filter((t) => t !== type);
    onChange({ ...filters, types });
  };

  const toggleTitleDeed = (deed: PlotTitleDeed, checked: boolean) => {
    const titleDeeds = checked
      ? [...filters.titleDeeds, deed]
      : filters.titleDeeds.filter((d) => d !== deed);
    onChange({ ...filters, titleDeeds });
  };

  const toggleFeature = (feature: PlotFilterFeature, checked: boolean) => {
    const features = checked
      ? [...filters.features, feature]
      : filters.features.filter((f) => f !== feature);
    onChange({ ...filters, features });
  };

  const content = (
    <div className="flex flex-col gap-4">
      {/* Header row: Filters title + Clear all */}
      {!embedded && (
        <div className="flex items-center justify-between pb-1">
          <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-brand-navy">
            Filters
          </h3>
          <button
            type="button"
            onClick={onClear}
            disabled={activeFilterCount === 0}
            className="text-[12px] font-medium text-brand-navy/80 transition-colors hover:text-brand-navy disabled:cursor-not-allowed disabled:text-ink-muted/50 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy rounded-sm"
          >
            Clear all
          </button>
        </div>
      )}

      {/* 1. Search */}
      <FilterGroup label="Search" htmlFor={searchId} noDivider>
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <input
            id={searchId}
            type="search"
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder="Search location or title"
            className={`${INPUT_CLASSES} pl-9`}
          />
        </div>
      </FilterGroup>

      {/* 2. Region */}
      <FilterGroup label="Region" htmlFor={regionId}>
        <select
          id={regionId}
          value={filters.region}
          onChange={(e) => onChange({ ...filters, region: e.target.value })}
          className={`${INPUT_CLASSES} cursor-pointer`}
        >
          <option value="">All regions</option>
          {TANZANIA_REGIONS.map((region) => (
            <option key={region} value={region}>
              {region}
            </option>
          ))}
        </select>
      </FilterGroup>

      {/* 3. Plot type */}
      <FilterGroup label="Plot type">
        <div className="flex flex-col gap-0.5">
          {PLOT_TYPE_OPTIONS.map((option) => (
            <Checkbox
              key={option.value}
              label={option.label}
              checked={filters.types.includes(option.value)}
              onChange={(checked) => toggleType(option.value, checked)}
              count={typeCounts[option.value] ?? 0}
            />
          ))}
        </div>
      </FilterGroup>

      {/* 4. Listing type (synced with top ALL / RENT / SALE tabs) */}
      <FilterGroup label="Listing type">
        <div className="flex flex-col gap-1">
          {LISTING_OPTIONS.map((option) => {
            const radioId = `${listingGroupName}-${option.value}`;
            return (
              <label
                key={option.value}
                htmlFor={radioId}
                className="flex cursor-pointer items-center gap-2.5 py-1 text-[13px] text-brand-navy/90 hover:text-brand-navy select-none"
              >
                <input
                  id={radioId}
                  type="radio"
                  name={listingGroupName}
                  value={option.value}
                  checked={filters.listing === option.value}
                  onChange={() =>
                    onChange({ ...filters, listing: option.value })
                  }
                  className="h-4 w-4 accent-brand-navy cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy"
                />
                <span>{option.label}</span>
              </label>
            );
          })}
        </div>
      </FilterGroup>

      {/* 5. Price range (TZS) — interactive dual-handle slider + exact numeric inputs */}
      <FilterGroup
        label={isRent ? "Price range (TZS /mo)" : "Price range (TZS)"}
      >
        <div className="space-y-3">
          <RangeSlider
            min={sliderMin}
            max={sliderMax}
            step={sliderStep}
            valueMin={filters.minPrice}
            valueMax={filters.maxPrice}
            formatValue={(val) =>
              formatPriceCompact(val, isRent ? "rent" : "sale")
            }
            minAriaLabel="Minimum price"
            maxAriaLabel="Maximum price"
            onChange={(minPrice, maxPrice) =>
              onChange({ ...filters, minPrice, maxPrice })
            }
          />

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor={minPriceId} className="sr-only">
                Minimum price in TZS
              </label>
              <input
                id={minPriceId}
                type="text"
                inputMode="numeric"
                value={formatNumberInput(filters.minPrice)}
                onChange={(e) =>
                  onChange({
                    ...filters,
                    minPrice: parseNumberInput(e.target.value),
                  })
                }
                placeholder={minPricePlaceholder}
                className={INPUT_CLASSES}
              />
            </div>
            <div>
              <label htmlFor={maxPriceId} className="sr-only">
                Maximum price in TZS
              </label>
              <input
                id={maxPriceId}
                type="text"
                inputMode="numeric"
                value={formatNumberInput(filters.maxPrice)}
                onChange={(e) =>
                  onChange({
                    ...filters,
                    maxPrice: parseNumberInput(e.target.value),
                  })
                }
                placeholder={maxPricePlaceholder}
                className={INPUT_CLASSES}
              />
            </div>
          </div>
        </div>
      </FilterGroup>

      {/* 6. Plot size (sqm) — interactive dual-handle slider + exact numeric inputs */}
      <FilterGroup label="Plot size (sqm)">
        <div className="space-y-3">
          <RangeSlider
            min={0}
            max={20_000}
            step={250}
            valueMin={filters.minSize}
            valueMax={filters.maxSize}
            formatValue={(val) => `${val.toLocaleString("en-US")} sqm`}
            minAriaLabel="Minimum plot size in square meters"
            maxAriaLabel="Maximum plot size in square meters"
            onChange={(minSize, maxSize) =>
              onChange({ ...filters, minSize, maxSize })
            }
          />

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor={minSizeId} className="sr-only">
                Minimum plot size in square meters
              </label>
              <input
                id={minSizeId}
                type="text"
                inputMode="numeric"
                value={formatNumberInput(filters.minSize)}
                onChange={(e) =>
                  onChange({
                    ...filters,
                    minSize: parseNumberInput(e.target.value),
                  })
                }
                placeholder="Min sqm"
                className={INPUT_CLASSES}
              />
            </div>
            <div>
              <label htmlFor={maxSizeId} className="sr-only">
                Maximum plot size in square meters
              </label>
              <input
                id={maxSizeId}
                type="text"
                inputMode="numeric"
                value={formatNumberInput(filters.maxSize)}
                onChange={(e) =>
                  onChange({
                    ...filters,
                    maxSize: parseNumberInput(e.target.value),
                  })
                }
                placeholder="Max sqm"
                className={INPUT_CLASSES}
              />
            </div>
          </div>
        </div>
      </FilterGroup>

      {/* 7. Title deed */}
      <FilterGroup label="Title deed">
        <div className="flex flex-col gap-0.5">
          {TITLE_DEED_OPTIONS.map((option) => (
            <Checkbox
              key={option.value}
              label={option.label}
              checked={filters.titleDeeds.includes(option.value)}
              onChange={(checked) => toggleTitleDeed(option.value, checked)}
            />
          ))}
        </div>
      </FilterGroup>

      {/* 8. Features */}
      <FilterGroup label="Features">
        <div className="flex flex-col gap-0.5">
          {FEATURE_OPTIONS.map((option) => (
            <Checkbox
              key={option.value}
              label={option.label}
              checked={filters.features.includes(option.value)}
              onChange={(checked) => toggleFeature(option.value, checked)}
            />
          ))}
        </div>
      </FilterGroup>

      {/* 9. Sort by */}
      <FilterGroup label="Sort by" htmlFor={sortId}>
        <select
          id={sortId}
          value={filters.sort}
          onChange={(e) =>
            onChange({ ...filters, sort: e.target.value as PlotSortOption })
          }
          className={`${INPUT_CLASSES} cursor-pointer`}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </FilterGroup>
    </div>
  );

  if (embedded) {
    return content;
  }

  return (
    <aside
      aria-label="Plot filters"
      className="rounded-[var(--radius-plot-card)] border border-black/[0.05] bg-surface-white p-5 shadow-[0_1px_3px_rgba(15,30,46,0.04)]"
    >
      {content}
    </aside>
  );
}

