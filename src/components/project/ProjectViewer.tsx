"use client";

import {
  Component,
  type ErrorInfo,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useState,
} from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Box, Loader2 } from "lucide-react";
import { useInView, useReducedMotion, type MotionValue } from "motion/react";
import { isLowPowerOrMobile, isWebGLSupported } from "@/lib/webgl";
import { ViewPresets, type CameraPresetId } from "@/components/project/ViewPresets";

const DynamicProjectScene = dynamic(
  () =>
    import("@/components/project/ProjectScene").then((mod) => ({
      default: mod.ProjectScene,
    })),
  { ssr: false }
);

const POSTER_SRC = "/images/project/poster.jpg";

type ErrorBoundaryProps = {
  onError: () => void;
  children: ReactNode;
};

type ErrorBoundaryState = {
  hasError: boolean;
};

class SceneErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

type ProjectViewerProps = {
  sectionRef: RefObject<HTMLElement | null>;
  scrollYProgress: MotionValue<number>;
};

/**
 * Lazy-loaded 3D plot viewer shell with poster fallback, WebGL/low-power detection,
 * loading progress indicator, and camera preset controls.
 */
export function ProjectViewer({
  sectionRef,
  scrollYProgress,
}: ProjectViewerProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const isInView = useInView(sectionRef, { amount: 0.3 });

  const [hasEnteredView, setHasEnteredView] = useState(false);
  const [webglSupported, setWebglSupported] = useState<boolean | null>(null);
  const [tapToLoadMode, setTapToLoadMode] = useState(false);
  const [userRequestedLoad, setUserRequestedLoad] = useState(false);
  const [sceneError, setSceneError] = useState(false);
  const [posterError, setPosterError] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [isLoadingAssets, setIsLoadingAssets] = useState(false);

  const [activePreset, setActivePreset] = useState<CameraPresetId | null>("orbit");
  const [presetTrigger, setPresetTrigger] = useState(0);

  useEffect(() => {
    if (isInView) {
      setHasEnteredView(true);
    }
  }, [isInView]);

  useEffect(() => {
    setWebglSupported(isWebGLSupported());
    setTapToLoadMode(isLowPowerOrMobile());
  }, []);

  const shouldMountCanvas =
    webglSupported === true &&
    !sceneError &&
    (tapToLoadMode ? userRequestedLoad : hasEnteredView);

  const handleSelectPreset = useCallback((preset: CameraPresetId) => {
    setActivePreset(preset);
    setPresetTrigger((n) => n + 1);
  }, []);

  const handleReset = useCallback(() => {
    setActivePreset("orbit");
    setPresetTrigger((n) => n + 1);
  }, []);

  const handleUserInteract = useCallback(() => {
    setActivePreset(null);
  }, []);

  const handleProgressChange = useCallback((progress: number, active: boolean) => {
    setLoadProgress(Math.round(progress));
    setIsLoadingAssets(active && progress < 100);
  }, []);

  return (
    <div className="flex flex-col">
      {/* Screen-reader description of the decorative 3D canvas */}
      <p className="sr-only">
        Interactive 3D illustration of Mount Meru View Plots in Njiro, Arusha,
        showing a 1,200 square metre surveyed boundary, a two-storey house
        inside the plot, a murram access road along the front, a water point,
        and Mount Meru on the northern horizon.
      </p>

      {/* Navy framed viewer container with fixed aspect ratio to prevent layout shift */}
      <div className="relative aspect-[4/5] md:aspect-[4/3] w-full overflow-hidden rounded-[24px] bg-brand-navy ring-1 ring-brand-navy/15 shadow-md">
        {/* Static poster background */}
        {!posterError ? (
          <Image
            src={POSTER_SRC}
            alt="Illustrative 3D view of Mount Meru View Plots in Njiro, Arusha"
            fill
            sizes="(min-width: 1024px) 58vw, 94vw"
            onError={() => setPosterError(true)}
            className="object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-brand-navy text-white/60">
            <Box className="h-10 w-10" aria-hidden="true" />
          </div>
        )}

        {/* Lazy-loaded 3D Canvas */}
        {shouldMountCanvas && (
          <div className="absolute inset-0 z-10">
            <SceneErrorBoundary onError={() => setSceneError(true)}>
              <DynamicProjectScene
                activePreset={activePreset}
                presetTrigger={presetTrigger}
                isInView={isInView}
                prefersReducedMotion={prefersReducedMotion}
                scrollYProgress={scrollYProgress}
                onUserInteract={handleUserInteract}
                onProgressChange={handleProgressChange}
              />
            </SceneErrorBoundary>
          </div>
        )}

        {/* Tap-to-load overlay on mobile or low-power devices */}
        {webglSupported === true &&
          !sceneError &&
          tapToLoadMode &&
          !userRequestedLoad && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-brand-navy/35 p-6 text-center backdrop-blur-[2px]">
              <button
                type="button"
                onClick={() => setUserRequestedLoad(true)}
                className="inline-flex items-center gap-2 rounded-full bg-surface-white px-5 py-3 text-[14px] font-semibold text-brand-navy shadow-lg transition-transform hover:scale-[1.02] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Box className="h-4 w-4" aria-hidden="true" />
                <span>Explore in 3D</span>
              </button>
              <span className="mt-2.5 text-[12px] font-medium text-white/90 drop-shadow-xs">
                Loads interactive 3D plot view (~50 KB)
              </span>
            </div>
          )}

        {/* Loading indicator while GLB / scene initializes */}
        {shouldMountCanvas && isLoadingAssets && (
          <div
            aria-live="polite"
            className="pointer-events-none absolute top-4 right-4 z-20 inline-flex items-center gap-2 rounded-full bg-brand-navy/85 px-3 py-1.5 text-[12px] font-medium text-white backdrop-blur-sm"
          >
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            <span>Loading 3D… {loadProgress}%</span>
          </div>
        )}

        {/* No WebGL or load error notice */}
        {(webglSupported === false || sceneError) && (
          <div className="absolute bottom-4 left-4 z-20 rounded-full bg-brand-navy/85 px-3.5 py-1.5 text-[12px] font-medium text-white backdrop-blur-sm">
            3D view unavailable on this device
          </div>
        )}

        {/* Desktop & Tablet overlaid presets */}
        {shouldMountCanvas && (
          <div className="hidden md:flex absolute bottom-4 left-4 right-4 z-20 justify-center pointer-events-none">
            <div className="pointer-events-auto">
              <ViewPresets
                activePreset={activePreset}
                onSelectPreset={handleSelectPreset}
                onReset={handleReset}
              />
            </div>
          </div>
        )}
      </div>

      {/* Mobile horizontal scrollable presets under the viewer */}
      {shouldMountCanvas && (
        <div className="mt-3 md:hidden">
          <ViewPresets
            activePreset={activePreset}
            onSelectPreset={handleSelectPreset}
            onReset={handleReset}
          />
        </div>
      )}

      {/* Required illustrative disclaimer */}
      <p className="mt-3 text-[12px] leading-[1.5] text-ink-muted">
        Illustrative 3D view. Boundaries and areas are indicative, not an
        official survey.
      </p>
    </div>
  );
}
