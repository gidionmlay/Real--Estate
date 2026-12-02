export type ArchitecturePresetId =
  | "bungalow-3bed"
  | "villa-2story"
  | "rentals-4unit"
  | "apartments-8unit"
  | "mixed-use-retail"
  | "coastal-villa-pool";

export type ArchitecturePreset = {
  id: ArchitecturePresetId;
  name: string;
  shortName: string;
  category: "residential" | "rental" | "commercial" | "hospitality";
  minSqm: number;
  baseWidthM: number;
  baseDepthM: number;
  floors: number;
  floorHeightM: number;
  parkingBays: number;
  hasPool?: boolean;
  summary: string;
  highlights: string[];
};

export const ARCHITECTURE_PRESETS: ArchitecturePreset[] = [
  {
    id: "bungalow-3bed",
    name: "Modern 3-Bed Family Bungalow",
    shortName: "3-Bed Bungalow",
    category: "residential",
    minSqm: 320,
    baseWidthM: 12.2,
    baseDepthM: 11.4,
    floors: 1,
    floorHeightM: 3.3,
    parkingBays: 2,
    summary:
      "Flat-roof contemporary family home with cantilevered porch, timber lounge facade, 2-car driveway & front garden.",
    highlights: ["3 Bedrooms + Ensuite", "Open Kitchen & Patio", "2 Parking Bays"],
  },
  {
    id: "villa-2story",
    name: "Contemporary 2-Story Villa (G+1)",
    shortName: "2-Story Villa",
    category: "residential",
    minSqm: 360,
    baseWidthM: 11.2,
    baseDepthM: 10.6,
    floors: 2,
    floorHeightM: 3.15,
    parkingBays: 2,
    summary:
      "Stacked modern volumes with upper glass balcony terrace, shaded veranda, and spacious yard.",
    highlights: ["4 Bedrooms (G+1)", "Upper Sky Terrace", "~215 sqm Floor Area"],
  },
  {
    id: "rentals-4unit",
    name: "4-Unit Rental Apartments (G+1)",
    shortName: "4-Unit Rentals",
    category: "rental",
    minSqm: 400,
    baseWidthM: 13.6,
    baseDepthM: 11.8,
    floors: 2,
    floorHeightM: 3.05,
    parkingBays: 4,
    summary:
      "Income-generating 2-story block with 4 modern self-contained units, glazed stairwell core & tenant parking.",
    highlights: ["4 Self-Contained Units", "High Rental Yield", "4 Tenant Parking Bays"],
  },
  {
    id: "apartments-8unit",
    name: "8-Unit Apartment Block (G+2)",
    shortName: "8-Unit Block",
    category: "rental",
    minSqm: 700,
    baseWidthM: 14.5,
    baseDepthM: 19.0,
    floors: 3,
    floorHeightM: 3.05,
    parkingBays: 6,
    summary:
      "Investor-grade 3-story apartment development with rhythmic balconies, rooftop pergola lounge & dedicated parking court.",
    highlights: ["8–12 Rental Units (G+2)", "Rooftop Pergola Deck", "6–8 Parking Bays"],
  },
  {
    id: "mixed-use-retail",
    name: "Mixed-Use Retail + Apartments (G+2)",
    shortName: "Retail + Apts",
    category: "commercial",
    minSqm: 500,
    baseWidthM: 14.0,
    baseDepthM: 14.5,
    floors: 3,
    floorHeightM: 3.25,
    parkingBays: 5,
    summary:
      "Ground-floor glazed commercial shops with signage canopy and two residential rental floors above.",
    highlights: ["3–4 Ground Shops", "Upper Rental Suites", "Roadside Frontage"],
  },
  {
    id: "coastal-villa-pool",
    name: "Luxury Villa + Swimming Pool",
    shortName: "Villa + Pool",
    category: "hospitality",
    minSqm: 600,
    baseWidthM: 14.2,
    baseDepthM: 12.2,
    floors: 2,
    floorHeightM: 3.2,
    parkingBays: 3,
    hasPool: true,
    summary:
      "Resort-inspired L-shaped contemporary villa wrapping a private swimming pool, timber sun deck & tropical garden.",
    highlights: ["Private Swimming Pool", "Timber Sun Deck", "Ideal for Airbnb / Executive"],
  },
];

export function computePlotDimensions(
  sizeSqm: number,
  explicitWidthM?: number | null,
  explicitLengthM?: number | null
): { widthM: number; lengthM: number } {
  if (
    explicitWidthM &&
    explicitLengthM &&
    explicitWidthM >= 8 &&
    explicitLengthM >= 8
  ) {
    return {
      widthM: Math.round(explicitWidthM * 10) / 10,
      lengthM: Math.round(explicitLengthM * 10) / 10,
    };
  }
  if (sizeSqm === 400) return { widthM: 20, lengthM: 20 };
  if (sizeSqm === 600) return { widthM: 20, lengthM: 30 };
  if (sizeSqm === 800) return { widthM: 20, lengthM: 40 };
  if (sizeSqm === 1000) return { widthM: 25, lengthM: 40 };
  if (sizeSqm === 1200) return { widthM: 30, lengthM: 40 };

  const ratio = sizeSqm >= 750 ? 1.5 : 1.15;
  const widthM = Math.round(Math.sqrt(sizeSqm / ratio));
  const lengthM = Math.round(sizeSqm / widthM);
  return { widthM: Math.max(12, widthM), lengthM: Math.max(12, lengthM) };
}

export function pickDefaultPresetForPlot(
  sizeSqm: number,
  plotType?: string
): ArchitecturePresetId {
  if (plotType === "beachfront") {
    return sizeSqm >= 600 ? "coastal-villa-pool" : "villa-2story";
  }
  if (plotType === "commercial" || plotType === "mixed-use") {
    return sizeSqm >= 500 ? "mixed-use-retail" : "rentals-4unit";
  }
  if (sizeSqm >= 750) return "apartments-8unit";
  return "bungalow-3bed";
}
