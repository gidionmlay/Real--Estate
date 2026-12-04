"use client";

import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";

type FeaturedControlsProps = {
  currentPlotId: string;
};

/**
 * "Buy now" CTA for the hero bottom-right band.
 */
export function FeaturedControls({ currentPlotId }: FeaturedControlsProps) {
  return (
    <div className="flex items-center">
      {/* Buy now CTA */}
      <Button
        href={`/plots/${currentPlotId}`}
        variant="light"
        className="gap-2 px-7 py-3.5 text-[14px] leading-none shadow-sm"
      >
        <span>Buy now</span>
        <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
      </Button>
    </div>
  );
}

