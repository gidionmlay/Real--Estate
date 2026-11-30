"use client";

import type { PlotListing } from "@/types/plot";

type ListingTabValue = "all" | PlotListing;

type ListingTabsProps = {
  value: ListingTabValue;
  onChange: (value: ListingTabValue) => void;
};

const TABS: { value: ListingTabValue; label: string }[] = [
  { value: "all", label: "ALL" },
  { value: "rent", label: "RENT" },
  { value: "sale", label: "SALE" },
];

/**
 * Pill tab bar for switching between ALL, RENT, and SALE plot listings.
 */
export function ListingTabs({ value, onChange }: ListingTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Filter plots by listing type"
      className="inline-flex items-center gap-1 rounded-[10px] bg-white/80 p-1 border border-black/[0.05] shadow-[0_1px_2px_rgba(15,30,46,0.04)]"
    >
      {TABS.map((tab) => {
        const isActive = value === tab.value;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.value)}
            className={`cursor-pointer rounded-[7px] px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.06em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy ${
              isActive
                ? "bg-brand-navy text-hero-text shadow-xs"
                : "bg-surface-white text-ink-muted hover:text-brand-navy"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

