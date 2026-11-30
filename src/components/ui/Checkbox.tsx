"use client";

import { useId } from "react";

type CheckboxProps = {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  count?: number;
};

/**
 * Reusable accessible checkbox row with optional muted item count.
 */
export function Checkbox({ label, checked, onChange, count }: CheckboxProps) {
  const id = useId();

  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-center justify-between gap-2 py-1 text-[13px] text-brand-navy select-none group"
    >
      <span className="flex items-center gap-2.5 min-w-0">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="h-4 w-4 shrink-0 rounded-[4px] border border-black/20 accent-brand-navy cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy"
        />
        <span className="leading-snug text-brand-navy/90 group-hover:text-brand-navy">
          {label}
        </span>
      </span>

      {typeof count === "number" && (
        <span className="text-[12px] text-ink-muted tabular-nums shrink-0">
          {count}
        </span>
      )}
    </label>
  );
}

