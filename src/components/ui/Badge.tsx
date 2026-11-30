import type { ReactNode } from "react";

type BadgeVariant = "type" | "status" | "count";

type BadgeProps = {
  variant?: BadgeVariant;
  className?: string;
  children: ReactNode;
};

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  type: "bg-badge-peach text-badge-brown uppercase text-[10px] font-semibold tracking-[0.04em] px-2.5 py-1 rounded-full leading-none",
  status:
    "bg-surface-white text-brand-navy uppercase text-[10px] font-semibold tracking-[0.04em] px-2.5 py-1 rounded-full leading-none shadow-xs",
  count:
    "bg-brand-navy text-hero-text text-[11px] font-semibold px-2 py-0.5 rounded-full leading-none",
};

/**
 * Reusable pill badge for plot type, listing status, and filter counts.
 */
export function Badge({
  variant = "status",
  className = "",
  children,
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center justify-center whitespace-nowrap ${VARIANT_CLASSES[variant]} ${className}`.trim()}
    >
      {children}
    </span>
  );
}

