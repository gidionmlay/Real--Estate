"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { Layers, Satellite } from "lucide-react";
import type { Plot } from "@/types/plot";
import { formatArea, formatPriceCompact } from "@/lib/format";

function createPricePillIcon(label: string): L.DivIcon {
  return L.divIcon({
    className: "kelly-catalog-price-pill",
    html: `<div style="display:inline-flex;align-items:center;justify-content:center;padding:4px 9px;border-radius:9999px;background:#0F1E2E;color:#FFFFFF;font-size:11px;font-weight:700;white-space:nowrap;border:2px solid #FBBF24;box-shadow:0 4px 12px rgba(15,30,46,0.38);font-family:system-ui,sans-serif;">${label}</div>`,
    iconSize: [84, 28],
    iconAnchor: [42, 14],
    popupAnchor: [0, -14],
  });
}

function FitPlotsBounds({ plots }: { plots: Plot[] }) {
  const map = useMap();

  useEffect(() => {
    if (plots.length === 0) return;
    if (plots.length === 1) {
      map.setView([plots[0].lat, plots[0].lng], 13);
      return;
    }
    const bounds = L.latLngBounds(plots.map((p) => [p.lat, p.lng]));
    map.fitBounds(bounds, { padding: [36, 36], maxZoom: 14 });
  }, [map, plots]);

  return null;
}

export default function PlotsCatalogMapInner({ plots }: { plots: Plot[] }) {
  const [layerMode, setLayerMode] = useState<"satellite" | "street">("satellite");

  return (
    <div className="relative h-[430px] sm:h-[520px] w-full overflow-hidden rounded-[22px] border border-black/[0.08] bg-brand-navy/10">
      {/* Layer switcher overlay */}
      <div className="absolute top-3 right-3 z-[400] inline-flex rounded-full bg-brand-navy/90 p-1 text-white shadow-md backdrop-blur-md">
        <button
          type="button"
          onClick={() => setLayerMode("satellite")}
          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11.5px] font-semibold cursor-pointer ${
            layerMode === "satellite"
              ? "bg-amber-400 text-brand-navy"
              : "text-white/85 hover:text-white"
          }`}
        >
          <Satellite className="h-3.5 w-3.5" aria-hidden="true" />
          Satellite
        </button>
        <button
          type="button"
          onClick={() => setLayerMode("street")}
          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11.5px] font-semibold cursor-pointer ${
            layerMode === "street"
              ? "bg-amber-400 text-brand-navy"
              : "text-white/85 hover:text-white"
          }`}
        >
          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
          Street
        </button>
      </div>

      <MapContainer
        center={[-6.369, 34.8888]}
        zoom={6}
        scrollWheelZoom={false}
        className="z-0 h-full w-full"
      >
        {layerMode === "satellite" ? (
          <>
            <TileLayer
              attribution="Tiles &copy; Esri"
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              maxZoom={19}
            />
            <TileLayer
              attribution=""
              url="https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
              maxZoom={19}
            />
          </>
        ) : (
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
          />
        )}

        <FitPlotsBounds plots={plots} />

        {plots.map((plot) => {
          const compact = formatPriceCompact(plot.price, plot.listing);
          return (
            <Marker
              key={plot.id}
              position={[plot.lat, plot.lng]}
              icon={createPricePillIcon(compact)}
            >
              <Popup>
                <div className="w-52 space-y-1.5 text-[12.5px]">
                  <p className="font-bold text-brand-navy leading-snug">
                    {plot.title}
                  </p>
                  <p className="text-slate-600">
                    {plot.area}, {plot.region} ·{" "}
                    {formatArea(plot.sizeSqm, plot.type)}
                  </p>
                  {plot.distanceToTownKm !== undefined && (
                    <p className="text-[11.5px] text-emerald-700 font-medium">
                      {plot.distanceToTownKm} km from town &amp; services
                    </p>
                  )}
                  <Link
                    href={`/plots/${plot.id}`}
                    className="mt-1 inline-block rounded-lg bg-brand-navy px-3 py-1.5 text-[11.5px] font-semibold !text-white hover:opacity-90"
                  >
                    Open 2D/3D &amp; Details →
                  </Link>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
