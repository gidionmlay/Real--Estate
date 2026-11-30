import type {
  Plot,
  PlotFeature,
  PlotRoadAccess,
  PlotTitleDeed,
  PlotType,
} from "@/types/plot";

const PLOT_TYPE_LABELS: Record<PlotType, string> = {
  residential: "Residential",
  commercial: "Commercial",
  agricultural: "Agricultural",
  beachfront: "Beachfront",
  industrial: "Industrial",
  "mixed-use": "Mixed Use",
};

const ROAD_ACCESS_LABELS: Record<PlotRoadAccess, string> = {
  tarmac: "Tarmac",
  murram: "Murram",
  footpath: "Footpath",
};

const TITLE_DEED_SHORT_LABELS: Record<PlotTitleDeed, string> = {
  "title-deed": "Title deed",
  customary: "Customary",
  village: "Village",
};

const TITLE_DEED_FULL_LABELS: Record<PlotTitleDeed, string> = {
  "title-deed": "Title deed (Granted right of occupancy)",
  customary: "Customary right of occupancy",
  village: "Village land certificate",
};

const TITLE_DEED_EXPLANATIONS: Record<PlotTitleDeed, string> = {
  "title-deed":
    "Official surveyed certificate of occupancy issued by the Ministry of Lands, valid for 33, 66, or 99 years and bank-financeable.",
  customary:
    "Certificate of Customary Right of Occupancy (CCRO) registered at the district land registry for surveyed village land.",
  village:
    "Village council allocation letter confirming local ownership; can be upgraded to a formal surveyed title deed.",
};

const FEATURE_LABELS: Record<PlotFeature, string> = {
  water: "Water supply available",
  electricity: "Electricity connection nearby",
  fenced: "Perimeter boundary wall / fenced",
  "near-beach": "Walking distance to beach",
};

export function formatPlotType(type: PlotType): string {
  return PLOT_TYPE_LABELS[type];
}

export function formatRoadAccess(access: PlotRoadAccess): string {
  return ROAD_ACCESS_LABELS[access];
}

export function formatTitleDeedShort(deed: PlotTitleDeed): string {
  return TITLE_DEED_SHORT_LABELS[deed];
}

export function formatTitleDeedFull(deed: PlotTitleDeed): string {
  return TITLE_DEED_FULL_LABELS[deed];
}

/**
 * Formats plot area in sqm, or acres for agricultural plots above 4,000 sqm.
 */
export function formatArea(sizeSqm: number, type?: PlotType): string {
  if (type === "agricultural" && sizeSqm > 4000) {
    const acres = sizeSqm / 4046.8564;
    const formatted = Number(acres.toFixed(1)).toString();
    return `${formatted} acres`;
  }
  return `${sizeSqm.toLocaleString("en-US")} sqm`;
}

/**
 * Formats compact TZS price: e.g. "TZS 85M", "TZS 1.2B", or "TZS 1.2M /mo".
 */
export function formatPriceCompact(
  price: number,
  listing: Plot["listing"]
): string {
  let amount: string;
  if (price >= 1_000_000_000) {
    const billions = price / 1_000_000_000;
    amount = `${Number(billions.toFixed(2))}B`;
  } else if (price >= 1_000_000) {
    const millions = price / 1_000_000;
    amount = `${Number(millions.toFixed(1))}M`;
  } else if (price >= 1_000) {
    const thousands = price / 1_000;
    amount = `${Number(thousands.toFixed(0))}K`;
  } else {
    amount = price.toLocaleString("en-US");
  }

  return listing === "rent" ? `TZS ${amount} /mo` : `TZS ${amount}`;
}

/**
 * Formats full TZS price for tooltip/title attributes: e.g. "TZS 85,000,000".
 */
export function formatPriceFull(
  price: number,
  listing: Plot["listing"]
): string {
  const formatted = `TZS ${price.toLocaleString("en-US")}`;
  return listing === "rent" ? `${formatted} per month` : formatted;
}

/**
 * Formats a nullable numeric input with thousands separators.
 */
export function formatNumberInput(value: number | null): string {
  if (value === null || Number.isNaN(value)) return "";
  return value.toLocaleString("en-US");
}

/**
 * Parses a numeric string (with optional commas) into a positive integer or null.
 */
export function parseNumberInput(raw: string): number | null {
  const digits = raw.replace(/[^\d]/g, "");
  if (!digits) return null;
  const parsed = Number.parseInt(digits, 10);
  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * Formats full TZS price for plot detail display:
 * e.g. "TZS 85,000,000" or "TZS 3,500,000/month".
 */
export function formatPriceDetail(
  price: number,
  listing: Plot["listing"]
): string {
  const formatted = `TZS ${price.toLocaleString("en-US")}`;
  return listing === "rent" ? `${formatted}/month` : formatted;
}

/**
 * Computes and formats price per sqm: e.g. "TZS 70,833 / sqm".
 */
export function formatPricePerSqm(
  price: number,
  sizeSqm: number,
  listing: Plot["listing"]
): string {
  if (sizeSqm <= 0) return "";
  const perSqm = Math.round(price / sizeSqm);
  const formatted = `TZS ${perSqm.toLocaleString("en-US")} / sqm`;
  return listing === "rent" ? `${formatted} per month` : formatted;
}

/**
 * Formats plot size in sqm, appending acres when >= 4,000 sqm.
 */
export function formatAreaDetail(sizeSqm: number): string {
  const sqmText = `${sizeSqm.toLocaleString("en-US")} sqm`;
  if (sizeSqm >= 4000) {
    const acres = Number((sizeSqm / 4046.8564).toFixed(1));
    return `${sqmText} (${acres} acres)`;
  }
  return sqmText;
}

/**
 * Formats an ISO listing date into a readable label, e.g. "Nov 28, 2026".
 */
export function formatListingDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatFeatureLabel(feature: PlotFeature): string {
  return FEATURE_LABELS[feature];
}

export function getTitleDeedExplanation(deed: PlotTitleDeed): string {
  return TITLE_DEED_EXPLANATIONS[deed];
}

