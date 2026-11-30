"use client";

import { Component, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { ExternalLink, MapPin, Navigation } from "lucide-react";

type PlotMapProps = {
  lat: number;
  lng: number;
  area: string;
  region: string;
};

function MapLoadingSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading location map"
      className="flex h-[320px] w-full flex-col items-center justify-center gap-2 rounded-[20px] border border-black/[0.06] bg-[#E5E7EB]/80 text-ink-muted animate-pulse"
    >
      <MapPin className="h-6 w-6 text-ink-muted/70" aria-hidden="true" />
      <span className="text-[13px] font-medium">Loading map…</span>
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

type ErrorBoundaryState = {
  hasError: boolean;
};

class MapErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export function PlotMap({ lat, lng, area, region }: PlotMapProps) {
  const mapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  const mapsDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

  const fallback = (
    <div className="flex h-[320px] w-full flex-col items-center justify-center gap-2 rounded-[20px] border border-black/[0.08] bg-surface-white px-6 text-center">
      <MapPin className="h-6 w-6 text-brand-navy/70" aria-hidden="true" />
      <p className="text-[15px] font-semibold text-brand-navy">
        Approximate location: {area}, {region}
      </p>
      <p className="text-[13px] text-ink-muted tabular-nums">
        Coordinates: {lat.toFixed(4)}, {lng.toFixed(4)}
      </p>
      <a
        href={mapsSearchUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-brand-navy underline underline-offset-4 hover:opacity-75"
      >
        <span>Open in Google Maps</span>
        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
    </div>
  );

  return (
    <section aria-labelledby="location-heading" className="py-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="location-heading"
          className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted"
        >
          Location
        </h2>
        <span className="text-[13px] font-medium text-ink-slate">
          {area}, {region}
        </span>
      </div>

      {/* Reserved 320px container prevents layout shift while Leaflet hydrates */}
      <div className="mt-4 h-[320px] w-full overflow-hidden rounded-[20px] border border-black/[0.06] bg-[#E5E7EB]">
        <MapErrorBoundary fallback={fallback}>
          <DynamicPlotMapInner lat={lat} lng={lng} area={area} region={region} />
        </MapErrorBoundary>
      </div>

      {/* Mandatory legal/survey disclaimer + external map links */}
      <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[12.5px] text-ink-muted">
          Indicative location only. Boundaries and areas are not an official
          survey.
        </p>

        <div className="flex flex-wrap items-center gap-4 text-[13px] font-medium text-brand-navy">
          <a
            href={mapsSearchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy rounded-xs"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Open in Google Maps</span>
          </a>
          <a
            href={mapsDirectionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy rounded-xs"
          >
            <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Get directions</span>
          </a>
        </div>
      </div>
    </section>
  );
}

