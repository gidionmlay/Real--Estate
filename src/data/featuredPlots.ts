import type { Plot } from "@/types/plot";
import { PLOTS } from "@/data/plots";

/**
 * Featured plots for the hero carousel, derived from the unified Plot model.
 * Uses the hero placeholder image so the hero thumbnail renders cleanly until
 * per-plot photography is uploaded.
 */
export const FEATURED_PLOTS: Plot[] = PLOTS.slice(0, 3).map((plot) => ({
  ...plot,
  image: "/images/hero.jpg",
}));
