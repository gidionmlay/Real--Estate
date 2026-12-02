"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import exifr from "exifr";
import {
  ArrowLeft,
  Box,
  Calculator,
  Camera,
  CheckCircle2,
  Compass,
  Crosshair,
  Layers,
  Loader2,
  MapPin,
  Plus,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { PlotArchitectureStudio } from "@/components/visualizer/PlotArchitectureStudio";
import type { ImageAnalysisResult } from "@/app/api/ai/analyze-image/route";

const DynamicSellerMap = dynamic(
  () => import("@/components/dashboard/SellerLocationMapInner"),
  {
    ssr: false,
    loading: () => (
      <div className="h-64 w-full animate-pulse rounded-[16px] bg-brand-navy/10" />
    ),
  }
);
import {
  DEFAULT_BUDGET_TIERS,
  type ArchitecturalBudgetTier,
  type ProjectCurrency,
  type ProjectImageItem,
} from "@/types/project";
import { calculateProjectQuote, formatMoney } from "@/lib/quoteMath";

type PlotDraft = {
  plotCode: string;
  sizeSqm: number;
  widthM: number | null;
  lengthM: number | null;
  price: number;
  recommendedUse: string;
};

const FEATURE_OPTIONS = [
  { id: "water", label: "Water Supply" },
  { id: "electricity", label: "Electricity / Power" },
  { id: "fenced", label: "Perimeter Fence" },
  { id: "tarmac", label: "Near Tarmac" },
  { id: "near-beach", label: "Near Beach" },
];

export function NewProjectStudio({ companyName }: { companyName: string }) {
  const router = useRouter();

  // 1. Project Details
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [region, setRegion] = useState("Arusha");
  const [area, setArea] = useState("");
  const [distanceToMainRoadKm, setDistanceToMainRoadKm] = useState("2");
  const [roadAccess, setRoadAccess] = useState<"tarmac" | "murram" | "footpath">("murram");
  const [titleDeed, setTitleDeed] = useState<"title-deed" | "customary" | "village">("title-deed");
  const [listing, setListing] = useState<"sale" | "rent">("sale");
  const [features, setFeatures] = useState<string[]>(["water", "electricity"]);

  // 2. Geospatial Coordinates + Smart EXIF Photos
  const [lat, setLat] = useState("-3.3742");
  const [lng, setLng] = useState("36.6128");
  const [gpsNotice, setGpsNotice] = useState<string | null>(null);
  const [images, setImages] = useState<ProjectImageItem[]>([]);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<ImageAnalysisResult | null>(null);
  const [previewSqm, setPreviewSqm] = useState<number>(400);

  // 3. Area Pricing & Budget Tiers
  const [currency, setCurrency] = useState<ProjectCurrency>("TZS");
  const [pricePerSqm, setPricePerSqm] = useState("35000");
  const [surveyFee, setSurveyFee] = useState("1500000");
  const [depositPercent, setDepositPercent] = useState("30");
  const [installmentMonths, setInstallmentMonths] = useState("12");
  const [budgetTiers, setBudgetTiers] = useState<ArchitecturalBudgetTier[]>(
    DEFAULT_BUDGET_TIERS
  );

  // 4. Plot Area Generator (400 / 800 sqm)
  const [count400, setCount400] = useState("4");
  const [count800, setCount800] = useState("2");
  const [plots, setPlots] = useState<PlotDraft[]>([
    {
      plotCode: "PRJ-01",
      sizeSqm: 400,
      widthM: 20,
      lengthM: 20,
      price: 14_000_000,
      recommendedUse: "Modern 3-Bed Bungalow or 4-Unit Rental Apartments",
    },
    {
      plotCode: "PRJ-02",
      sizeSqm: 400,
      widthM: 20,
      lengthM: 20,
      price: 14_000_000,
      recommendedUse: "Contemporary 2-Story Villa (G+1)",
    },
    {
      plotCode: "PRJ-03",
      sizeSqm: 800,
      widthM: 20,
      lengthM: 40,
      price: 28_000_000,
      recommendedUse: "8-Unit Apartment Block (G+2) or Luxury Villa",
    },
  ]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const numericPricePerSqm = Math.max(1, Math.round(Number(pricePerSqm) || 35000));

  function toggleFeature(id: string) {
    setFeatures((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    );
  }

  function handleUseCurrentGps() {
    if (!navigator.geolocation) {
      setGpsNotice("Browser geolocation is not available on this device.");
      return;
    }
    setGpsNotice("Detecting your current GPS location…");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(6));
        setLng(pos.coords.longitude.toFixed(6));
        setGpsNotice(
          `Captured live GPS (${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}).`
        );
      },
      () => {
        setGpsNotice("Could not access GPS permission. You can type coordinates directly.");
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  async function handleFileSelect(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    setUploadingPhoto(true);
    setError(null);

    try {
      for (const file of files) {
        // 1. Read EXIF GPS right in the browser before upload
        let exifLat: number | null = null;
        let exifLng: number | null = null;
        let gpsSource: ProjectImageItem["gpsSource"] = "none";

        try {
          const gps = await exifr.gps(file);
          if (
            gps &&
            typeof gps.latitude === "number" &&
            typeof gps.longitude === "number"
          ) {
            exifLat = Number(gps.latitude.toFixed(6));
            exifLng = Number(gps.longitude.toFixed(6));
            gpsSource = "exif";
            setLat(String(exifLat));
            setLng(String(exifLng));
            setGpsNotice(
              `Auto-captured GPS from photo EXIF: ${exifLat}, ${exifLng}`
            );
          }
        } catch {
          // Photo may have EXIF stripped (e.g., WhatsApp forward) — continue cleanly
        }

        // 2. Upload image file to local server storage
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const data = (await res.json()) as { ok?: boolean; url?: string; error?: string };
        if (!res.ok || !data.ok || !data.url) {
          setError(data.error || "Failed to upload one of the images.");
          continue;
        }

        setImages((prev) => [
          ...prev,
          {
            url: data.url!,
            caption: file.name.replace(/\.[^.]+$/, ""),
            lat: exifLat,
            lng: exifLng,
            widthM: null,
            lengthM: null,
            sqm: null,
            gpsSource,
          },
        ]);

        // 3. Run AI measurement & project suitability analysis on the uploaded image
        try {
          const aiRes = await fetch("/api/ai/analyze-image", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              imageUrl: data.url,
              caption: file.name,
              targetSqm: plots[0]?.sizeSqm ?? 400,
            }),
          });
          const aiData = (await aiRes.json()) as ImageAnalysisResult;
          if (aiRes.ok && aiData.ok) {
            setAiAnalysis(aiData);
            setPreviewSqm(aiData.sqm >= 700 ? 800 : 400);
            setImages((prev) =>
              prev.map((img) =>
                img.url === data.url
                  ? {
                      ...img,
                      widthM: aiData.widthM,
                      lengthM: aiData.lengthM,
                      sqm: aiData.sqm,
                    }
                  : img
              )
            );
          }
        } catch {
          // Non-blocking AI enhancement
        }
      }
    } finally {
      setUploadingPhoto(false);
      e.target.value = "";
    }
  }

  function handleGeneratePlots() {
    const prefix =
      name
        .trim()
        .replace(/[^A-Za-z]/g, "")
        .slice(0, 3)
        .toUpperCase() || "PLT";
    const c400 = Math.max(0, Math.min(30, Math.round(Number(count400) || 0)));
    const c800 = Math.max(0, Math.min(30, Math.round(Number(count800) || 0)));
    const generated: PlotDraft[] = [];
    let idx = 1;

    for (let i = 0; i < c400; i++) {
      generated.push({
        plotCode: `${prefix}-${String(idx++).padStart(2, "0")}`,
        sizeSqm: 400,
        widthM: 20,
        lengthM: 20,
        price: 400 * numericPricePerSqm,
        recommendedUse: "Modern 3-Bed Bungalow or 4-Unit Rental Apartments",
      });
    }
    for (let i = 0; i < c800; i++) {
      generated.push({
        plotCode: `${prefix}-${String(idx++).padStart(2, "0")}`,
        sizeSqm: 800,
        widthM: 20,
        lengthM: 40,
        price: 800 * numericPricePerSqm,
        recommendedUse: "8-Unit Apartment Block (G+2) or Luxury Villa + Pool",
      });
    }

    if (generated.length > 0) {
      setPlots(generated);
    }
  }

  function handleSyncPricesFromRate() {
    setPlots((prev) =>
      prev.map((p) => ({
        ...p,
        price: Math.round(p.sizeSqm * numericPricePerSqm),
      }))
    );
  }

  function handleAddCustomPlot() {
    const prefix =
      name
        .trim()
        .replace(/[^A-Za-z]/g, "")
        .slice(0, 3)
        .toUpperCase() || "PLT";
    setPlots((prev) => [
      ...prev,
      {
        plotCode: `${prefix}-${String(prev.length + 1).padStart(2, "0")}`,
        sizeSqm: 600,
        widthM: 20,
        lengthM: 30,
        price: 600 * numericPricePerSqm,
        recommendedUse: "Contemporary 2-Story Villa or Duplex",
      },
    ]);
  }

  function handleUpdateBudgetTier(
    idx: number,
    patch: Partial<ArchitecturalBudgetTier>
  ) {
    setBudgetTiers((prev) =>
      prev.map((tier, i) => (i === idx ? { ...tier, ...patch } : tier))
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const allowedPlotSizes = Array.from(
        new Set(plots.map((p) => p.sizeSqm))
      ).sort((a, b) => a - b);

      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          tagline,
          description,
          region,
          area,
          distanceToMainRoadKm: Number(distanceToMainRoadKm) || 0,
          roadAccess,
          titleDeed,
          listing,
          lat: Number(lat),
          lng: Number(lng),
          allowedPlotSizes: allowedPlotSizes.length > 0 ? allowedPlotSizes : [400, 800],
          currency,
          pricePerSqm: numericPricePerSqm,
          surveyFee: Math.max(0, Math.round(Number(surveyFee) || 0)),
          depositPercent: Math.round(Number(depositPercent) || 30),
          installmentMonths: Math.round(Number(installmentMonths) || 12),
          budgetTiers,
          features,
          images,
          coverImage: images[0]?.url || "/images/plots/land-1.jpg",
          plots,
          status: "published",
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        project?: { slug: string };
      };

      if (!res.ok || !data.ok) {
        setError(data.error || "Could not create project. Please check your inputs.");
        setSubmitting(false);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while saving project.");
      setSubmitting(false);
    }
  }

  const sampleQuote400 = calculateProjectQuote({
    sizeSqm: 400,
    pricePerSqm: numericPricePerSqm,
    surveyFee: Number(surveyFee) || 0,
    depositPercent: Number(depositPercent) || 30,
    installmentMonths: Number(installmentMonths) || 12,
    paymentPlan: "installment",
    buildTier: budgetTiers[0] ?? null,
    currency,
  });

  const sampleQuote800 = calculateProjectQuote({
    sizeSqm: 800,
    pricePerSqm: numericPricePerSqm,
    surveyFee: Number(surveyFee) || 0,
    depositPercent: Number(depositPercent) || 30,
    installmentMonths: Number(installmentMonths) || 12,
    paymentPlan: "cash",
    buildTier: budgetTiers.find((t) => t.minSqm >= 800) ?? budgetTiers[0] ?? null,
    currency,
  });

  return (
    <div className="min-h-screen bg-surface-section text-ink-primary pb-20">
      <header className="bg-brand-navy text-white border-b border-white/10">
        <div className="mx-auto flex w-full max-w-[var(--spacing-container-max)] items-center justify-between px-6 py-4 md:px-10">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-[10px] bg-white/10 px-3 py-1.5 text-[13px] font-medium text-white hover:bg-white/15"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>
            <span className="hidden sm:inline text-[13px] text-white/70">
              {companyName}
            </span>
          </div>
          <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-amber-300">
            Project &amp; Area Budget Studio
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[var(--spacing-container-max)] px-6 pt-8 md:px-10">
        <div className="mb-7">
          <h1 className="font-serif text-[34px] sm:text-[42px] leading-[1.08] tracking-[-0.02em] text-brand-navy">
            Create Land Project &amp; Area Budget
          </h1>
          <p className="mt-2 max-w-2xl text-[14.5px] text-ink-muted">
            Name your estate project (e.g., <strong>Kiseriani 2Km Project</strong>),
            upload site photos to capture EXIF GPS automatically, configure 400 &amp; 800 sqm parcels,
            and set area pricing so buyers get instant quotes.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-[14px] border border-red-200 bg-red-50 px-4 py-3 text-[13.5px] font-medium text-red-700"
          >
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-start"
        >
          {/* Left 8 columns: Form Sections */}
          <div className="lg:col-span-8 space-y-6">
            {/* Section 1: Identity & Location */}
            <section className="rounded-[22px] bg-surface-white p-6 shadow-xs ring-1 ring-black/[0.06]">
              <div className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.07em] text-brand-navy">
                <MapPin className="h-4 w-4" />
                1. Project Name &amp; Location
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-[12.5px] font-semibold text-brand-navy mb-1.5">
                    Project Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Kiseriani 2Km Project"
                    className="w-full rounded-[12px] border border-black/12 bg-surface-section/50 px-3.5 py-2.5 text-[14.5px] focus:border-brand-navy focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[12.5px] font-semibold text-brand-navy mb-1.5">
                    Short Tagline
                  </label>
                  <input
                    type="text"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    placeholder="e.g. Surveyed 400 & 800 sqm residential plots 2km off main road"
                    className="w-full rounded-[12px] border border-black/12 bg-surface-section/50 px-3.5 py-2.5 text-[14px] focus:border-brand-navy focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[12.5px] font-semibold text-brand-navy mb-1.5">
                    Region / County *
                  </label>
                  <input
                    type="text"
                    required
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    placeholder="e.g. Arusha, Dar es Salaam, Kajiado"
                    className="w-full rounded-[12px] border border-black/12 bg-surface-section/50 px-3.5 py-2.5 text-[14px] focus:border-brand-navy focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[12.5px] font-semibold text-brand-navy mb-1.5">
                    Area / Neighborhood *
                  </label>
                  <input
                    type="text"
                    required
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="e.g. Kiseriani"
                    className="w-full rounded-[12px] border border-black/12 bg-surface-section/50 px-3.5 py-2.5 text-[14px] focus:border-brand-navy focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[12.5px] font-semibold text-brand-navy mb-1.5">
                    Distance from Main Road (km)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={distanceToMainRoadKm}
                    onChange={(e) => setDistanceToMainRoadKm(e.target.value)}
                    className="w-full rounded-[12px] border border-black/12 bg-surface-section/50 px-3.5 py-2.5 text-[14px] focus:border-brand-navy focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[12.5px] font-semibold text-brand-navy mb-1.5">
                      Listing Type
                    </label>
                    <select
                      value={listing}
                      onChange={(e) => setListing(e.target.value as "sale" | "rent")}
                      className="w-full rounded-[12px] border border-black/12 bg-surface-section/50 px-3 py-2.5 text-[13.5px]"
                    >
                      <option value="sale">For Sale</option>
                      <option value="rent">For Rent / Lease</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[12.5px] font-semibold text-brand-navy mb-1.5">
                      Road Access
                    </label>
                    <select
                      value={roadAccess}
                      onChange={(e) =>
                        setRoadAccess(e.target.value as "tarmac" | "murram" | "footpath")
                      }
                      className="w-full rounded-[12px] border border-black/12 bg-surface-section/50 px-3 py-2.5 text-[13.5px]"
                    >
                      <option value="tarmac">Tarmac</option>
                      <option value="murram">Murram</option>
                      <option value="footpath">Footpath</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[12.5px] font-semibold text-brand-navy mb-1.5">
                    Title / Land Tenure
                  </label>
                  <select
                    value={titleDeed}
                    onChange={(e) =>
                      setTitleDeed(
                        e.target.value as "title-deed" | "customary" | "village"
                      )
                    }
                    className="w-full rounded-[12px] border border-black/12 bg-surface-section/50 px-3.5 py-2.5 text-[13.5px]"
                  >
                    <option value="title-deed">Surveyed Title Deed</option>
                    <option value="customary">Customary Certificate</option>
                    <option value="village">Village Land Allocation</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[12.5px] font-semibold text-brand-navy mb-1.5">
                    Utilities &amp; Site Features
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {FEATURE_OPTIONS.map((opt) => {
                      const active = features.includes(opt.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => toggleFeature(opt.id)}
                          className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors cursor-pointer ${
                            active
                              ? "bg-brand-navy text-white"
                              : "bg-surface-section text-ink-slate hover:bg-black/10"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[12.5px] font-semibold text-brand-navy mb-1.5">
                    Project Description *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe terrain, access roads, utilities, nearby schools/hospitals, and why buyers should invest here..."
                    className="w-full rounded-[12px] border border-black/12 bg-surface-section/50 px-3.5 py-2.5 text-[14px] focus:border-brand-navy focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </section>

            {/* Section 2: Smart Image Upload & EXIF GPS Location Capture */}
            <section className="rounded-[22px] bg-surface-white p-6 shadow-xs ring-1 ring-black/[0.06]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.07em] text-brand-navy">
                  <Camera className="h-4 w-4" />
                  2. Site Photos &amp; Smart GPS Location Capture
                </div>
                <button
                  type="button"
                  onClick={handleUseCurrentGps}
                  className="inline-flex items-center gap-1.5 rounded-full bg-brand-navy/8 px-3 py-1 text-[12px] font-semibold text-brand-navy hover:bg-brand-navy/15 cursor-pointer"
                >
                  <Crosshair className="h-3.5 w-3.5" />
                  Use My Current GPS
                </button>
              </div>

              <p className="mt-1.5 text-[13px] text-ink-muted">
                Upload original site photos (EXIF GPS coordinates are extracted automatically) and attach optional measured dimensions.
              </p>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-brand-navy mb-1">
                    Project Latitude *
                  </label>
                  <input
                    type="number"
                    step="0.000001"
                    required
                    value={lat}
                    onChange={(e) => setLat(e.target.value)}
                    className="w-full rounded-[10px] border border-black/12 bg-surface-section/50 px-3 py-2 text-[13.5px] font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-brand-navy mb-1">
                    Project Longitude *
                  </label>
                  <input
                    type="number"
                    step="0.000001"
                    required
                    value={lng}
                    onChange={(e) => setLng(e.target.value)}
                    className="w-full rounded-[10px] border border-black/12 bg-surface-section/50 px-3 py-2 text-[13.5px] font-mono"
                  />
                </div>
              </div>

              {gpsNotice && (
                <div className="mt-3 flex items-center gap-2 rounded-[10px] bg-emerald-50 px-3.5 py-2 text-[12.5px] font-medium text-emerald-800 border border-emerald-200">
                  <Compass className="h-4 w-4 shrink-0" />
                  <span>{gpsNotice}</span>
                </div>
              )}

              {/* Live Satellite Pin & Subdivision Preview Map */}
              <div className="mt-4 overflow-hidden rounded-[16px] border border-black/10">
                <div className="flex items-center justify-between bg-brand-navy px-3.5 py-2 text-[11.5px] text-white">
                  <span>
                    Click anywhere on the satellite map to pin exact location · Green = 400 m², Gold = 800 m²
                  </span>
                </div>
                <div className="h-64 sm:h-72 w-full">
                  <DynamicSellerMap
                    lat={Number(lat) || -3.3742}
                    lng={Number(lng) || 36.6128}
                    plots={plots}
                    onPickLocation={(pickedLat, pickedLng) => {
                      setLat(String(pickedLat));
                      setLng(String(pickedLng));
                      setGpsNotice(
                        `Pinned on satellite map: ${pickedLat}, ${pickedLng}`
                      );
                    }}
                  />
                </div>
              </div>

              {aiAnalysis && (
                <div className="mt-4 rounded-[16px] border border-amber-300/70 bg-amber-50/75 p-4">
                  <div className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.06em] text-brand-navy">
                    <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                    Smart Photo &amp; Area Suitability Analysis ({aiAnalysis.widthM}m ×{" "}
                    {aiAnalysis.lengthM}m = {aiAnalysis.sqm} m²)
                  </div>
                  <p className="mt-1 text-[12.5px] text-amber-950">
                    {aiAnalysis.detectedNote}
                  </p>
                  <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {aiAnalysis.suitableProjects.map((sp) => (
                      <div
                        key={sp.name}
                        className="rounded-[10px] bg-white p-2.5 ring-1 ring-amber-200"
                      >
                        <p className="text-[10.5px] font-semibold uppercase text-amber-800">
                          {sp.category}
                        </p>
                        <p className="text-[12.5px] font-bold text-brand-navy">
                          {sp.name}
                        </p>
                        <p className="mt-0.5 text-[11.5px] text-ink-muted">
                          {sp.reason}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Upload dropzone */}
              <label className="mt-4 flex flex-col items-center justify-center rounded-[16px] border-2 border-dashed border-brand-navy/20 bg-surface-section/40 px-6 py-7 text-center transition-colors hover:border-brand-navy/45 cursor-pointer">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handleFileSelect}
                  className="hidden"
                />
                {uploadingPhoto ? (
                  <Loader2 className="h-7 w-7 animate-spin text-brand-navy" />
                ) : (
                  <Upload className="h-7 w-7 text-brand-navy/70" />
                )}
                <span className="mt-2 text-[14px] font-semibold text-brand-navy">
                  {uploadingPhoto
                    ? "Extracting EXIF GPS & uploading…"
                    : "Click to upload plot photos or survey images"}
                </span>
                <span className="mt-0.5 text-[12px] text-ink-muted">
                  JPG, PNG, WebP (up to 10MB) · Auto-reads GPS metadata if present
                </span>
              </label>

              {images.length > 0 && (
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {images.map((img, idx) => (
                    <div
                      key={img.url}
                      className="flex gap-3 rounded-[14px] border border-black/[0.08] bg-white p-3"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img.url}
                        alt={img.caption || `Plot photo ${idx + 1}`}
                        className="h-20 w-24 shrink-0 rounded-[10px] object-cover"
                      />
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                              img.gpsSource === "exif"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {img.gpsSource === "exif"
                              ? `EXIF GPS: ${img.lat?.toFixed(4)}, ${img.lng?.toFixed(4)}`
                              : "No EXIF GPS"}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setImages((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="text-red-500 hover:text-red-700 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={img.caption ?? ""}
                          onChange={(e) =>
                            setImages((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, caption: e.target.value } : item
                              )
                            )
                          }
                          placeholder="Photo caption"
                          className="w-full rounded-[8px] border border-black/10 px-2 py-1 text-[12px]"
                        />
                        <div className="flex items-center gap-1.5 text-[11.5px]">
                          <input
                            type="number"
                            placeholder="W (m)"
                            value={img.widthM ?? ""}
                            onChange={(e) => {
                              const w = Number(e.target.value) || null;
                              setImages((prev) =>
                                prev.map((item, i) =>
                                  i === idx
                                    ? {
                                        ...item,
                                        widthM: w,
                                        sqm: w && item.lengthM ? w * item.lengthM : item.sqm,
                                      }
                                    : item
                                )
                              );
                            }}
                            className="w-16 rounded-[6px] border border-black/10 px-1.5 py-1"
                          />
                          <span>×</span>
                          <input
                            type="number"
                            placeholder="L (m)"
                            value={img.lengthM ?? ""}
                            onChange={(e) => {
                              const l = Number(e.target.value) || null;
                              setImages((prev) =>
                                prev.map((item, i) =>
                                  i === idx
                                    ? {
                                        ...item,
                                        lengthM: l,
                                        sqm: item.widthM && l ? item.widthM * l : item.sqm,
                                      }
                                    : item
                                )
                              );
                            }}
                            className="w-16 rounded-[6px] border border-black/10 px-1.5 py-1"
                          />
                          {img.sqm ? (
                            <span className="font-semibold text-brand-navy">
                              = {img.sqm} sqm
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Section 3: Area Pricing & Architectural Project Budgets */}
            <section className="rounded-[22px] bg-surface-white p-6 shadow-xs ring-1 ring-black/[0.06]">
              <div className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.07em] text-brand-navy">
                <Calculator className="h-4 w-4" />
                3. Area Pricing &amp; Project Budget Builder
              </div>

              <div className="mt-4 grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-brand-navy mb-1">
                    Currency
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as ProjectCurrency)}
                    className="w-full rounded-[10px] border border-black/12 bg-surface-section/50 px-3 py-2 text-[13.5px]"
                  >
                    <option value="TZS">TZS</option>
                    <option value="KES">KES</option>
                    <option value="USD">USD</option>
                  </select>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[12px] font-semibold text-brand-navy mb-1">
                    Price / sqm
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={pricePerSqm}
                    onChange={(e) => setPricePerSqm(e.target.value)}
                    className="w-full rounded-[10px] border border-black/12 bg-surface-section/50 px-3 py-2 text-[13.5px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-brand-navy mb-1">
                    Survey/Title Fee
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={surveyFee}
                    onChange={(e) => setSurveyFee(e.target.value)}
                    className="w-full rounded-[10px] border border-black/12 bg-surface-section/50 px-3 py-2 text-[13.5px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-brand-navy mb-1">
                    Deposit (%)
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={90}
                    value={depositPercent}
                    onChange={(e) => setDepositPercent(e.target.value)}
                    className="w-full rounded-[10px] border border-black/12 bg-surface-section/50 px-3 py-2 text-[13.5px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-brand-navy mb-1">
                    Months
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={installmentMonths}
                    onChange={(e) => setInstallmentMonths(e.target.value)}
                    className="w-full rounded-[10px] border border-black/12 bg-surface-section/50 px-3 py-2 text-[13.5px]"
                  />
                </div>
              </div>

              {/* Architectural Build Budget Tiers */}
              <div className="mt-5 border-t border-black/[0.06] pt-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-[13px] font-semibold text-brand-navy">
                      Recommended Project Build Budgets (shown to buyers)
                    </h3>
                    <p className="text-[12px] text-ink-muted">
                      Buyers can include these concepts in their instant quote for 400 or 800 sqm.
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {budgetTiers.map((tier, idx) => (
                    <div
                      key={tier.id}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center rounded-[12px] bg-surface-section/60 p-3"
                    >
                      <input
                        type="text"
                        value={tier.name}
                        onChange={(e) =>
                          handleUpdateBudgetTier(idx, { name: e.target.value })
                        }
                        className="sm:col-span-5 rounded-[8px] border border-black/10 bg-white px-2.5 py-1.5 text-[13px] font-medium"
                      />
                      <div className="sm:col-span-2 flex items-center gap-1 text-[12px]">
                        <span className="text-ink-muted">Min</span>
                        <input
                          type="number"
                          value={tier.minSqm}
                          onChange={(e) =>
                            handleUpdateBudgetTier(idx, {
                              minSqm: Number(e.target.value) || 400,
                            })
                          }
                          className="w-full rounded-[8px] border border-black/10 bg-white px-2 py-1.5 text-[12.5px]"
                        />
                        <span className="text-ink-muted">m²</span>
                      </div>
                      <div className="sm:col-span-4 flex items-center gap-1 text-[12px]">
                        <span className="text-ink-muted">{currency}</span>
                        <input
                          type="number"
                          value={tier.estimatedBuildCost}
                          onChange={(e) =>
                            handleUpdateBudgetTier(idx, {
                              estimatedBuildCost: Number(e.target.value) || 0,
                            })
                          }
                          className="w-full rounded-[8px] border border-black/10 bg-white px-2 py-1.5 text-[12.5px]"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setBudgetTiers((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="sm:col-span-1 justify-self-end text-red-500 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Section 4: Plot Area Subdivider (400 / 800 sqm) */}
            <section className="rounded-[22px] bg-surface-white p-6 shadow-xs ring-1 ring-black/[0.06]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.07em] text-brand-navy">
                  <Layers className="h-4 w-4" />
                  4. Plot Subdivision Generator (400 &amp; 800 sqm)
                </div>
                <button
                  type="button"
                  onClick={handleSyncPricesFromRate}
                  className="text-[12px] font-semibold text-brand-navy underline underline-offset-2 cursor-pointer"
                >
                  Recalculate all from {formatMoney(numericPricePerSqm, currency)}/sqm
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-end gap-3 rounded-[14px] bg-brand-navy/[0.04] p-4">
                <div>
                  <label className="block text-[11.5px] font-semibold text-brand-navy mb-1">
                    400 sqm plots (20m × 20m)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={30}
                    value={count400}
                    onChange={(e) => setCount400(e.target.value)}
                    className="w-28 rounded-[10px] border border-black/12 bg-white px-3 py-1.5 text-[13.5px]"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold text-brand-navy mb-1">
                    800 sqm plots (20m × 40m)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={30}
                    value={count800}
                    onChange={(e) => setCount800(e.target.value)}
                    className="w-28 rounded-[10px] border border-black/12 bg-white px-3 py-1.5 text-[13.5px]"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleGeneratePlots}
                  className="inline-flex items-center gap-1.5 rounded-[10px] bg-brand-navy px-4 py-2 text-[13px] font-semibold text-white hover:bg-brand-navy-hover cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Generate Plots
                </button>
                <button
                  type="button"
                  onClick={handleAddCustomPlot}
                  className="inline-flex items-center gap-1 rounded-[10px] border border-black/15 bg-white px-3.5 py-2 text-[13px] font-semibold text-brand-navy hover:bg-surface-section cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Custom Plot
                </button>
              </div>

              <div className="mt-4 space-y-2">
                {plots.map((plot, idx) => (
                  <div
                    key={`${plot.plotCode}-${idx}`}
                    className="grid grid-cols-2 sm:grid-cols-12 gap-2 items-center rounded-[12px] border border-black/[0.07] bg-white p-2.5"
                  >
                    <input
                      type="text"
                      value={plot.plotCode}
                      onChange={(e) =>
                        setPlots((prev) =>
                          prev.map((p, i) =>
                            i === idx ? { ...p, plotCode: e.target.value } : p
                          )
                        )
                      }
                      className="sm:col-span-2 rounded-[8px] border border-black/10 px-2 py-1.5 text-[13px] font-semibold"
                    />
                    <div className="sm:col-span-2 flex items-center gap-1">
                      <input
                        type="number"
                        min={100}
                        value={plot.sizeSqm}
                        onChange={(e) => {
                          const s = Math.max(100, Number(e.target.value) || 400);
                          setPlots((prev) =>
                            prev.map((p, i) =>
                              i === idx
                                ? { ...p, sizeSqm: s, price: s * numericPricePerSqm }
                                : p
                            )
                          );
                        }}
                        className="w-full rounded-[8px] border border-black/10 px-2 py-1.5 text-[13px]"
                      />
                      <span className="text-[11px] text-ink-muted">m²</span>
                    </div>
                    <div className="sm:col-span-3 flex items-center gap-1">
                      <span className="text-[11px] text-ink-muted">{currency}</span>
                      <input
                        type="number"
                        value={plot.price}
                        onChange={(e) =>
                          setPlots((prev) =>
                            prev.map((p, i) =>
                              i === idx
                                ? { ...p, price: Number(e.target.value) || 0 }
                                : p
                            )
                          )
                        }
                        className="w-full rounded-[8px] border border-black/10 px-2 py-1.5 text-[13px]"
                      />
                    </div>
                    <input
                      type="text"
                      value={plot.recommendedUse}
                      onChange={(e) =>
                        setPlots((prev) =>
                          prev.map((p, i) =>
                            i === idx ? { ...p, recommendedUse: e.target.value } : p
                          )
                        )
                      }
                      placeholder="Recommended build"
                      className="col-span-2 sm:col-span-4 rounded-[8px] border border-black/10 px-2 py-1.5 text-[12.5px]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setPlots((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="sm:col-span-1 justify-self-end text-red-500 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
            {/* Section 5: Run Live 2D / 3D Suitability Visual before Publishing */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-[0.07em] text-brand-navy">
                  <Box className="h-4 w-4" />
                  5. Run 2D / 3D Project Suitability Visual
                </span>
                <div className="flex items-center gap-1.5">
                  {[400, 800].map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setPreviewSqm(sz)}
                      className={`rounded-full px-3 py-1 text-[12px] font-semibold cursor-pointer ${
                        previewSqm === sz
                          ? "bg-brand-navy text-white"
                          : "bg-white text-brand-navy ring-1 ring-black/10"
                      }`}
                    >
                      Test {sz} m²
                    </button>
                  ))}
                </div>
              </div>

              <PlotArchitectureStudio
                plotLabel={name.trim() || "Draft Estate Project"}
                initialSizeSqm={previewSqm}
              />
            </div>
          </div>

          {/* Right 4 columns: Live Buyer Quote Preview & Publish */}
          <aside className="lg:col-span-4 lg:sticky lg:top-6 space-y-5">
            <div className="rounded-[24px] bg-brand-navy p-6 text-white shadow-lg">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-amber-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Live Buyer Quote Preview
              </span>
              <h2 className="mt-3 font-serif text-[26px] leading-tight">
                {name.trim() || "Kiseriani 2Km Project"}
              </h2>
              <p className="mt-1 text-[13px] text-white/70">
                {area.trim() || "Area"}, {region.trim() || "Region"} · {distanceToMainRoadKm} km to main road
              </p>

              <div className="mt-5 space-y-3 rounded-[16px] bg-white/[0.07] p-4 text-[13px]">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.06em] text-amber-300 font-semibold">
                    400 sqm · Installment Quote
                  </p>
                  <p className="mt-1 text-[18px] font-bold">
                    {formatMoney(sampleQuote400.cashLandAndFees, currency)}
                  </p>
                  <p className="text-[12px] text-white/75">
                    Deposit: {formatMoney(sampleQuote400.depositAmount, currency)} ·{" "}
                    {formatMoney(sampleQuote400.monthlyInstallment, currency)}/mo ×{" "}
                    {sampleQuote400.installmentMonths}
                  </p>
                </div>

                <div className="border-t border-white/10 pt-3">
                  <p className="text-[11px] uppercase tracking-[0.06em] text-amber-300 font-semibold">
                    800 sqm · Cash Quote
                  </p>
                  <p className="mt-1 text-[18px] font-bold">
                    {formatMoney(sampleQuote800.cashLandAndFees, currency)}
                  </p>
                  <p className="text-[12px] text-white/75">
                    Total {plots.length} plots ·{" "}
                    {plots.reduce((s, p) => s + p.sizeSqm, 0).toLocaleString()} sqm inventory
                  </p>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-[12px] bg-surface-white px-5 py-3.5 text-[14.5px] font-semibold text-brand-navy shadow-md hover:bg-white/90 disabled:opacity-60 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Publishing Project…
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Publish Project to Marketplace
                  </>
                )}
              </button>
            </div>
          </aside>
        </form>
      </main>
    </div>
  );
}
