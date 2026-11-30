import type { PlotListing, PlotRoadAccess, PlotTitleDeed, PlotType } from "@/types/plot";

export type ProjectFeatureIcon =
  | "Droplets"
  | "Zap"
  | "Route"
  | "Fence"
  | "Mountain"
  | "ShieldCheck";

export type ProjectDistanceIcon =
  | "Building2"
  | "Plane"
  | "Cross"
  | "GraduationCap"
  | "Waves"
  | "Signpost";

export type ProjectFeatureItem = {
  icon: ProjectFeatureIcon;
  label: string;
};

export type ProjectDistanceItem = {
  icon: ProjectDistanceIcon;
  label: string;
  km: number;
};

export type FeaturedProject = {
  plotId: string;
  brokerId: string;
  name: string;
  location: string;
  type: PlotType;
  listing: PlotListing;
  sizeSqm: number;
  price: number;
  titleDeed: PlotTitleDeed;
  roadAccess: PlotRoadAccess;
  water: string;
  electricity: string;
  features: ProjectFeatureItem[];
  about: string[];
  distances: ProjectDistanceItem[];
};

// SAMPLE DATA: replace with verified details
export const project: FeaturedProject = {
  plotId: "njiro-residential-plot", // SAMPLE DATA: replace with verified details
  brokerId: "amina-mwangi", // SAMPLE DATA: replace with verified details
  name: "Mount Meru View Plots", // SAMPLE DATA: replace with verified details
  location: "Njiro, Arusha", // SAMPLE DATA: replace with verified details
  type: "residential", // SAMPLE DATA: replace with verified details
  listing: "sale", // SAMPLE DATA: replace with verified details
  sizeSqm: 1200, // SAMPLE DATA: replace with verified details
  price: 85_000_000, // SAMPLE DATA: replace with verified details
  titleDeed: "title-deed", // SAMPLE DATA: replace with verified details
  roadAccess: "murram", // SAMPLE DATA: replace with verified details
  water: "Municipal line nearby", // SAMPLE DATA: replace with verified details
  electricity: "Grid poles on the road", // SAMPLE DATA: replace with verified details
  features: [
    // SAMPLE DATA: replace with verified details
    { icon: "Droplets", label: "Water connection nearby" },
    { icon: "Zap", label: "Electricity on the road" },
    { icon: "Route", label: "All-season access road" },
    { icon: "Fence", label: "Boundary beacons in place" },
    { icon: "Mountain", label: "Views of Mount Meru" },
    { icon: "ShieldCheck", label: "Title deed available" },
  ],
  about: [
    // SAMPLE DATA: replace with verified details
    "A quiet residential pocket on the edge of Njiro with gentle red-loam slopes, mature acacia shade, and clear morning views toward Mount Meru. Neighbouring compounds are low-density family homes set back from through-traffic.",
    "All-season murram frontage links the parcel to the main Njiro tarmac corridor, keeping daily errands, international schools, and Arusha town centre within an easy drive while preserving a calm suburban setting.",
  ],
  distances: [
    // SAMPLE DATA: replace with verified details
    { icon: "Building2", label: "Arusha town centre", km: 8 },
    { icon: "Plane", label: "Arusha Airport", km: 10 },
    { icon: "Cross", label: "Hospital", km: 4 },
    { icon: "GraduationCap", label: "Primary school", km: 2 },
    { icon: "Waves", label: "Lake Duluti", km: 14 },
    { icon: "Signpost", label: "Main tarmac road", km: 1 },
  ],
};
