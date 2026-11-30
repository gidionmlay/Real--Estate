import { Check } from "lucide-react";
import type { PlotFeature } from "@/types/plot";
import { formatFeatureLabel } from "@/lib/format";

type PlotFeaturesProps = {
  features: PlotFeature[];
};

export function PlotFeatures({ features }: PlotFeaturesProps) {
  if (features.length === 0) return null;

  return (
    <section aria-labelledby="features-heading" className="py-8">
      <h2
        id="features-heading"
        className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted"
      >
        Features
      </h2>

      <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {features.map((feature) => (
          <li
            key={feature}
            className="flex items-center gap-3 rounded-[14px] border border-black/[0.06] bg-surface-white px-4 py-3 text-[14.5px] font-medium text-brand-navy"
          >
            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-badge-peach text-badge-brown">
              <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
            </span>
            <span>{formatFeatureLabel(feature)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

