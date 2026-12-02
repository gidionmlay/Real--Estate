"use client";

import {
  Component,
  type ReactNode,
  useEffect,
  useMemo,
  useState,
} from "react";
import dynamic from "next/dynamic";
import {
  Building,
  ExternalLink,
  GraduationCap,
  HeartPulse,
  Layers,
  MapPin,
  Navigation,
  Ruler,
  Satellite,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import type {
  NearbyServiceCategory,
  NearbyServiceItem,
} from "@/app/api/nearby/route";
import type { MapSubplotItem } from "./PlotMapInner";

type PlotMapProps = {
  lat: number;
  lng: number;
  area: string;
  region: string;
  sizeSqm?: number;
  subplots?: MapSubplotItem[];
  selectedSubplotId?: string | null;
  onSelectSubplot?: (id: string) => void;
};

function MapLoadingSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading geospatial map"
      className="flex h-[390px] w-full flex-col items-center justify-center gap-2 rounded-[20px] border border-black/[0.06] bg-[#E5E7EB]/80 text-ink-muted animate-pulse"
    >
      <Satellite className="h-6 w-6 text-ink-muted/70" aria-hidden="true" />
      <span className="text-[13px] font-medium">Loading satellite geospatial map…</span>
    </div>
  );
}

const DynamicPlotMapInner = dynamic(() => import("./PlotMapInner"), {
  ssr: false,
  loading: () => <MapLoadingSkeleton />,
});

type ErrorBoundaryProps = {
  fallback: ReactNode;
  children: ReactNode;
};

class MapErrorBoundary extends Component<
  ErrorBoundaryProps,
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function haversineMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDistance(meters: number): string {
  return meters >= 1000
    ? `${(meters / 1000).toFixed(2)} km`
    : `${Math.round(meters)} m`;
}

const CATEGORY_META: Record<
  NearbyServiceCategory,
  { label: string; badge: string; icon: typeof GraduationCap }
> = {
  road: {
    label: "Roads & Transit",
    badge: "bg-teal-50 text-teal-800 border-teal-200",
    icon: Navigation,
  },
  school: {
    label: "Schools",
    badge: "bg-blue-50 text-blue-800 border-blue-200",
    icon: GraduationCap,
  },
  hospital: {
    label: "Health",
    badge: "bg-red-50 text-red-800 border-red-200",
    icon: HeartPulse,
  },
  market: {
    label: "Shops & Markets",
    badge: "bg-amber-50 text-amber-900 border-amber-200",
    icon: ShoppingBag,
  },
  amenity: {
    label: "Services",
    badge: "bg-purple-50 text-purple-800 border-purple-200",
    icon: Building,
  },
};

export function PlotMap({
  lat,
  lng,
  area,
  region,
  sizeSqm = 800,
  subplots,
  selectedSubplotId,
  onSelectSubplot,
}: PlotMapProps) {
  const [layerMode, setLayerMode] = useState<"satellite" | "street">("satellite");
  const [measureMode, setMeasureMode] = useState(false);
  const [measurePoints, setMeasurePoints] = useState<[number, number][]>([]);
  const [services, setServices] = useState<NearbyServiceItem[]>([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<
    NearbyServiceCategory | "all"
  >("all");

  useEffect(() => {
    let active = true;
    setLoadingServices(true);
    fetch(
      `/api/nearby?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(
        lng
      )}&area=${encodeURIComponent(area)}`
    )
      .then((res) => res.json())
      .then((data: { ok?: boolean; services?: NearbyServiceItem[] }) => {
        if (active && data.ok && Array.isArray(data.services)) {
          setServices(data.services);
        }
      })
      .catch(() => {
        // Ignore network errors cleanly
      })
      .finally(() => {
        if (active) setLoadingServices(false);
      });

    return () => {
      active = false;
    };
  }, [lat, lng, area]);

  const filteredServices = useMemo(() => {
    if (categoryFilter === "all") return services;
    return services.filter((s) => s.category === categoryFilter);
  }, [services, categoryFilter]);

  const measuredTotalMeters = useMemo(() => {
    if (measurePoints.length < 2) return 0;
    let total = 0;
    for (let i = 1; i < measurePoints.length; i++) {
      total += haversineMeters(
        measurePoints[i - 1][0],
        measurePoints[i - 1][1],
        measurePoints[i][0],
        measurePoints[i][1]
      );
    }
    return total;
  }, [measurePoints]);

  const mapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  const mapsDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

  const fallback = (
    <div className="flex h-[390px] w-full flex-col items-center justify-center gap-2 rounded-[20px] border border-black/[0.08] bg-surface-white px-6 text-center">
      <MapPin className="h-6 w-6 text-brand-navy/70" aria-hidden="true" />
      <p className="text-[15px] font-semibold text-brand-navy">
        Geospatial location: {area}, {region}
      </p>
      <p className="text-[13px] text-ink-muted tabular-nums">
        Coordinates: {lat.toFixed(4)}, {lng.toFixed(4)}
      </p>
      <a
        href={mapsSearchUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-brand-navy underline underline-offset-4"
      >
        <span>Open in Google Maps</span>
        <ExternalLink className="h-3.5 w-3.5" />
      </a>
    </div>
  );

  return (
    <section aria-labelledby="location-heading" className="py-8">
      {/* Header + Geospatial Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="location-heading"
            className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted"
          >
            Geospatial Satellite View &amp; Nearby Services
          </h2>
          <p className="mt-0.5 text-[14px] font-semibold text-brand-navy">
            {area}, {region} · {lat.toFixed(4)}, {lng.toFixed(4)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Satellite / Street toggle */}
          <div className="inline-flex rounded-full bg-surface-section p-1 ring-1 ring-black/[0.08]">
            <button
              type="button"
              onClick={() => setLayerMode("satellite")}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[12px] font-semibold transition-colors cursor-pointer ${
                layerMode === "satellite"
                  ? "bg-brand-navy text-white"
                  : "text-ink-slate hover:text-brand-navy"
              }`}
            >
              <Satellite className="h-3.5 w-3.5" />
              Satellite
            </button>
            <button
              type="button"
              onClick={() => setLayerMode("street")}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[12px] font-semibold transition-colors cursor-pointer ${
                layerMode === "street"
                  ? "bg-brand-navy text-white"
                  : "text-ink-slate hover:text-brand-navy"
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              Street
            </button>
          </div>

          {/* Interactive Measure Distance button */}
          <button
            type="button"
            onClick={() => {
              const next = !measureMode;
              setMeasureMode(next);
              if (next && measurePoints.length === 0) {
                setMeasurePoints([[lat, lng]]);
              }
            }}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors cursor-pointer ${
              measureMode
                ? "bg-amber-400 text-brand-navy shadow-xs"
                : "bg-surface-section text-brand-navy ring-1 ring-black/[0.08] hover:bg-black/10"
            }`}
          >
            <Ruler className="h-3.5 w-3.5" />
            {measureMode ? "Measuring…" : "Measure Distance"}
          </button>

          {measurePoints.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setMeasurePoints([]);
                setMeasureMode(false);
              }}
              aria-label="Clear measurement"
              className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-white px-2.5 py-1.5 text-[12px] font-medium text-ink-slate hover:text-red-600 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Active Measurement Bar */}
      {measureMode && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[14px] border border-amber-300 bg-amber-50 px-4 py-2.5 text-[12.5px] text-amber-950">
          <span>
            Click anywhere on the satellite map to measure distance from the plot
            ({measurePoints.length} point{measurePoints.length === 1 ? "" : "s"} placed).
          </span>
          <span className="font-bold text-brand-navy tabular-nums">
            Total Distance: {formatDistance(measuredTotalMeters)}
          </span>
        </div>
      )}

      {/* Map Container */}
      <div className="mt-4 h-[390px] w-full overflow-hidden rounded-[20px] border border-black/[0.08] bg-brand-navy/10">
        <MapErrorBoundary fallback={fallback}>
          <DynamicPlotMapInner
            lat={lat}
            lng={lng}
            area={area}
            region={region}
            sizeSqm={sizeSqm}
            layerMode={layerMode}
            measureMode={measureMode}
            measurePoints={measurePoints}
            onAddMeasurePoint={(pt) =>
              setMeasurePoints((prev) => [...prev, pt])
            }
            services={filteredServices}
            subplots={subplots}
            selectedSubplotId={selectedSubplotId}
            onSelectSubplot={onSelectSubplot}
          />
        </MapErrorBoundary>
      </div>

      {/* Nearby Services Sorted by Distance */}
      <div className="mt-5 rounded-[18px] border border-black/[0.06] bg-surface-white p-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <h3 className="text-[13px] font-semibold text-brand-navy">
            Nearby Services &amp; Amenities (sorted closest first)
          </h3>
          <div className="flex gap-1.5 overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap plots-scroll-area">
            {(["all", "road", "school", "hospital", "market", "amenity"] as const).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold capitalize cursor-pointer ${
                    categoryFilter === cat
                      ? "bg-brand-navy text-white"
                      : "bg-surface-section text-ink-slate hover:bg-black/10"
                  }`}
                >
                  {cat === "all" ? `All (${services.length})` : CATEGORY_META[cat].label}
                </button>
              )
            )}
          </div>
        </div>

        {loadingServices ? (
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-12 animate-pulse rounded-[12px] bg-surface-section"
              />
            ))}
          </div>
        ) : filteredServices.length === 0 ? (
          <p className="mt-3 text-[12.5px] text-ink-muted">
            No services in this category within 3.5 km. Try selecting All.
          </p>
        ) : (
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
            {filteredServices.slice(0, 8).map((svc) => {
              const meta = CATEGORY_META[svc.category];
              const Icon = meta.icon;
              return (
                <div
                  key={svc.id}
                  className="flex items-center justify-between gap-3 rounded-[12px] border border-black/[0.06] bg-surface-section/40 px-3 py-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${meta.badge}`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-brand-navy">
                        {svc.name}
                      </p>
                      <p className="text-[11px] text-ink-muted">
                        {meta.label} · ~{svc.driveMinutes} min drive
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-white px-2.5 py-1 text-[11.5px] font-bold text-brand-navy ring-1 ring-black/[0.06] tabular-nums">
                    {formatDistance(svc.distanceMeters)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Disclaimer & External Map Links */}
      <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[12px] text-ink-muted">
          Indicative satellite overlay &amp; measurements. Official boundaries are verified on site survey.
        </p>

        <div className="flex flex-wrap items-center gap-4 text-[13px] font-medium text-brand-navy">
          <a
            href={mapsSearchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 transition-opacity hover:opacity-75"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Open in Google Maps</span>
          </a>
          <a
            href={mapsDirectionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 transition-opacity hover:opacity-75"
          >
            <Navigation className="h-3.5 w-3.5" />
            <span>Get directions</span>
          </a>
        </div>
      </div>
    </section>
  );
}
