"use client";

import { useEffect, useMemo } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  MapContainer,
  Marker,
  Polygon,
  Polyline,
  Popup,
  TileLayer,
  Tooltip,
  useMap,
  useMapEvents,
} from "react-leaflet";
import type { NearbyServiceCategory, NearbyServiceItem } from "@/app/api/nearby/route";

export type MapSubplotItem = {
  id: string;
  plotCode: string;
  sizeSqm: number;
  widthM?: number | null;
  lengthM?: number | null;
  status: "available" | "reserved" | "sold";
  priceLabel?: string;
};

export type PlotMapInnerProps = {
  lat: number;
  lng: number;
  area: string;
  region: string;
  sizeSqm?: number;
  layerMode: "satellite" | "street";
  measureMode: boolean;
  measurePoints: [number, number][];
  onAddMeasurePoint?: (point: [number, number]) => void;
  services: NearbyServiceItem[];
  subplots?: MapSubplotItem[];
  selectedSubplotId?: string | null;
  onSelectSubplot?: (id: string) => void;
};

const CATEGORY_COLORS: Record<NearbyServiceCategory, string> = {
  school: "#2563eb",
  hospital: "#dc2626",
  market: "#d97706",
  road: "#0f766e",
  amenity: "#7c3aed",
};

const CATEGORY_SHORT: Record<NearbyServiceCategory, string> = {
  school: "S",
  hospital: "H",
  market: "M",
  road: "R",
  amenity: "A",
};

/**
 * Custom HTML DivIcon pins — completely avoids Leaflet's broken default PNG icon resolution in Turbopack.
 */
function createPrimaryPinIcon(): L.DivIcon {
  return L.divIcon({
    className: "kelly-primary-map-pin",
    html: `<div style="position:relative;display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:9999px;background:#0F1E2E;border:3px solid #FBBF24;box-shadow:0 4px 12px rgba(15,30,46,0.45);">
      <div style="width:8px;height:8px;border-radius:9999px;background:#FBBF24;"></div>
    </div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -16],
  });
}

function createServicePinIcon(category: NearbyServiceCategory): L.DivIcon {
  const bg = CATEGORY_COLORS[category] ?? "#0F1E2E";
  const letter = CATEGORY_SHORT[category] ?? "•";
  return L.divIcon({
    className: "kelly-service-map-pin",
    html: `<div style="display:flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:9999px;background:${bg};color:#ffffff;font-size:11px;font-weight:700;border:2px solid #ffffff;box-shadow:0 2px 8px rgba(0,0,0,0.35);font-family:system-ui,sans-serif;">${letter}</div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -14],
  });
}

function createMeasureDotIcon(index: number): L.DivIcon {
  return L.divIcon({
    className: "kelly-measure-dot",
    html: `<div style="display:flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:9999px;background:#F59E0B;color:#0F1E2E;font-size:10px;font-weight:800;border:2px solid #0F1E2E;box-shadow:0 2px 6px rgba(0,0,0,0.3);">${index + 1}</div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
}

/**
 * Converts meter offsets (dx east, dy north) into [lat, lng] coordinates around an origin.
 */
function offsetLatLng(
  originLat: number,
  originLng: number,
  eastMeters: number,
  northMeters: number
): [number, number] {
  const metersPerDegLat = 111_320;
  const metersPerDegLng =
    111_320 * Math.cos((originLat * Math.PI) / 180);
  return [
    originLat + northMeters / metersPerDegLat,
    originLng + eastMeters / metersPerDegLng,
  ];
}

function buildRectPolygon(
  centerLat: number,
  centerLng: number,
  widthM: number,
  depthM: number
): [number, number][] {
  const hw = widthM / 2;
  const hd = depthM / 2;
  return [
    offsetLatLng(centerLat, centerLng, -hw, hd),
    offsetLatLng(centerLat, centerLng, hw, hd),
    offsetLatLng(centerLat, centerLng, hw, -hd),
    offsetLatLng(centerLat, centerLng, -hw, -hd),
  ];
}

function FocusAwareScrollZoom() {
  const map = useMap();

  useEffect(() => {
    map.scrollWheelZoom.disable();
    const container = map.getContainer();

    const enableZoom = () => map.scrollWheelZoom.enable();
    const disableZoom = () => map.scrollWheelZoom.disable();

    container.addEventListener("focus", enableZoom);
    container.addEventListener("click", enableZoom);
    container.addEventListener("blur", disableZoom);
    container.addEventListener("mouseleave", disableZoom);

    return () => {
      container.removeEventListener("focus", enableZoom);
      container.removeEventListener("click", enableZoom);
      container.removeEventListener("blur", disableZoom);
      container.removeEventListener("mouseleave", disableZoom);
    };
  }, [map]);

  return null;
}

function MeasureClickHandler({
  measureMode,
  onAddMeasurePoint,
}: {
  measureMode: boolean;
  onAddMeasurePoint?: (pt: [number, number]) => void;
}) {
  useMapEvents({
    click(e) {
      if (measureMode && onAddMeasurePoint) {
        onAddMeasurePoint([e.latlng.lat, e.latlng.lng]);
      }
    },
  });
  return null;
}

function formatDistanceLabel(meters: number): string {
  return meters >= 1000
    ? `${(meters / 1000).toFixed(2)} km`
    : `${Math.round(meters)} m`;
}

export default function PlotMapInner({
  lat,
  lng,
  area,
  region,
  sizeSqm = 800,
  layerMode,
  measureMode,
  measurePoints,
  onAddMeasurePoint,
  services,
  subplots,
  selectedSubplotId,
  onSelectSubplot,
}: PlotMapInnerProps) {
  const primaryIcon = useMemo(() => createPrimaryPinIcon(), []);

  // Build true-to-scale parcel boundary (or subdivided project grid if subplots exist)
  const singleParcelPolygon = useMemo(() => {
    const aspect = sizeSqm >= 750 ? 1.5 : 1.0;
    const widthM = Math.sqrt(sizeSqm / aspect);
    const depthM = sizeSqm / widthM;
    return buildRectPolygon(lat, lng, widthM, depthM);
  }, [lat, lng, sizeSqm]);

  const subplotGeometries = useMemo(() => {
    if (!subplots || subplots.length === 0) return [];
    const cols = Math.min(3, Math.max(2, Math.ceil(Math.sqrt(subplots.length))));
    const roadGapM = 6;
    const cellW = 24;
    const cellD = 34;

    return subplots.map((sp, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const w = sp.widthM && sp.widthM > 5 ? sp.widthM : 20;
      const d =
        sp.lengthM && sp.lengthM > 5
          ? sp.lengthM
          : Math.max(15, Math.round(sp.sizeSqm / w));

      const offsetEast = (col - (cols - 1) / 2) * (cellW + 2);
      const offsetNorth =
        -(row - Math.floor((subplots.length - 1) / cols) / 2) * (cellD + roadGapM);

      const [cLat, cLng] = offsetLatLng(lat, lng, offsetEast, offsetNorth);
      return {
        subplot: sp,
        polygon: buildRectPolygon(cLat, cLng, w, d),
      };
    });
  }, [subplots, lat, lng]);

  return (
    <MapContainer
      center={[lat, lng]}
      zoom={subplots && subplots.length > 0 ? 17 : 16}
      scrollWheelZoom={false}
      className={`z-0 h-full w-full rounded-[20px] ${
        measureMode ? "cursor-crosshair" : ""
      }`}
    >
      {layerMode === "satellite" ? (
        <>
          <TileLayer
            attribution="Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics"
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
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />
      )}

      <FocusAwareScrollZoom />
      <MeasureClickHandler
        measureMode={measureMode}
        onAddMeasurePoint={onAddMeasurePoint}
      />

      {/* Parcel polygons */}
      {subplotGeometries.length > 0 ? (
        subplotGeometries.map(({ subplot, polygon }) => {
          const isSelected = subplot.id === selectedSubplotId;
          const color = isSelected
            ? "#FBBF24"
            : subplot.status === "available"
            ? "#10B981"
            : subplot.status === "reserved"
            ? "#F59E0B"
            : "#64748B";

          return (
            <Polygon
              key={subplot.id}
              positions={polygon}
              pathOptions={{
                color,
                weight: isSelected ? 3 : 2,
                fillColor: color,
                fillOpacity: isSelected ? 0.42 : 0.24,
              }}
              eventHandlers={{
                click: () => {
                  if (!measureMode && subplot.status === "available" && onSelectSubplot) {
                    onSelectSubplot(subplot.id);
                  }
                },
              }}
            >
              <Tooltip sticky direction="top">
                <div className="text-[12px] font-medium">
                  <strong>{subplot.plotCode}</strong> · {subplot.sizeSqm} sqm (
                  {subplot.status})
                  {subplot.priceLabel ? ` · ${subplot.priceLabel}` : ""}
                </div>
              </Tooltip>
            </Polygon>
          );
        })
      ) : (
        <>
          <Polygon
            positions={singleParcelPolygon}
            pathOptions={{
              color: "#FBBF24",
              weight: 3,
              fillColor: "#FBBF24",
              fillOpacity: 0.24,
            }}
          >
            <Tooltip sticky direction="top">
              <span className="text-[12px] font-semibold">
                Indicative {sizeSqm.toLocaleString()} sqm parcel boundary
              </span>
            </Tooltip>
          </Polygon>

          <Marker position={[lat, lng]} icon={primaryIcon}>
            <Popup>
              <div className="text-[12.5px]">
                <p className="font-semibold text-brand-navy">
                  {area}, {region}
                </p>
                <p className="text-slate-600">
                  Approx. {sizeSqm.toLocaleString()} sqm · {lat.toFixed(4)},{" "}
                  {lng.toFixed(4)}
                </p>
              </div>
            </Popup>
          </Marker>
        </>
      )}

      {/* Nearby Services markers */}
      {services.map((svc) => (
        <Marker
          key={svc.id}
          position={[svc.lat, svc.lng]}
          icon={createServicePinIcon(svc.category)}
        >
          <Popup>
            <div className="text-[12.5px]">
              <p className="font-semibold text-brand-navy">{svc.name}</p>
              <p className="text-slate-600 capitalize">
                {svc.category} · {formatDistanceLabel(svc.distanceMeters)} away (~
                {svc.driveMinutes} min drive)
              </p>
            </div>
          </Popup>
        </Marker>
      ))}

      {/* Interactive Measurement Polyline */}
      {measurePoints.length > 0 && (
        <>
          <Polyline
            positions={measurePoints}
            pathOptions={{
              color: "#FBBF24",
              weight: 3,
              dashArray: "7 7",
            }}
          />
          {measurePoints.map((pt, idx) => (
            <Marker
              key={`${pt[0]}-${pt[1]}-${idx}`}
              position={pt}
              icon={createMeasureDotIcon(idx)}
            />
          ))}
        </>
      )}
    </MapContainer>
  );
}
