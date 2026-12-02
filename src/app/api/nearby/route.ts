import { NextResponse } from "next/server";

export type NearbyServiceCategory =
  | "school"
  | "hospital"
  | "market"
  | "road"
  | "amenity";

export type NearbyServiceItem = {
  id: string;
  name: string;
  category: NearbyServiceCategory;
  lat: number;
  lng: number;
  distanceMeters: number;
  walkMinutes: number;
  driveMinutes: number;
  source: "osm" | "estimated";
};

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
  return Math.round(2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function classifyOsmTag(tags: Record<string, string>): NearbyServiceCategory | null {
  const amenity = tags.amenity ?? "";
  const shop = tags.shop ?? "";
  const highway = tags.highway ?? "";

  if (["school", "college", "university", "kindergarten"].includes(amenity)) {
    return "school";
  }
  if (["hospital", "clinic", "doctors", "pharmacy"].includes(amenity)) {
    return "hospital";
  }
  if (
    ["marketplace"].includes(amenity) ||
    ["supermarket", "convenience", "mall"].includes(shop)
  ) {
    return "market";
  }
  if (
    ["fuel", "bus_station"].includes(amenity) ||
    highway === "bus_stop"
  ) {
    return "road";
  }
  if (["bank", "atm", "restaurant", "police", "place_of_worship"].includes(amenity)) {
    return "amenity";
  }
  return null;
}

function buildFallbackServices(
  lat: number,
  lng: number,
  area: string
): NearbyServiceItem[] {
  const presets: Array<{
    id: string;
    name: string;
    category: NearbyServiceCategory;
    dLat: number;
    dLng: number;
  }> = [
    {
      id: "fb-road",
      name: `${area || "Main"} Tarmac Junction & Transit Stop`,
      category: "road",
      dLat: 0.0042,
      dLng: -0.0031,
    },
    {
      id: "fb-school",
      name: `${area || "Neighborhood"} Primary & Secondary School`,
      category: "school",
      dLat: -0.0055,
      dLng: 0.0048,
    },
    {
      id: "fb-market",
      name: `${area || "Local"} Supermarket & Fresh Market`,
      category: "market",
      dLat: 0.0068,
      dLng: 0.0052,
    },
    {
      id: "fb-hospital",
      name: `${area || "District"} Health Centre & Pharmacy`,
      category: "hospital",
      dLat: -0.0092,
      dLng: -0.0064,
    },
    {
      id: "fb-bank",
      name: "Banking Services & Mobile Money Hub",
      category: "amenity",
      dLat: 0.0079,
      dLng: -0.0044,
    },
  ];

  return presets
    .map((p) => {
      const pLat = lat + p.dLat;
      const pLng = lng + p.dLng;
      const dist = haversineMeters(lat, lng, pLat, pLng);
      return {
        id: p.id,
        name: p.name,
        category: p.category,
        lat: pLat,
        lng: pLng,
        distanceMeters: dist,
        walkMinutes: Math.max(1, Math.round(dist / 80)),
        driveMinutes: Math.max(1, Math.round(dist / 500)),
        source: "estimated" as const,
      };
    })
    .sort((a, b) => a.distanceMeters - b.distanceMeters);
}

// Lightweight in-memory cache keyed by rounded lat/lng
const cache = new Map<string, { expiresAt: number; items: NearbyServiceItem[] }>();

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get("lat"));
  const lng = Number(searchParams.get("lng"));
  const area = (searchParams.get("area") ?? "").trim();

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return NextResponse.json(
      { ok: false, error: "Valid lat and lng query parameters are required." },
      { status: 400 }
    );
  }

  const key = `${lat.toFixed(3)},${lng.toFixed(3)}`;
  const cached = cache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json({ ok: true, services: cached.items });
  }

  const query = `
    [out:json][timeout:6];
    (
      node(around:3500,${lat},${lng})["amenity"~"school|college|university|hospital|clinic|pharmacy|marketplace|fuel|bus_station|bank"];
      node(around:3500,${lat},${lng})["shop"~"supermarket|mall|convenience"];
      way(around:3500,${lat},${lng})["amenity"~"school|hospital|clinic|marketplace"];
    );
    out center 35;
  `;

  let services: NearbyServiceItem[] = [];

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `data=${encodeURIComponent(query)}`,
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (res.ok) {
      const json = (await res.json()) as {
        elements?: Array<{
          id: number;
          lat?: number;
          lon?: number;
          center?: { lat: number; lon: number };
          tags?: Record<string, string>;
        }>;
      };

      const seenNames = new Set<string>();
      for (const el of json.elements ?? []) {
        const tags = el.tags ?? {};
        const name = tags.name?.trim();
        if (!name || seenNames.has(name.toLowerCase())) continue;

        const category = classifyOsmTag(tags);
        if (!category) continue;

        const pLat = el.lat ?? el.center?.lat;
        const pLng = el.lon ?? el.center?.lon;
        if (typeof pLat !== "number" || typeof pLng !== "number") continue;

        seenNames.add(name.toLowerCase());
        const dist = haversineMeters(lat, lng, pLat, pLng);
        services.push({
          id: `osm-${el.id}`,
          name,
          category,
          lat: pLat,
          lng: pLng,
          distanceMeters: dist,
          walkMinutes: Math.max(1, Math.round(dist / 80)),
          driveMinutes: Math.max(1, Math.round(dist / 500)),
          source: "osm",
        });
      }

      services.sort((a, b) => a.distanceMeters - b.distanceMeters);
      services = services.slice(0, 14);
    }
  } catch {
    // Overpass timeout or offline — seamlessly fall back below
  }

  if (services.length < 3) {
    services = buildFallbackServices(lat, lng, area);
  }

  cache.set(key, {
    expiresAt: Date.now() + 1000 * 60 * 30, // 30 minutes
    items: services,
  });

  return NextResponse.json({ ok: true, services });
}
