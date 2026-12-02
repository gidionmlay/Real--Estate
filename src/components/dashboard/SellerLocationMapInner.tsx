"use client";

import { useEffect, useMemo } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  MapContainer,
  Marker,
  Polygon,
  TileLayer,
  Tooltip,
  useMap,
  useMapEvents,
} from "react-leaflet";

type SubplotPreview = {
  plotCode: string;
  sizeSqm: number;
  widthM: number | null;
  lengthM: number | null;
};

type Props = {
  lat: number;
  lng: number;
  plots: SubplotPreview[];
  onPickLocation: (lat: number, lng: number) => void;
};

function createSellerPin(): L.DivIcon {
  return L.divIcon({
    className: "kelly-seller-pin",
    html: `<div style="display:flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:9999px;background:#0F1E2E;border:3px solid #FBBF24;box-shadow:0 4px 12px rgba(0,0,0,0.4);">
      <div style="width:8px;height:8px;border-radius:9999px;background:#FBBF24;"></div>
    </div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

function offsetLatLng(
  originLat: number,
  originLng: number,
  eastM: number,
  northM: number
): [number, number] {
  const mLat = 111_320;
  const mLng = 111_320 * Math.cos((originLat * Math.PI) / 180);
  return [originLat + northM / mLat, originLng + eastM / mLng];
}

function RecenterMap({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], map.getZoom(), { animate: true });
  }, [map, lat, lng]);
  return null;
}

function ClickPicker({
  onPick,
}: {
  onPick: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(e) {
      onPick(
        Number(e.latlng.lat.toFixed(6)),
        Number(e.latlng.lng.toFixed(6))
      );
    },
  });
  return null;
}

export default function SellerLocationMapInner({
  lat,
  lng,
  plots,
  onPickLocation,
}: Props) {
  const pinIcon = useMemo(() => createSellerPin(), []);

  const polygons = useMemo(() => {
    const cols = Math.min(3, Math.max(2, Math.ceil(Math.sqrt(plots.length || 1))));
    return plots.map((p, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const w = p.widthM && p.widthM >= 8 ? p.widthM : 20;
      const d = p.lengthM && p.lengthM >= 8 ? p.lengthM : Math.round(p.sizeSqm / w);
      const east = (col - (cols - 1) / 2) * 24;
      const north = -(row - Math.floor(plots.length / cols) / 2) * 38;
      const [cLat, cLng] = offsetLatLng(lat, lng, east, north);
      const hw = w / 2;
      const hd = d / 2;
      return {
        code: p.plotCode,
        sizeSqm: p.sizeSqm,
        coords: [
          offsetLatLng(cLat, cLng, -hw, hd),
          offsetLatLng(cLat, cLng, hw, hd),
          offsetLatLng(cLat, cLng, hw, -hd),
          offsetLatLng(cLat, cLng, -hw, -hd),
        ] as [number, number][],
      };
    });
  }, [lat, lng, plots]);

  return (
    <MapContainer
      center={[lat, lng]}
      zoom={17}
      scrollWheelZoom={false}
      className="z-0 h-full w-full cursor-crosshair"
    >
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
      <RecenterMap lat={lat} lng={lng} />
      <ClickPicker onPick={onPickLocation} />

      <Marker position={[lat, lng]} icon={pinIcon} />

      {polygons.map((poly, idx) => (
        <Polygon
          key={`${poly.code}-${idx}`}
          positions={poly.coords}
          pathOptions={{
            color: poly.sizeSqm >= 800 ? "#FBBF24" : "#10B981",
            weight: 2,
            fillColor: poly.sizeSqm >= 800 ? "#FBBF24" : "#10B981",
            fillOpacity: 0.28,
          }}
        >
          <Tooltip sticky direction="top">
            <span className="text-[11.5px] font-semibold">
              {poly.code} · {poly.sizeSqm} m²
            </span>
          </Tooltip>
        </Polygon>
      ))}
    </MapContainer>
  );
}
