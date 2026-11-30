"use client";

import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";

type FeaturedControlsProps = {
  currentIndex: number;
  total: number;
  currentPlotId: string;
  onPrev: () => void;
  onNext: () => void;
};

/**
 * Prev/Next carousel controls, counter, and "Buy now" CTA for the hero bottom-right band.
 */
export function FeaturedControls({
  currentIndex,
  total,
  currentPlotId,
  onPrev,
  onNext,
}: FeaturedControlsProps) {
  return (
    <div className="flex items-end gap-5 sm:gap-7">
      {/* Thin long prev/next arrows + counter */}
      <div className="flex flex-col items-center gap-2">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous featured plot"
            className="inline-flex items-center justify-center p-1 text-hero-text transition-opacity duration-150 hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded-sm cursor-pointer"
          >
            <svg
              width="36"
              height="12"
              viewBox="0 0 36 12"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M35 6H2M2 6L6.5 1.5M2 6L6.5 10.5"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <button
            type="button"
            onClick={onNext}
            aria-label="Next featured plot"
            className="inline-flex items-center justify-center p-1 text-hero-text transition-opacity duration-150 hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded-sm cursor-pointer"
          >
            <svg
              width="36"
              height="12"
              viewBox="0 0 36 12"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M1 6H34M34 6L29.5 1.5M34 6L29.5 10.5"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        <p
          aria-live="polite"
          className="text-[13px] sm:text-[14px] font-normal leading-none tracking-[-0.01em] text-hero-text/95 whitespace-nowrap"
        >
          Featured plots {currentIndex + 1}/{total}
        </p>
      </div>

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

