"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  MapPin,
  X,
} from "lucide-react";
import { PLOT_DETAIL_MOTION } from "@/lib/motion";

type PlotGalleryProps = {
  images: string[];
  title: string;
  area: string;
  region: string;
};

export function PlotGallery({
  images,
  title,
  area,
  region,
}: PlotGalleryProps) {
  const safeImages = images.length > 0 ? images : [""];
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});
  const prefersReduced = useReducedMotion();

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const total = safeImages.length;

  const markFailed = useCallback((idx: number) => {
    setFailedImages((prev) => (prev[idx] ? prev : { ...prev, [idx]: true }));
  }, []);

  const openLightbox = useCallback((idx: number) => {
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    setActiveIndex(idx);
    setLightboxOpen(true);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
  }, []);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  // Body scroll lock, focus management, keyboard controls & focus trap when lightbox is open
  useEffect(() => {
    if (!lightboxOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Move focus into dialog
    const rafId = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeLightbox();
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrev();
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
        return;
      }
      if (event.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [lightboxOpen, closeLightbox, goPrev, goNext]);

  // Up to 4 right-hand thumbnails (indices 1..4). If only 1 image exists, show 0 thumbs.
  const rightThumbIndices = safeImages
    .map((_, idx) => idx)
    .slice(1, 5);
  const extraPhotosCount = Math.max(0, total - 5);

  const renderFallback = (label: string, compact = false) => (
    <div
      role="img"
      aria-label={label}
      className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-[#E5E7EB] text-[#9CA3AF]"
    >
      <MapPin
        className={compact ? "h-5 w-5" : "h-8 w-8"}
        strokeWidth={1.5}
        aria-hidden="true"
      />
      {!compact && (
        <span className="text-[13px] font-medium text-[#6B7280]">
          {area}, {region}
        </span>
      )}
    </div>
  );

  return (
    <section aria-label={`Photo gallery for ${title}`} className="w-full">
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        {/* Main 16:9 image */}
        <div
          className={`relative aspect-[16/9] w-full overflow-hidden rounded-[var(--radius-thumb)] bg-[#E5E7EB] ${
            rightThumbIndices.length > 0 ? "lg:col-span-8" : "lg:col-span-12"
          }`}
        >
          <button
            type="button"
            onClick={() => openLightbox(activeIndex)}
            aria-label={`Open photo ${activeIndex + 1} of ${total} in fullscreen gallery for ${title}`}
            className="group relative block h-full w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-navy"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeIndex}
                initial={prefersReduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={prefersReduced ? undefined : { opacity: 0 }}
                transition={PLOT_DETAIL_MOTION.galleryCrossfade}
                className="relative h-full w-full"
              >
                {!failedImages[activeIndex] && safeImages[activeIndex] ? (
                  <Image
                    src={safeImages[activeIndex]}
                    alt={`${title} in ${area}, ${region} — photo ${activeIndex + 1} of ${total}`}
                    fill
                    priority={activeIndex === 0}
                    sizes="(min-width: 1024px) 66vw, 100vw"
                    onError={() => markFailed(activeIndex)}
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                ) : (
                  renderFallback(`${title} photo ${activeIndex + 1} placeholder`)
                )}
              </motion.div>
            </AnimatePresence>

            {/* Photo counter + expand cue */}
            <span className="pointer-events-none absolute right-3.5 bottom-3.5 inline-flex items-center gap-1.5 rounded-full bg-brand-navy/80 px-3 py-1.5 text-[12px] font-medium text-hero-text backdrop-blur-sm">
              <Expand className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="tabular-nums">
                {activeIndex + 1}/{total}
              </span>
            </span>
          </button>
        </div>

        {/* 2x2 Thumbnail grid on desktop; 4-column strip on mobile */}
        {rightThumbIndices.length > 0 && (
          <div className="grid grid-cols-4 gap-2.5 sm:gap-3 lg:col-span-4 lg:grid-cols-2 lg:grid-rows-2">
            {rightThumbIndices.map((imgIdx, slotIdx) => {
              const isLastSlotWithMore =
                slotIdx === rightThumbIndices.length - 1 &&
                extraPhotosCount > 0;
              const isSelected = activeIndex === imgIdx;

              return (
                <button
                  key={`${safeImages[imgIdx]}-${imgIdx}`}
                  type="button"
                  onClick={() => {
                    if (isLastSlotWithMore) {
                      openLightbox(imgIdx);
                    } else {
                      setActiveIndex(imgIdx);
                    }
                  }}
                  aria-label={
                    isLastSlotWithMore
                      ? `View all ${total} photos for ${title} (+${extraPhotosCount} more)`
                      : `View photo ${imgIdx + 1} of ${total} for ${title}`
                  }
                  aria-pressed={isSelected}
                  className={`group relative aspect-[4/3] lg:aspect-auto lg:h-full w-full overflow-hidden rounded-[14px] bg-[#E5E7EB] cursor-pointer transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy ${
                    isSelected
                      ? "ring-2 ring-brand-navy ring-offset-2 ring-offset-surface-section"
                      : ""
                  }`}
                >
                  {!failedImages[imgIdx] && safeImages[imgIdx] ? (
                    <Image
                      src={safeImages[imgIdx]}
                      alt={`${title} thumbnail ${imgIdx + 1}`}
                      fill
                      sizes="(min-width: 1024px) 18vw, 25vw"
                      onError={() => markFailed(imgIdx)}
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    renderFallback(
                      `${title} thumbnail ${imgIdx + 1} placeholder`,
                      true
                    )
                  )}

                  {isLastSlotWithMore && (
                    <span className="absolute inset-0 flex items-center justify-center bg-brand-navy/60 text-[13px] sm:text-[15px] font-semibold text-hero-text backdrop-blur-[1px] transition-colors group-hover:bg-brand-navy/70">
                      +{extraPhotosCount} photos
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={`Photo gallery for ${title}`}
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0 }}
            transition={PLOT_DETAIL_MOTION.lightboxBackdrop}
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                closeLightbox();
              }
            }}
            onTouchStart={(event) => {
              touchStartXRef.current = event.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(event) => {
              if (touchStartXRef.current === null) return;
              const endX = event.changedTouches[0]?.clientX ?? touchStartXRef.current;
              const delta = endX - touchStartXRef.current;
              touchStartXRef.current = null;
              if (Math.abs(delta) >= 40) {
                if (delta < 0) goNext();
                else goPrev();
              }
            }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-brand-navy/95 p-4 sm:p-8 backdrop-blur-sm"
          >
            {/* Top bar: counter & close */}
            <div className="flex w-full max-w-5xl items-center justify-between pb-4 text-hero-text">
              <span
                aria-live="polite"
                className="text-[14px] font-medium tabular-nums text-white/85"
              >
                {activeIndex + 1}/{total}
              </span>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeLightbox}
                aria-label="Close photo gallery"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-hero-text transition-colors hover:bg-white/20 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Center image + prev/next controls */}
            <div className="relative flex w-full max-w-5xl flex-1 items-center justify-center">
              {total > 1 && (
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous photo"
                  className="absolute left-0 sm:left-2 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-brand-navy/80 text-hero-text border border-white/15 transition-colors hover:bg-white/20 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <ChevronLeft className="h-6 w-6" aria-hidden="true" />
                </button>
              )}

              <motion.div
                key={`lightbox-${activeIndex}`}
                initial={
                  prefersReduced
                    ? false
                    : {
                        opacity: 0,
                        scale: PLOT_DETAIL_MOTION.lightboxContent.initialScale,
                      }
                }
                animate={{ opacity: 1, scale: 1 }}
                exit={prefersReduced ? undefined : { opacity: 0, scale: 0.98 }}
                transition={{
                  duration: PLOT_DETAIL_MOTION.lightboxContent.duration,
                  ease: PLOT_DETAIL_MOTION.lightboxContent.ease,
                }}
                className="relative aspect-[16/10] w-full max-w-4xl overflow-hidden rounded-[20px] bg-[#14232F]"
              >
                {!failedImages[activeIndex] && safeImages[activeIndex] ? (
                  <Image
                    src={safeImages[activeIndex]}
                    alt={`${title} in ${area}, ${region} — photo ${activeIndex + 1} of ${total}`}
                    fill
                    sizes="(min-width: 1024px) 900px, 95vw"
                    onError={() => markFailed(activeIndex)}
                    className="object-cover"
                  />
                ) : (
                  renderFallback(`${title} photo ${activeIndex + 1} placeholder`)
                )}
              </motion.div>

              {total > 1 && (
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next photo"
                  className="absolute right-0 sm:right-2 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-brand-navy/80 text-hero-text border border-white/15 transition-colors hover:bg-white/20 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <ChevronRight className="h-6 w-6" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Bottom caption */}
            <p className="mt-4 max-w-2xl truncate text-center text-[13px] text-white/70">
              {title} &middot; {area}, {region}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

