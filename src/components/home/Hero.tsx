"use client";

import { useState } from "react";
import Image from "next/image";
import { Navbar } from "@/components/layout/Navbar";
import { FeaturedPlotCard } from "@/components/home/FeaturedPlotCard";
import { FeaturedControls } from "@/components/home/FeaturedControls";
import { Button } from "@/components/ui/Button";
import { FEATURED_PLOTS } from "@/data/featuredPlots";

export function Hero() {
  const [activeIndex, setActiveIndex] = useState(0);
  const totalPlots = FEATURED_PLOTS.length;
  const currentPlot = FEATURED_PLOTS[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + totalPlots) % totalPlots);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % totalPlots);
  };

  return (
    <section
      aria-label="Kelly's Real Estate hero"
      className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between"
    >
      {/* Full-bleed hero background image */}
      <Image
        src="/images/project/plots-bg.jpeg"
        alt="Aerial view of surveyed land plots with paved access roads and green surroundings"
        fill
        priority
        sizes="100vw"
        className="object-cover object-[center_38%] z-0"
      />

      {/* Subtle top and bottom dark gradient overlays for text legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-brand-navy/55 via-brand-navy/15 to-black/35"
      />

      {/* Top region: Navbar + Sub-header + Headline */}
      <div className="relative z-20 w-full">
        <Navbar />

        <div className="mx-auto w-full max-w-[var(--spacing-container-max)] px-6 md:px-10">
          {/* Sub-header row (~60px below navbar) */}
          <div className="mt-10 md:mt-[60px] flex items-end justify-between gap-4 text-[14px] leading-[1.35] text-hero-text">
            <p className="font-normal">
              Find the right plot
              <br />
              across Tanzania
            </p>
            <p className="font-normal text-right text-hero-text/95">
              Sample data
            </p>
          </div>

          {/* Full-container 1px divider */}
          <div
            aria-hidden="true"
            className="mt-3.5 h-px w-full bg-white/25"
          />

          {/* Hero display headline */}
          <h1 className="mt-2.5 md:mt-3 text-center font-medium text-hero-text tracking-[-0.05em] leading-[1.02] text-[clamp(44px,6.5vw,118px)] md:whitespace-nowrap">
            Start Your Plot Discovery
          </h1>
        </div>
      </div>

      {/* Bottom band (~40px from bottom on desktop) */}
      <div className="relative z-20 w-full pt-12 pb-8 md:pt-0 md:pb-10">
        <div className="relative mx-auto flex w-full max-w-[var(--spacing-container-max)] flex-col items-center gap-6 px-6 md:flex-row md:items-end md:justify-between md:px-10">
          {/* Bottom-left: View All Plots */}
          <div className="w-full md:w-auto flex justify-center md:justify-start">
            <Button
              href="/plots"
              variant="dark"
              className="px-9 py-5 text-[18px] leading-none shadow-md"
            >
              View All Plots
            </Button>
          </div>

          {/* Bottom-center: FeaturedPlotCard */}
          <div className="md:absolute md:left-1/2 md:bottom-0 md:-translate-x-1/2">
            <FeaturedPlotCard plot={currentPlot} />
          </div>

          {/* Bottom-right: Carousel controls + Buy now */}
          <div className="flex justify-center md:justify-end">
            <FeaturedControls
              currentIndex={activeIndex}
              total={totalPlots}
              currentPlotId={currentPlot.id}
              onPrev={handlePrev}
              onNext={handleNext}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

