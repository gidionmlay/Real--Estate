"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { HeroSlides } from "@/components/home/HeroSlides";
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
      className="relative min-h-[100svh] w-full overflow-hidden flex flex-col justify-between"
    >
      {/* Full-bleed crossfading slideshow of plot / open-land backgrounds */}
      <HeroSlides />

      {/* Balanced top & bottom dark gradient scrim for crisp legibility across all screen ratios */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-brand-navy/70 via-brand-navy/25 to-brand-navy/80"
      />

      {/* Smart sticky / hide-on-scroll-down Navbar overlaid on hero */}
      <Navbar overlay />

      {/* Top region: Sub-header + Display Headline */}
      <div className="relative z-20 w-full pt-24 sm:pt-28 lg:pt-32">
        <div className="mx-auto w-full max-w-[var(--spacing-container-max)] px-5 sm:px-6 md:px-10">
          {/* Sub-header row */}
          <div className="flex flex-wrap items-end justify-between gap-4 text-[13.5px] sm:text-[14px] leading-[1.35] text-hero-text">
            <p className="font-normal text-white/90">
              Surveyed residential, commercial &amp; coastal land
              <br className="hidden sm:inline" /> across East Africa
            </p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/14 px-3.5 py-1 text-[12px] font-semibold text-amber-300 ring-1 ring-white/20 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Satellite Map · Realistic 2D/3D Studio
            </span>
          </div>

          {/* Full-container 1px divider */}
          <div
            aria-hidden="true"
            className="mt-3.5 h-px w-full bg-white/25"
          />

          {/* Hero display headline — fluid scale without clipping on tablets */}
          <h1 className="mt-4 sm:mt-5 text-center font-medium text-hero-text tracking-[-0.045em] leading-[1.03] text-[clamp(36px,6.4vw,106px)] text-balance">
            Start Your Plot Discovery
          </h1>
        </div>
      </div>

      {/* Bottom band — cleanly adapts across mobile, tablet, and desktop */}
      <div className="relative z-20 w-full pt-10 pb-8 sm:pb-10">
        <div className="relative mx-auto flex w-full max-w-[var(--spacing-container-max)] flex-col items-center gap-6 px-5 sm:px-6 lg:flex-row lg:items-end lg:justify-between md:px-10">
          {/* Bottom-left: Dual Primary & Project CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <Button
              href="/projects"
              variant="light"
              className="gap-2 px-7 py-4 text-[15px] leading-none shadow-md"
            >
              <span>Estate Projects</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Link
              href="/plots"
              className="inline-flex items-center gap-2 rounded-[var(--radius-button)] border border-white/25 bg-brand-navy/75 px-7 py-4 text-[15px] font-medium leading-none text-white shadow-md backdrop-blur-md transition-colors hover:bg-brand-navy"
            >
              View All Plots
            </Link>
          </div>

          {/* Bottom-center: FeaturedPlotCard */}
          <div className="lg:absolute lg:left-1/2 lg:bottom-0 lg:-translate-x-1/2">
            <FeaturedPlotCard plot={currentPlot} />
          </div>

          {/* Bottom-right: Carousel controls + Buy now */}
          <div className="flex justify-center lg:justify-end">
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
