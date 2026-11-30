"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";

type RangeSliderProps = {
  min: number;
  max: number;
  step: number;
  valueMin: number | null;
  valueMax: number | null;
  formatValue: (value: number) => string;
  minAriaLabel: string;
  maxAriaLabel: string;
  onChange: (nextMin: number | null, nextMax: number | null) => void;
};

type ActiveThumb = "min" | "max" | null;

/**
 * Reusable interactive dual-handle draggable range slider with live readout badges,
 * track click-to-jump, pointer capture, and full keyboard accessibility.
 */
export function RangeSlider({
  min,
  max,
  step,
  valueMin,
  valueMax,
  formatValue,
  minAriaLabel,
  maxAriaLabel,
  onChange,
}: RangeSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeThumb, setActiveThumb] = useState<ActiveThumb>(null);

  const clampAndSnap = useCallback(
    (raw: number) => {
      const clamped = Math.min(max, Math.max(min, raw));
      const snapped = Math.round((clamped - min) / step) * step + min;
      return Math.min(max, Math.max(min, snapped));
    },
    [min, max, step]
  );

  const resolvedMin = valueMin === null ? min : clampAndSnap(valueMin);
  const resolvedMax = valueMax === null ? max : clampAndSnap(valueMax);
  const safeMin = Math.min(resolvedMin, resolvedMax);
  const safeMax = Math.max(resolvedMin, resolvedMax);

  const range = Math.max(1, max - min);
  const minPercent = ((safeMin - min) / range) * 100;
  const maxPercent = ((safeMax - min) / range) * 100;

  const emitChange = useCallback(
    (nextMin: number, nextMax: number) => {
      const outMin = nextMin <= min ? null : nextMin;
      const outMax = nextMax >= max ? null : nextMax;
      onChange(outMin, outMax);
    },
    [min, max, onChange]
  );

  const valueFromClientX = useCallback(
    (clientX: number) => {
      const track = trackRef.current;
      if (!track) return min;
      const rect = track.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      return clampAndSnap(min + ratio * range);
    },
    [clampAndSnap, min, range]
  );

  const updateFromPointer = useCallback(
    (thumb: "min" | "max", clientX: number) => {
      const nextVal = valueFromClientX(clientX);
      if (thumb === "min") {
        const bounded = Math.min(nextVal, safeMax - step);
        emitChange(Math.max(min, bounded), safeMax);
      } else {
        const bounded = Math.max(nextVal, safeMin + step);
        emitChange(safeMin, Math.min(max, bounded));
      }
    },
    [emitChange, max, min, safeMax, safeMin, step, valueFromClientX]
  );

  const handleTrackPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const clickedVal = valueFromClientX(event.clientX);
    const distToMin = Math.abs(clickedVal - safeMin);
    const distToMax = Math.abs(clickedVal - safeMax);
    const targetThumb: "min" | "max" = distToMin <= distToMax ? "min" : "max";

    setActiveThumb(targetThumb);
    event.currentTarget.setPointerCapture(event.pointerId);
    updateFromPointer(targetThumb, event.clientX);
  };

  const handleTrackPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!activeThumb) return;
    updateFromPointer(activeThumb, event.clientX);
  };

  const handleTrackPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (!activeThumb) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setActiveThumb(null);
  };

  useEffect(() => {
    if (!activeThumb) return;
    const reset = () => setActiveThumb(null);
    window.addEventListener("pointercancel", reset);
    return () => window.removeEventListener("pointercancel", reset);
  }, [activeThumb]);

  const handleThumbKeyDown = (
    thumb: "min" | "max",
    event: KeyboardEvent<HTMLButtonElement>
  ) => {
    const bigStep = step * 5;
    let delta = 0;

    switch (event.key) {
      case "ArrowRight":
      case "ArrowUp":
        delta = step;
        break;
      case "ArrowLeft":
      case "ArrowDown":
        delta = -step;
        break;
      case "PageUp":
        delta = bigStep;
        break;
      case "PageDown":
        delta = -bigStep;
        break;
      case "Home":
        event.preventDefault();
        if (thumb === "min") emitChange(min, safeMax);
        else emitChange(safeMin, Math.min(max, safeMin + step));
        return;
      case "End":
        event.preventDefault();
        if (thumb === "min") emitChange(Math.max(min, safeMax - step), safeMax);
        else emitChange(safeMin, max);
        return;
      default:
        return;
    }

    event.preventDefault();
    if (thumb === "min") {
      const next = Math.min(safeMax - step, Math.max(min, safeMin + delta));
      emitChange(next, safeMax);
    } else {
      const next = Math.max(safeMin + step, Math.min(max, safeMax + delta));
      emitChange(safeMin, next);
    }
  };

  const minLabel = formatValue(safeMin);
  const maxLabel =
    safeMax >= max ? `${formatValue(max)}+` : formatValue(safeMax);

  return (
    <div className="select-none">
      {/* Live dynamic min / max readout */}
      <div className="mb-3 flex items-center justify-between gap-2 text-[12px] font-medium tabular-nums">
        <span
          className={`rounded-md px-2 py-0.5 transition-colors ${
            activeThumb === "min"
              ? "bg-brand-navy text-hero-text"
              : "bg-surface-section text-brand-navy"
          }`}
        >
          {minLabel}
        </span>
        <span className="text-[11px] text-ink-muted" aria-hidden="true">
          &ndash;
        </span>
        <span
          className={`rounded-md px-2 py-0.5 transition-colors ${
            activeThumb === "max"
              ? "bg-brand-navy text-hero-text"
              : "bg-surface-section text-brand-navy"
          }`}
        >
          {maxLabel}
        </span>
      </div>

      {/* Interactive draggable track + dual handles */}
      <div
        ref={trackRef}
        onPointerDown={handleTrackPointerDown}
        onPointerMove={handleTrackPointerMove}
        onPointerUp={handleTrackPointerUp}
        onPointerCancel={handleTrackPointerUp}
        className="relative flex h-6 w-full cursor-pointer items-center touch-none"
      >
        <div className="relative h-1.5 w-full rounded-full bg-black/10">
          <div
            className="absolute top-0 bottom-0 rounded-full bg-brand-navy transition-[background-color] duration-150"
            style={{
              left: `${minPercent}%`,
              right: `${100 - maxPercent}%`,
            }}
          />
        </div>

        {/* Min handle */}
        <button
          type="button"
          role="slider"
          aria-label={minAriaLabel}
          aria-valuemin={min}
          aria-valuemax={safeMax - step}
          aria-valuenow={safeMin}
          aria-valuetext={minLabel}
          onKeyDown={(e) => handleThumbKeyDown("min", e)}
          onPointerDown={(e) => {
            e.stopPropagation();
            if (e.button !== 0) return;
            setActiveThumb("min");
            trackRef.current?.setPointerCapture(e.pointerId);
          }}
          style={{ left: `${minPercent}%` }}
          className={`absolute top-1/2 h-[18px] w-[18px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-brand-navy bg-surface-white shadow-sm transition-transform duration-150 cursor-grab active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy ${
            activeThumb === "min"
              ? "z-20 scale-115 ring-4 ring-brand-navy/15"
              : "z-10 hover:scale-110"
          }`}
        />

        {/* Max handle */}
        <button
          type="button"
          role="slider"
          aria-label={maxAriaLabel}
          aria-valuemin={safeMin + step}
          aria-valuemax={max}
          aria-valuenow={safeMax}
          aria-valuetext={maxLabel}
          onKeyDown={(e) => handleThumbKeyDown("max", e)}
          onPointerDown={(e) => {
            e.stopPropagation();
            if (e.button !== 0) return;
            setActiveThumb("max");
            trackRef.current?.setPointerCapture(e.pointerId);
          }}
          style={{ left: `${maxPercent}%` }}
          className={`absolute top-1/2 h-[18px] w-[18px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-brand-navy bg-surface-white shadow-sm transition-transform duration-150 cursor-grab active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy ${
            activeThumb === "max"
              ? "z-20 scale-115 ring-4 ring-brand-navy/15"
              : "z-10 hover:scale-110"
          }`}
        />
      </div>
    </div>
  );
}

