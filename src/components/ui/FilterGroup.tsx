import type { ReactNode } from "react";

type FilterGroupProps = {
  label: string;
  htmlFor?: string;
  children: ReactNode;
  noDivider?: boolean;
};

/**
 * Reusable sidebar filter section with uppercase label and soft top divider.
 */
export function FilterGroup({
  label,
  htmlFor,
  children,
  noDivider = false,
}: FilterGroupProps) {
  return (
    <fieldset
      className={noDivider ? "pt-1" : "border-t border-black/[0.06] pt-4"}
    >
      {htmlFor ? (
        <label
          htmlFor={htmlFor}
          className="mb-2.5 block text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-muted"
        >
          {label}
        </label>
      ) : (
        <legend className="mb-2.5 block text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
          {label}
        </legend>
      )}
      {children}
    </fieldset>
  );
}

