"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import type { PlotFilters, PlotType } from "@/types/plot";
import { FiltersSidebar } from "@/components/plots/FiltersSidebar";
import { Button } from "@/components/ui/Button";

type MobileFiltersDrawerProps = {
  open: boolean;
  onClose: () => void;
  filters: PlotFilters;
  typeCounts: Record<PlotType, number>;
  activeFilterCount: number;
  resultCount: number;
  onChange: (next: PlotFilters) => void;
  onClear: () => void;
};

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Accessible bottom-sheet drawer for plot filters on viewports <1024px.
 * Reuses FiltersSidebar directly, traps Tab focus, and closes on Escape.
 */
export function MobileFiltersDrawer({
  open,
  onClose,
  filters,
  typeCounts,
  activeFilterCount,
  resultCount,
  onChange,
  onClear,
}: MobileFiltersDrawerProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Move initial focus inside the drawer
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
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
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
      previousFocusRef.current?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
      />

      {/* Bottom sheet panel */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Plot filters"
        className="fixed inset-x-0 bottom-0 z-10 flex max-h-[88vh] flex-col rounded-t-[24px] bg-surface-white shadow-2xl"
      >
        {/* Sticky header */}
        <div className="flex items-center justify-between border-b border-black/[0.06] px-5 py-4">
          <div className="flex items-center gap-3">
            <h3 className="text-[16px] font-semibold text-brand-navy">
              Filters
            </h3>
            <button
              type="button"
              onClick={onClear}
              disabled={activeFilterCount === 0}
              className="text-[12px] font-medium text-brand-navy/80 hover:text-brand-navy disabled:cursor-not-allowed disabled:text-ink-muted/50 cursor-pointer"
            >
              Clear all
            </button>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-surface-section text-brand-navy hover:bg-black/10 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable filter controls */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          <FiltersSidebar
            embedded
            filters={filters}
            typeCounts={typeCounts}
            activeFilterCount={activeFilterCount}
            onChange={onChange}
            onClear={onClear}
          />
        </div>

        {/* Sticky footer CTA */}
        <div className="border-t border-black/[0.06] bg-surface-white px-5 py-4">
          <Button
            type="button"
            variant="dark"
            onClick={onClose}
            className="w-full py-3.5 text-[14px]"
          >
            Show {resultCount} {resultCount === 1 ? "plot" : "plots"}
          </Button>
        </div>
      </div>
    </div>
  );
}

