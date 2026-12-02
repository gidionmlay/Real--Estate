import type {
  Plot,
  PlotFilterFeature,
  PlotFilters,
  PlotListing,
  PlotSortOption,
  PlotTitleDeed,
  PlotType,
} from "@/types/plot";

export const DEFAULT_FILTERS: PlotFilters = {
  search: "",
  region: "",
  area: "",
  types: [],
  listing: "all",
  minPrice: null,
  maxPrice: null,
  minSize: null,
  maxSize: null,
  titleDeeds: [],
  features: [],
  sort: "newest",
};

const VALID_TYPES = new Set<PlotType>([
  "residential",
  "commercial",
  "agricultural",
  "beachfront",
  "industrial",
  "mixed-use",
]);

const VALID_TITLE_DEEDS = new Set<PlotTitleDeed>([
  "title-deed",
  "customary",
  "village",
]);

const VALID_FEATURES = new Set<PlotFilterFeature>([
  "water",
  "electricity",
  "tarmac",
  "fenced",
  "near-beach",
]);

const VALID_SORTS = new Set<PlotSortOption>([
  "newest",
  "price-asc",
  "price-desc",
  "size-desc",
  "distance-asc",
]);

/**
 * Pure filtering and sorting function for Tanzanian land plots.
 *
 * Example usage:
 *   filterPlots(PLOTS, { ...DEFAULT_FILTERS, region: "Arusha" })
 *   // -> returns only Arusha plots sorted by newest
 *
 *   filterPlots(PLOTS, { ...DEFAULT_FILTERS, listing: "rent", sort: "price-asc" })
 *   // -> returns rental/lease plots sorted from lowest monthly TZS price
 *
 *   filterPlots(PLOTS, { ...DEFAULT_FILTERS, types: ["beachfront"], features: ["near-beach"] })
 *   // -> returns beachfront plots with the "near-beach" feature
 */
export function filterPlots(plots: Plot[], filters: PlotFilters): Plot[] {
  const query = filters.search.trim().toLowerCase();
  const regionFilter = filters.region.trim().toLowerCase();
  const areaFilter = filters.area.trim().toLowerCase();

  const filtered = plots.filter((plot) => {
    if (query) {
      const haystack = `${plot.title} ${plot.area} ${plot.region}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    if (regionFilter && plot.region.toLowerCase() !== regionFilter) {
      return false;
    }

    if (areaFilter) {
      const areaMatch = plot.area.toLowerCase().includes(areaFilter);
      const titleMatch = plot.title.toLowerCase().includes(areaFilter);
      if (!areaMatch && !titleMatch) return false;
    }

    if (filters.listing !== "all" && plot.listing !== filters.listing) {
      return false;
    }

    if (filters.types.length > 0 && !filters.types.includes(plot.type)) {
      return false;
    }

    if (filters.minPrice !== null && plot.price < filters.minPrice) {
      return false;
    }

    if (filters.maxPrice !== null && plot.price > filters.maxPrice) {
      return false;
    }

    if (filters.minSize !== null && plot.sizeSqm < filters.minSize) {
      return false;
    }

    if (filters.maxSize !== null && plot.sizeSqm > filters.maxSize) {
      return false;
    }

    if (
      filters.titleDeeds.length > 0 &&
      !filters.titleDeeds.includes(plot.titleDeed)
    ) {
      return false;
    }

    if (filters.features.length > 0) {
      const hasAllFeatures = filters.features.every((feature) => {
        if (feature === "tarmac") {
          return plot.roadAccess === "tarmac";
        }
        return plot.features.includes(feature);
      });
      if (!hasAllFeatures) return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (filters.sort) {
      case "price-asc":
        return a.price - b.price;
      case "price-desc":
        return b.price - a.price;
      case "size-desc":
        return b.sizeSqm - a.sizeSqm;
      case "distance-asc":
        return (a.distanceToTownKm ?? 999) - (b.distanceToTownKm ?? 999);
      case "newest":
      default:
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
    }
  });
}

/**
 * Counts how many filter controls are currently active (excluding sort).
 */
export function countActiveFilters(filters: PlotFilters): number {
  let count = 0;
  if (filters.search.trim()) count += 1;
  if (filters.region) count += 1;
  if (filters.area.trim()) count += 1;
  if (filters.listing !== "all") count += 1;
  count += filters.types.length;
  if (filters.minPrice !== null || filters.maxPrice !== null) count += 1;
  if (filters.minSize !== null || filters.maxSize !== null) count += 1;
  count += filters.titleDeeds.length;
  count += filters.features.length;
  return count;
}

/**
 * Parses URLSearchParams into a strongly typed PlotFilters object.
 */
export function parseFiltersFromSearchParams(
  params: Pick<URLSearchParams, "get">
): PlotFilters {
  const search = params.get("q") ?? "";
  const region = params.get("region") ?? "";
  const area = params.get("area") ?? "";

  const rawListing = params.get("listing");
  const listing: "all" | PlotListing =
    rawListing === "sale" || rawListing === "rent" ? rawListing : "all";

  const rawTypes = params.get("type")?.split(",").filter(Boolean) ?? [];
  const types = rawTypes.filter((t): t is PlotType =>
    VALID_TYPES.has(t as PlotType)
  );

  const rawDeeds = params.get("deed")?.split(",").filter(Boolean) ?? [];
  const titleDeeds = rawDeeds.filter((d): d is PlotTitleDeed =>
    VALID_TITLE_DEEDS.has(d as PlotTitleDeed)
  );

  const rawFeatures = params.get("features")?.split(",").filter(Boolean) ?? [];
  const features = rawFeatures.filter((f): f is PlotFilterFeature =>
    VALID_FEATURES.has(f as PlotFilterFeature)
  );

  const rawSort = params.get("sort");
  const sort: PlotSortOption = VALID_SORTS.has(rawSort as PlotSortOption)
    ? (rawSort as PlotSortOption)
    : "newest";

  const parseNum = (key: string): number | null => {
    const val = params.get(key);
    if (!val) return null;
    const n = Number.parseInt(val, 10);
    return Number.isFinite(n) && n >= 0 ? n : null;
  };

  return {
    search,
    region,
    area,
    types,
    listing,
    minPrice: parseNum("minPrice"),
    maxPrice: parseNum("maxPrice"),
    minSize: parseNum("minSize"),
    maxSize: parseNum("maxSize"),
    titleDeeds,
    features,
    sort,
  };
}

/**
 * Serializes PlotFilters into a compact URL query string (omitting defaults).
 */
export function serializeFiltersToSearchParams(
  filters: PlotFilters
): URLSearchParams {
  const params = new URLSearchParams();

  if (filters.search.trim()) params.set("q", filters.search.trim());
  if (filters.region) params.set("region", filters.region);
  if (filters.area.trim()) params.set("area", filters.area.trim());
  if (filters.listing !== "all") params.set("listing", filters.listing);
  if (filters.types.length > 0) params.set("type", filters.types.join(","));
  if (filters.minPrice !== null) params.set("minPrice", String(filters.minPrice));
  if (filters.maxPrice !== null) params.set("maxPrice", String(filters.maxPrice));
  if (filters.minSize !== null) params.set("minSize", String(filters.minSize));
  if (filters.maxSize !== null) params.set("maxSize", String(filters.maxSize));
  if (filters.titleDeeds.length > 0) {
    params.set("deed", filters.titleDeeds.join(","));
  }
  if (filters.features.length > 0) {
    params.set("features", filters.features.join(","));
  }
  if (filters.sort !== "newest") params.set("sort", filters.sort);

  return params;
}

