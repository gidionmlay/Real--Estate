"use client";

import type { PlotListing } from "@/types/plot";
import { ListingTabs } from "@/components/plots/ListingTabs";

type PlotsHeaderProps = {
  eyebrow?: string;
  heading: string;
  listing: "all" | PlotListing;
  onListingChange: (value: "all" | PlotListing) => void;
};

export function PlotsHeader({
  eyebrow = "Plots",
  heading,
  listing,
  onListingChange,
}: PlotsHeaderProps) {
  return (
    <div className="flex flex-col items-center text-center">
      <span className="text-[12px] font-medium tracking-[0.01em] text-ink-muted">
        {eyebrow}
      </span>
      <h2 className="mt-1.5 text-[30px] sm:text-[40px] lg:text-[46px] font-normal leading-[1.1] tracking-[-0.03em] text-brand-navy">
        {heading}
      </h2>
      <div className="mt-5">
        <ListingTabs value={listing} onChange={onListingChange} />
      </div>
    </div>
  );
}

