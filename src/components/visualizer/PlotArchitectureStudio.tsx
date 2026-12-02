"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  Compass,
  Grid2x2,
  Loader2,
  Maximize2,
  RotateCcw,
  Ruler,
  Sparkles,
  Sun,
} from "lucide-react";
import {
  ARCHITECTURE_PRESETS,
  computePlotDimensions,
  pickDefaultPresetForPlot,
  type ArchitecturePresetId,
} from "@/lib/architecturePresets";

const DynamicArchitectureCanvas = dynamic(
  () =>
    import("./PlotArchitectureCanvas").then((mod) => ({
      default: mod.PlotArchitectureCanvas,
    })),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-brand-navy text-white/80">
        <Loader2 className="h-6 w-6 animate-spin text-amber-300" />
        <span className="text-[13px] font-medium">
          Loading realistic 3D architectural studio…
        </span>
      </div>
    ),
  }
);

export type PlotArchitectureStudioProps = {
  plotLabel?: string;
  initialSizeSqm: number;
  widthM?: number | null;
  lengthM?: number | null;
  plotType?: string;
  controlledPresetId?: ArchitecturePresetId | null;
  onPresetChange?: (presetId: ArchitecturePresetId) => void;
};

const QUICK_AREA_OPTIONS = [400, 600, 800, 1200];

export function PlotArchitectureStudio({
  plotLabel,
  initialSizeSqm,
  widthM,
  lengthM,
  plotType,
  controlledPresetId,
  onPresetChange,
}: PlotArchitectureStudioProps) {
  const [activeSizeSqm, setActiveSizeSqm] = useState<number>(initialSizeSqm);
  const [viewMode, setViewMode] = useState<"3d" | "2d">("3d");
  const [showSetbacks, setShowSetbacks] = useState(true);
  const [sunHour, setSunHour] = useState(15.5); // Warm realistic afternoon light
  const [resetTrigger, setResetTrigger] = useState(0);

  // User-adjustable House Footprint Scale (65% to 135%) & Floor Count override!
  const [houseScalePct, setHouseScalePct] = useState<number>(100);
  const [floorsOverride, setFloorsOverride] = useState<number | null>(null);

  const [internalPresetId, setInternalPresetId] =
    useState<ArchitecturePresetId>(() =>
      pickDefaultPresetForPlot(initialSizeSqm, plotType)
    );

  useEffect(() => {
    setActiveSizeSqm(initialSizeSqm);
  }, [initialSizeSqm]);

  useEffect(() => {
    if (controlledPresetId) {
      setInternalPresetId(controlledPresetId);
      setFloorsOverride(null);
    }
  }, [controlledPresetId]);

  const activePresetId = controlledPresetId ?? internalPresetId;
  const activePreset = useMemo(
    () =>
      ARCHITECTURE_PRESETS.find((p) => p.id === activePresetId) ??
      ARCHITECTURE_PRESETS[0],
    [activePresetId]
  );

  const effectiveFloors = floorsOverride ?? activePreset.floors;

  const dims = useMemo(() => {
    const useExplicit = activeSizeSqm === initialSizeSqm;
    return computePlotDimensions(
      activeSizeSqm,
      useExplicit ? widthM : null,
      useExplicit ? lengthM : null
    );
  }, [activeSizeSqm, initialSizeSqm, widthM, lengthM]);

  // Compute baseline fit inside setbacks, then apply the user's interactive House Scale slider
  const buildableW = Math.max(6, dims.widthM - 4); // 2m left + 2m right setbacks
  const buildableL = Math.max(6, dims.lengthM - 5); // 2m rear + 3m front setbacks
  const baseFitScale = Math.max(
    0.55,
    Math.min(
      1,
      (buildableW - 0.6) / activePreset.baseWidthM,
      (buildableL - 3.6) / activePreset.baseDepthM
    )
  );

  const userScale = houseScalePct / 100;
  const houseWidthM =
    Math.round(
      Math.min(dims.widthM - 1.4, activePreset.baseWidthM * baseFitScale * userScale) *
        10
    ) / 10;
  const houseDepthM =
    Math.round(
      Math.min(dims.lengthM - 3.2, activePreset.baseDepthM * baseFitScale * userScale) *
        10
    ) / 10;

  const footprintSqm = Math.round(houseWidthM * houseDepthM);
  const totalBuiltFloorSqm = Math.round(footprintSqm * effectiveFloors * 0.92);
  const openYardSqm = Math.max(0, activeSizeSqm - footprintSqm);
  const coveragePct = Math.round((footprintSqm / activeSizeSqm) * 100);
  const withinSetbacks =
    houseWidthM <= buildableW + 0.1 && houseDepthM <= buildableL - 2.0;

  function handleSelectPreset(id: ArchitecturePresetId) {
    setInternalPresetId(id);
    setFloorsOverride(null);
    onPresetChange?.(id);
  }

  const areaButtons = useMemo(() => {
    const set = new Set<number>([initialSizeSqm, ...QUICK_AREA_OPTIONS]);
    return Array.from(set).sort((a, b) => a - b);
  }, [initialSizeSqm]);

  return (
    <section
      aria-labelledby="architecture-studio-heading"
      className="overflow-hidden rounded-[24px] bg-surface-white shadow-sm ring-1 ring-black/[0.08]"
    >
      {/* Top Studio Header */}
      <div className="border-b border-black/[0.07] bg-brand-navy px-4 py-4 text-white sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-amber-300">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Realistic 2D / 3D Plot &amp; House Size Simulator
            </span>
            <h2
              id="architecture-studio-heading"
              className="mt-0.5 text-[18px] sm:text-[20px] font-semibold tracking-[-0.01em]"
            >
              Simulate Architecture on {activeSizeSqm.toLocaleString()} sqm
              {plotLabel ? (
                <span className="ml-2 text-[13px] font-normal text-white/70">
                  ({plotLabel})
                </span>
              ) : null}
            </h2>
          </div>

          {/* 3D / 2D Toggle + Reset */}
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-full bg-white/10 p-1">
              <button
                type="button"
                onClick={() => setViewMode("3d")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors cursor-pointer ${
                  viewMode === "3d"
                    ? "bg-amber-400 text-brand-navy"
                    : "text-white/85 hover:text-white"
                }`}
              >
                <Box className="h-3.5 w-3.5" aria-hidden="true" />
                3D Realistic
              </button>
              <button
                type="button"
                onClick={() => setViewMode("2d")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors cursor-pointer ${
                  viewMode === "2d"
                    ? "bg-amber-400 text-brand-navy"
                    : "text-white/85 hover:text-white"
                }`}
              >
                <Grid2x2 className="h-3.5 w-3.5" aria-hidden="true" />
                2D Site Plan
              </button>
            </div>

            <button
              type="button"
              onClick={() => setResetTrigger((n) => n + 1)}
              aria-label="Reset camera view"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Plot Area & Daylight Controls */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11.5px] font-semibold uppercase tracking-[0.06em] text-white/65">
              Plot Size:
            </span>
            {areaButtons.map((sqm) => {
              const active = activeSizeSqm === sqm;
              const isCurrentPlot = sqm === initialSizeSqm;
              return (
                <button
                  key={sqm}
                  type="button"
                  onClick={() => setActiveSizeSqm(sqm)}
                  className={`rounded-full px-3 py-1 text-[12px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-white text-brand-navy"
                      : "bg-white/10 text-white/85 hover:bg-white/20"
                  }`}
                >
                  {sqm.toLocaleString()} m²{isCurrentPlot ? " · Current" : ""}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[12px]">
            <label className="inline-flex items-center gap-1.5 cursor-pointer text-white/85">
              <input
                type="checkbox"
                checked={showSetbacks}
                onChange={(e) => setShowSetbacks(e.target.checked)}
                className="accent-amber-400"
              />
              <span>Setbacks</span>
            </label>

            {viewMode === "3d" && (
              <label className="inline-flex items-center gap-2 text-white/85">
                <Sun className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                <span className="text-[11.5px] text-white/70">Daylight</span>
                <input
                  type="range"
                  min={8}
                  max={17.5}
                  step={0.25}
                  value={sunHour}
                  onChange={(e) => setSunHour(Number(e.target.value))}
                  aria-label="Sun daylight angle"
                  className="w-20 accent-amber-400 cursor-pointer"
                />
              </label>
            )}
          </div>
        </div>
      </div>

      {/* 3D / 2D Viewport */}
      <div className="relative h-[380px] sm:h-[460px] lg:h-[500px] w-full bg-brand-navy">
        <DynamicArchitectureCanvas
          widthM={dims.widthM}
          lengthM={dims.lengthM}
          houseWidthM={houseWidthM}
          houseDepthM={houseDepthM}
          floors={effectiveFloors}
          preset={activePreset}
          viewMode={viewMode}
          showSetbacks={showSetbacks}
          sunHour={sunHour}
          resetTrigger={resetTrigger}
        />

        {/* Top-left live dimensions badge */}
        <div className="pointer-events-none absolute top-3.5 left-3.5 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-navy/85 px-3 py-1 text-[11.5px] font-semibold text-white backdrop-blur-md">
            <Ruler className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
            House: {houseWidthM}m × {houseDepthM}m ({footprintSqm} m² footprint)
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11.5px] font-semibold backdrop-blur-md ${
              withinSetbacks
                ? "bg-emerald-600/90 text-white"
                : "bg-amber-400/95 text-brand-navy"
            }`}
          >
            {withinSetbacks ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Fits within setbacks
              </>
            ) : (
              <>
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                Exceeds standard setback
              </>
            )}
          </span>
        </div>

        <div className="pointer-events-none absolute bottom-3 left-3.5 hidden sm:flex items-center gap-3 rounded-full bg-brand-navy/80 px-3.5 py-1.5 text-[11px] text-white/85 backdrop-blur-md">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            Plot ({dims.widthM}m × {dims.lengthM}m)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
            Setback Line
          </span>
          <span className="inline-flex items-center gap-1">
            <Compass className="h-3 w-3 text-amber-300" aria-hidden="true" />
            Drag to orbit · Scroll to zoom
          </span>
        </div>
      </div>

      {/* Interactive House Resizer + Architectural Sample Picker */}
      <div className="p-4 sm:p-6 space-y-5">
        {/* Live House Size & Floors Controls */}
        <div className="rounded-[18px] border border-black/[0.07] bg-surface-section/65 p-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-center">
            {/* House Footprint Scale Slider */}
            <div className="md:col-span-7 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="house-size-slider"
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-brand-navy"
                >
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Adjust House Size on Plot
                </label>
                <div className="flex items-center gap-1.5">
                  {[
                    { label: "Compact", pct: 78 },
                    { label: "Standard", pct: 100 },
                    { label: "Spacious", pct: 122 },
                  ].map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setHouseScalePct(opt.pct)}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                        Math.abs(houseScalePct - opt.pct) <= 4
                          ? "bg-brand-navy text-white"
                          : "bg-white text-ink-slate ring-1 ring-black/10 hover:text-brand-navy"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <input
                  id="house-size-slider"
                  type="range"
                  min={65}
                  max={138}
                  step={1}
                  value={houseScalePct}
                  onChange={(e) => setHouseScalePct(Number(e.target.value))}
                  className="w-full accent-brand-navy cursor-pointer"
                />
                <span className="w-12 shrink-0 text-right text-[13px] font-bold text-brand-navy tabular-nums">
                  {houseScalePct}%
                </span>
              </div>
            </div>

            {/* Building Floors Selector */}
            <div className="md:col-span-5">
              <p className="text-[12px] font-semibold text-brand-navy mb-1.5">
                Building Height / Stories
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { floors: 1, label: "1 Story" },
                  { floors: 2, label: "2 Stories (G+1)" },
                  { floors: 3, label: "3 Stories (G+2)" },
                ].map((f) => {
                  const active = effectiveFloors === f.floors;
                  return (
                    <button
                      key={f.floors}
                      type="button"
                      onClick={() => setFloorsOverride(f.floors)}
                      className={`rounded-[10px] py-2 px-2 text-[12px] font-semibold transition-colors cursor-pointer ${
                        active
                          ? "bg-brand-navy text-white shadow-xs"
                          : "bg-white text-ink-slate ring-1 ring-black/10 hover:text-brand-navy"
                      }`}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Live Metrics Strip */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-[14px] bg-surface-section/70 px-3.5 py-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
              House Footprint
            </p>
            <p className="mt-0.5 text-[17px] sm:text-[18px] font-bold text-brand-navy tabular-nums">
              {footprintSqm} m²{" "}
              <span className="text-[12px] font-normal text-ink-muted">
                ({coveragePct}%)
              </span>
            </p>
          </div>
          <div className="rounded-[14px] bg-surface-section/70 px-3.5 py-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
              Total Floor Area
            </p>
            <p className="mt-0.5 text-[17px] sm:text-[18px] font-bold text-brand-navy tabular-nums">
              ~{totalBuiltFloorSqm} m²
            </p>
          </div>
          <div className="rounded-[14px] bg-surface-section/70 px-3.5 py-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
              Open Yard &amp; Garden
            </p>
            <p className="mt-0.5 text-[17px] sm:text-[18px] font-bold text-emerald-700 tabular-nums">
              {openYardSqm} m²
            </p>
          </div>
          <div className="rounded-[14px] bg-surface-section/70 px-3.5 py-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
              Parking Court
            </p>
            <p className="mt-0.5 text-[17px] sm:text-[18px] font-bold text-brand-navy">
              {activePreset.parkingBays} Vehicles
            </p>
          </div>
        </div>

        {/* Architectural Style Switcher */}
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.07em] text-ink-muted mb-2.5">
            Choose Architectural Design Style
          </p>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {ARCHITECTURE_PRESETS.map((preset) => {
              const isSelected = preset.id === activePreset.id;
              const fits = activeSizeSqm >= preset.minSqm;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset.id)}
                  className={`text-left rounded-[14px] border p-3 transition-all cursor-pointer ${
                    isSelected
                      ? "border-brand-navy bg-brand-navy text-white shadow-sm"
                      : "border-black/[0.08] bg-white hover:border-brand-navy/40"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`text-[10px] font-semibold uppercase tracking-[0.06em] ${
                        isSelected ? "text-amber-300" : "text-ink-muted"
                      }`}
                    >
                      {preset.category}
                    </span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                        fits
                          ? isSelected
                            ? "bg-emerald-500/30 text-emerald-200"
                            : "bg-emerald-50 text-emerald-700"
                          : isSelected
                          ? "bg-amber-400/20 text-amber-200"
                          : "bg-amber-50 text-amber-800"
                      }`}
                    >
                      {preset.minSqm}+ m²
                    </span>
                  </div>
                  <p className="mt-1 text-[13.5px] font-semibold leading-snug">
                    {preset.shortName}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
