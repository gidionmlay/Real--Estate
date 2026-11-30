import type { Plot } from "@/types/plot";

/**
 * Selects up to `limit` similar plots excluding the current plot:
 * 1. Same region first (ordered by closest price).
 * 2. Then other regions within ±40% of the current plot's price (ordered by closest price).
 *    Price matching only compares like with like (sale vs sale, monthly rent vs rent).
 */
export function getSimilarPlots(
  currentPlot: Plot,
  allPlots: Plot[],
  limit = 3
): Plot[] {
  const candidates = allPlots.filter((plot) => plot.id !== currentPlot.id);

  const sameRegion = candidates
    .filter((plot) => plot.region === currentPlot.region)
    .sort(
      (a, b) =>
        Math.abs(a.price - currentPlot.price) -
        Math.abs(b.price - currentPlot.price)
    );

  const minPrice = currentPlot.price * 0.6;
  const maxPrice = currentPlot.price * 1.4;

  const similarPrice = candidates
    .filter(
      (plot) =>
        plot.region !== currentPlot.region &&
        plot.listing === currentPlot.listing &&
        plot.price >= minPrice &&
        plot.price <= maxPrice
    )
    .sort(
      (a, b) =>
        Math.abs(a.price - currentPlot.price) -
        Math.abs(b.price - currentPlot.price)
    );

  return [...sameRegion, ...similarPrice].slice(0, limit);
}

