"use client";

import { useEffect } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import { Circle, MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";

type PlotMapInnerProps = {
  lat: number;
  lng: number;
  area: string;
  region: string;
};

/**
 * Fix Leaflet's default marker icon paths in Next.js: Leaflet resolves icon URLs
 * from its CSS location, which breaks once bundled. Point it at the bundled assets.
 * Runs once at module load (this module is only ever imported client-side).
 */
delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })
  ._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x.src,
  iconUrl: markerIcon.src,
  shadowUrl: markerShadow.src,
});

/**
 * Keeps scroll-wheel zoom disabled until the user actively focuses/clicks the map,
 * then disables it again on blur to prevent accidental scroll trapping.
 */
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

export default function PlotMapInner({
  lat,
  lng,
  area,
  region,
}: PlotMapInnerProps) {
  return (
    <MapContainer
      center={[lat, lng]}
      zoom={14}
      scrollWheelZoom={false}
      className="z-0 h-[320px] w-full rounded-[20px]"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FocusAwareScrollZoom />
      <Circle
        center={[lat, lng]}
        radius={250}
        pathOptions={{
          color: "#0F1E2E",
          weight: 2,
          opacity: 0.75,
          fillColor: "#0F1E2E",
          fillOpacity: 0.14,
        }}
      />
      <Marker position={[lat, lng]}>
        <Popup>
          <span className="font-medium text-brand-navy">
            Approximate area: {area}, {region}
          </span>
        </Popup>
      </Marker>
    </MapContainer>
  );
}

