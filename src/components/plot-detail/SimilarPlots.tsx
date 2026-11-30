import type { Plot } from "@/types/plot";
import { PlotCard } from "@/components/plots/PlotCard";

type SimilarPlotsProps = {
  plots: Plot[];
};

export function SimilarPlots({ plots }: SimilarPlotsProps) {
  if (plots.length < 2) {
    return null;
  }

  return (
    <section
      aria-labelledby="similar-plots-heading"
      className="mt-14 border-t border-black/[0.08] pt-12"
    >
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
            More options
          </p>
          <h2
            id="similar-plots-heading"
            className="mt-1 text-[26px] sm:text-[30px] font-semibold tracking-[-0.025em] text-brand-navy"
          >
            Similar plots
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {plots.map((plot) => (
          <PlotCard key={plot.id} plot={plot} />
        ))}
      </div>
    </section>
  );
}

