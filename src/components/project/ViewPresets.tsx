"use client";

import { Compass, Maximize2, RotateCcw, Route } from "lucide-react";

export type CameraPresetId = "orbit" | "boundary" | "road";

type PresetOption = {
  id: CameraPresetId;
  label: string;
  ariaLabel: string;
  Icon: typeof Compass;
};

const PRESETS: PresetOption[] = [
  {
    id: "orbit",
    label: "Orbit",
    ariaLabel: "Switch camera to Orbit overview",
    Icon: Compass,
  },
  {
    id: "boundary",
    label: "Boundary",
    ariaLabel: "Focus camera on plot boundary",
    Icon: Maximize2,
  },
  {
    id: "road",
    label: "Access road",
    ariaLabel: "Focus camera on access road",
    Icon: Route,
  },
];

type ViewPresetsProps = {
  activePreset: CameraPresetId | null;
  onSelectPreset: (preset: CameraPresetId) => void;
  onReset: () => void;
  disabled?: boolean;
  className?: string;
};

/**
 * Camera preset and reset controls for the 3D plot viewer.
 * Overlaid at the bottom on desktop/tablet; rendered as a horizontal scroll row on mobile.
 */
export function ViewPresets({
  activePreset,
  onSelectPreset,
  onReset,
  disabled = false,
  className = "",
}: ViewPresetsProps) {
  return (
    <div
      role="toolbar"
      aria-label="3D camera view presets"
      className={`flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 ${className}`.trim()}
    >
      {PRESETS.map(({ id, label, ariaLabel, Icon }) => {
        const isActive = activePreset === id;
        return (
          <button
            key={id}
            type="button"
            disabled={disabled}
            aria-pressed={isActive}
            aria-label={ariaLabel}
            onClick={() => onSelectPreset(id)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[12px] font-medium transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy disabled:opacity-50 disabled:cursor-not-allowed ${
              isActive
                ? "bg-brand-navy text-hero-text shadow-sm"
                : "bg-surface-white/95 text-brand-navy border border-brand-navy/15 hover:bg-surface-white md:bg-surface-white/90 md:backdrop-blur-md"
            }`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{label}</span>
          </button>
        );
      })}

      <button
        type="button"
        disabled={disabled}
        aria-label="Reset 3D camera view"
        onClick={onReset}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-surface-white/95 md:bg-surface-white/90 md:backdrop-blur-md border border-brand-navy/15 px-3.5 py-2 text-[12px] font-medium text-ink-slate hover:text-brand-navy hover:bg-surface-white transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Reset view</span>
      </button>
    </div>
  );
}
