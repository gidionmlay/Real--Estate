export type PlotType =
  | "residential"
  | "commercial"
  | "agricultural"
  | "beachfront"
  | "industrial"
  | "mixed-use";

export type PlotListing = "sale" | "rent";

export type PlotRoadAccess = "tarmac" | "murram" | "footpath";

export type PlotTitleDeed = "title-deed" | "customary" | "village";

export type PlotFeature = "water" | "electricity" | "fenced" | "near-beach";

export type PlotSortOption =
  | "newest"
  | "price-asc"
  | "price-desc"
  | "size-desc"
  | "distance-asc";

export type Plot = {
  id: string;
  title: string; // e.g., "Residential plot near Njiro"
  type: PlotType;
  listing: PlotListing;
  region: string; // e.g., "Arusha"
  area: string; // e.g., "Njiro"
  sizeSqm: number;
  price: number; // TZS; per month if listing === "rent"
  roadAccess: PlotRoadAccess;
  titleDeed: PlotTitleDeed;
  features: PlotFeature[];
  image: string;
  createdAt: string; // ISO date, used for "Newest" sort
  description: string;
  gallery: string[]; // 3-6 images, first one = card image
  lat: number; // approximate location
  lng: number;
  brokerId: string;
  distanceToTownKm?: number;
};

export type Broker = {
  id: string;
  name: string;
  role: string;
  phone: string; // E.164, e.g. "+255700000001"
  whatsapp: string; // same format
  photo: string;
  languages: string[];
};

export type PlotFilterFeature = PlotFeature | "tarmac";

export type PlotFilters = {
  search: string;
  region: string; // "" for all regions
  area: string; // "" for all areas
  types: PlotType[];
  listing: "all" | PlotListing;
  minPrice: number | null;
  maxPrice: number | null;
  minSize: number | null;
  maxSize: number | null;
  titleDeeds: PlotTitleDeed[];
  features: PlotFilterFeature[];
  sort: PlotSortOption;
};
