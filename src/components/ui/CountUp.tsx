"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

type CountUpProps = {
  value: number;
  durationMs?: number;
  format?: (value: number) => string;
  className?: string;
};

/**
 * Smoothly animates numeric transitions using requestAnimationFrame.
 * Jumps immediately when prefers-reduced-motion is enabled.
 */
export function CountUp({
  value,
  durationMs = 500,
  format = (n) => Math.round(n).toLocaleString("en-US"),
  className = "",
}: CountUpProps) {
  const prefersReducedMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(value);
  const fromRef = useRef(value);

  useEffect(() => {
    if (prefersReducedMotion || durationMs <= 0) {
      fromRef.current = value;
      setDisplayValue(value);
      return;
    }

    const startValue = fromRef.current;
    if (startValue === value) return;

    let frameId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - t, 3);
      const current = startValue + (value - startValue) * eased;
      setDisplayValue(current);

      if (t < 1) {
        frameId = window.requestAnimationFrame(step);
      } else {
        fromRef.current = value;
        setDisplayValue(value);
      }
    };

    frameId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(frameId);
      fromRef.current = value;
    };
  }, [value, durationMs, prefersReducedMotion]);

  return (
    <span className={`tabular-nums ${className}`.trim()}>
      {format(displayValue)}
    </span>
  );
}

