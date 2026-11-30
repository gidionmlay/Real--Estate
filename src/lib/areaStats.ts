import type { Area } from "@/data/areas";
import type { Plot } from "@/types/plot";
import {
  DEFAULT_FILTERS,
  filterPlots,
  serializeFiltersToSearchParams,
} from "@/lib/filterPlots";

export type AreaWithStats = Area & {
  plotCount: number;
  href: string;
};

/**
 * Enriches each Area with its exact matching plot count and filtered /plots URL.
 */
export function buildAreasWithStats(
  plots: Plot[],
  areasList: Area[]
): AreaWithStats[] {
  return areasList.map((area) => {
    const areaFilters = {
      ...DEFAULT_FILTERS,
      region: area.region,
      area: area.name,
    };

    const matchingPlots = filterPlots(plots, areaFilters);
    const params = serializeFiltersToSearchParams(areaFilters);

    return {
      ...area,
      plotCount: matchingPlots.length,
      href: `/plots?${params.toString()}`,
    };
  });
}

