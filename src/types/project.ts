export type ProjectCurrency = "TZS" | "KES" | "USD";

export type ProjectImageItem = {
  url: string;
  caption?: string;
  lat?: number | null;
  lng?: number | null;
  heading?: number | null;
  widthM?: number | null;
  lengthM?: number | null;
  sqm?: number | null;
  gpsSource?: "exif" | "manual" | "none";
};

export type ArchitecturalBudgetTier = {
  id: string;
  name: string;
  category: "residential" | "rental" | "commercial" | "hospitality";
  minSqm: number;
  footprintSqm: number;
  floors: number;
  estimatedBuildCost: number;
  summary: string;
};

export type SerializedProjectPlot = {
  id: string;
  projectId: string;
  plotCode: string;
  sizeSqm: number;
  widthM: number | null;
  lengthM: number | null;
  price: number;
  status: "available" | "reserved" | "sold";
  listing: "sale" | "rent";
  lat: number | null;
  lng: number | null;
  polygon: [number, number][] | null;
  recommendedUse: string;
};

export type SerializedSellerPublic = {
  id: string;
  name: string;
  companyName: string;
  phone: string;
  whatsapp: string;
  verified: boolean;
};

export type SerializedProject = {
  id: string;
  slug: string;
  sellerId: string;
  seller: SerializedSellerPublic;
  name: string;
  tagline: string;
  description: string;
  region: string;
  area: string;
  distanceToMainRoadKm: number;
  roadAccess: "tarmac" | "murram" | "footpath";
  titleDeed: "title-deed" | "customary" | "village";
  listing: "sale" | "rent";
  lat: number;
  lng: number;
  masterBoundary: [number, number][] | null;
  totalAreaSqm: number;
  allowedPlotSizes: number[];
  currency: ProjectCurrency;
  pricePerSqm: number;
  surveyFee: number;
  installmentMonths: number;
  depositPercent: number;
  budgetTiers: ArchitecturalBudgetTier[];
  features: string[];
  coverImage: string;
  images: ProjectImageItem[];
  status: "published" | "draft";
  createdAt: string;
  updatedAt: string;
  plots: SerializedProjectPlot[];
};

export type SerializedBuyerQuote = {
  id: string;
  projectId: string;
  projectName: string;
  projectSlug: string;
  plotId: string | null;
  plotCode: string | null;
  buyerName: string;
  buyerPhone: string;
  buyerEmail: string | null;
  selectedSizeSqm: number;
  paymentPlan: "cash" | "installment";
  selectedBuildTier: string | null;
  landTotal: number;
  feesTotal: number;
  estimatedBuildCost: number | null;
  grandTotal: number;
  currency: ProjectCurrency;
  notes: string | null;
  status: "new" | "contacted" | "site-visit" | "closed";
  createdAt: string;
};

export const DEFAULT_BUDGET_TIERS: ArchitecturalBudgetTier[] = [
  {
    id: "bungalow-3bed",
    name: "Modern 3-Bed Family Bungalow",
    category: "residential",
    minSqm: 400,
    footprintSqm: 145,
    floors: 1,
    estimatedBuildCost: 95_000_000,
    summary:
      "3 bedrooms, open living/dining, 2-car parking & front garden (~36% coverage on 400 sqm).",
  },
  {
    id: "villa-2story",
    name: "Contemporary 2-Story Villa (G+1)",
    category: "residential",
    minSqm: 400,
    footprintSqm: 118,
    floors: 2,
    estimatedBuildCost: 165_000_000,
    summary:
      "4 bedrooms + terrace balcony, courtyard & optional plunge pool (~215 sqm total floor area).",
  },
  {
    id: "rentals-4unit",
    name: "4-Unit Rental Apartments (G+1)",
    category: "rental",
    minSqm: 400,
    footprintSqm: 168,
    floors: 2,
    estimatedBuildCost: 185_000_000,
    summary:
      "High-yield 1- and 2-bedroom rental units with dedicated tenant parking bays.",
  },
  {
    id: "apartments-8unit",
    name: "8-Unit Apartment Block (G+2)",
    category: "rental",
    minSqm: 800,
    footprintSqm: 280,
    floors: 3,
    estimatedBuildCost: 390_000_000,
    summary:
      "Income-focused residential block on 800+ sqm with 8 parking slots & rooftop lounge.",
  },
];
