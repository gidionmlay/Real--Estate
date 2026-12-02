"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  CameraControls,
  ContactShadows,
  Html,
  Line,
  Sky,
  useGLTF,
  useProgress,
} from "@react-three/drei";
import type CameraControlsImpl from "camera-controls";
import type { MotionValue } from "motion/react";
import * as THREE from "three";
import { X } from "lucide-react";
import type { CameraPresetId } from "@/components/project/ViewPresets";

export type HotspotItem = {
  id: string;
  number: number;
  label: string;
  description: string;
  position: [number, number, number];
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
};

export const SCENE_HOTSPOTS: HotspotItem[] = [
  {
    id: "boundary",
    number: 1,
    label: "Plot boundary",
    description:
      "Surveyed 1,200 sqm (30m × 40m) perimeter with corner beacons in place.",
    position: [15, 1.4, -18],
    cameraPos: [28, 26, -4],
    cameraTarget: [2, 0.5, -2],
  },
  {
    id: "road",
    number: 2,
    label: "Access road",
    description:
      "All-season murram frontage connecting 1 km to the main Njiro tarmac road.",
    position: [5, 1.1, 23.5],
    cameraPos: [18, 9, 36],
    cameraTarget: [0, 1, 21],
  },
  {
    id: "water",
    number: 3,
    label: "Water point",
    description:
      "Municipal AUWSA water supply line runs directly along the front boundary.",
    position: [-11.5, 2.1, 14.5],
    cameraPos: [-22, 10, 24],
    cameraTarget: [-11, 1, 14],
  },
  {
    id: "meru",
    number: 4,
    label: "View towards Mount Meru",
    description:
      "Uninterrupted northern aspect looking across Njiro toward Mount Meru.",
    position: [-6, 3.8, -19],
    cameraPos: [-10, 9, 14],
    cameraTarget: [-4, 4, -45],
  },
];

const CAMERA_PRESETS: Record<
  CameraPresetId,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  orbit: { pos: [26, 20, 32], target: [0, 2, 0] },
  boundary: { pos: [0, 44, 24], target: [0, 0, 0] },
  road: { pos: [18, 9, 36], target: [0, 1, 20] },
};

const PLOT_CORNERS: [number, number, number][] = [
  [-15, 0.14, -20],
  [15, 0.14, -20],
  [15, 0.14, 20],
  [-15, 0.14, 20],
  [-15, 0.14, -20],
];

const BEACON_POSITIONS: [number, number, number][] = [
  [-15, 0.35, -20],
  [15, 0.35, -20],
  [15, 0.35, 20],
  [-15, 0.35, 20],
];

const TREE_POSITIONS: { pos: [number, number, number]; scale: number }[] = [
  { pos: [-11.5, 0, -14], scale: 1.15 },
  { pos: [11, 0, -15], scale: 0.95 },
  { pos: [11.8, 0, 12], scale: 1.05 },
  { pos: [-22, 0, -10], scale: 1.3 },
  { pos: [24, 0, -24], scale: 1.25 },
  { pos: [-26, 0, 18], scale: 1.1 },
];

/**
 * 120m x 120m terrain plane with subtle rolling elevation outside the plot
 * and vertex colors blending warm red-loam earth into soft savanna green.
 */
function Terrain() {
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(120, 120, 64, 64);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    const earthColor = new THREE.Color("#b68964");
    const greenColor = new THREE.Color("#638552");
    const tmpColor = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);

      // Keep the plot & access road area flat so structures sit flush at y = 0
      const dx = Math.max(0, Math.abs(x) - 18);
      const dz = Math.max(0, Math.abs(z) - 26);
      const distOutside = Math.hypot(dx, dz);
      const blend = Math.min(1, distOutside / 22);

      const hill =
        (Math.sin(x * 0.08) * Math.cos(z * 0.07) +
          0.5 * Math.sin(x * 0.16 + 1.2)) *
        1.6 *
        blend;

      pos.setY(i, hill);

      const radial = Math.min(1, Math.hypot(x, z) / 58);
      const colorFactor = Math.pow(radial, 1.35);
      tmpColor.copy(earthColor).lerp(greenColor, colorFactor);
      colors[i * 3] = tmpColor.r;
      colors[i * 3 + 1] = tmpColor.g;
      colors[i * 3 + 2] = tmpColor.b;
    }

    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  return (
    <mesh geometry={geometry} receiveShadow>
      <meshStandardMaterial vertexColors roughness={0.95} metalness={0.02} />
    </mesh>
  );
}

/**
 * Distant low-poly Mount Meru silhouette along the northern horizon.
 */
function DistantMountains() {
  const peaks = useMemo(
    () => [
      { pos: [-42, 4.5, -56] as [number, number, number], r: 18, h: 11, color: "#5f7589" },
      { pos: [-18, 7.5, -58] as [number, number, number], r: 22, h: 17, color: "#52697d" },
      { pos: [6, 10.5, -60] as [number, number, number], r: 26, h: 23, color: "#485e72" },
      { pos: [30, 6.5, -57] as [number, number, number], r: 20, h: 15, color: "#586f83" },
      { pos: [50, 4.0, -54] as [number, number, number], r: 16, h: 10, color: "#657b8f" },
    ],
    []
  );

  return (
    <group aria-hidden="true">
      {peaks.map((peak, idx) => (
        <mesh key={idx} position={peak.pos}>
          <coneGeometry args={[peak.r, peak.h, 7]} />
          <meshStandardMaterial
            color={peak.color}
            roughness={1}
            metalness={0}
            flatShading
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Glowing plot boundary polygon, translucent fill, and 4 corner survey beacons.
 */
function PlotBoundary() {
  return (
    <group>
      {/* Faint translucent fill */}
      <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[30, 40]} />
        <meshBasicMaterial
          color="#fbbf24"
          transparent
          opacity={0.13}
          depthWrite={false}
        />
      </mesh>

      {/* Glowing perimeter outline */}
      <Line
        points={PLOT_CORNERS}
        color="#fbbf24"
        lineWidth={2.5}
        transparent
        opacity={0.95}
      />

      {/* Survey corner beacons */}
      {BEACON_POSITIONS.map((pos, idx) => (
        <group key={idx} position={pos}>
          <mesh castShadow>
            <cylinderGeometry args={[0.18, 0.22, 0.7, 10]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.4, 0]}>
            <sphereGeometry args={[0.2, 10, 10]} />
            <meshStandardMaterial
              color="#f59e0b"
              emissive="#f59e0b"
              emissiveIntensity={0.45}
              roughness={0.3}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Murram access road strip along the southern frontage with an in-scene label.
 */
function AccessRoad() {
  return (
    <group>
      <mesh position={[0, 0.03, 23.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[120, 6]} />
        <meshStandardMaterial color="#737982" roughness={0.92} metalness={0.04} />
      </mesh>
      <mesh position={[0, 0.035, 20.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[120, 0.35]} />
        <meshStandardMaterial color="#9ca3af" roughness={0.9} />
      </mesh>
      <Html
        position={[-9, 0.35, 23.5]}
        center
        distanceFactor={38}
        zIndexRange={[10, 0]}
      >
        <div className="pointer-events-none select-none whitespace-nowrap rounded-full bg-brand-navy/85 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-white shadow-sm">
          Access road · Murram
        </div>
      </Html>
    </group>
  );
}

/**
 * Realistic multi-canopy acacia/savanna trees for natural architectural scale.
 */
function StylizedTrees() {
  return (
    <group>
      {TREE_POSITIONS.map(({ pos, scale }, idx) => (
        <group key={idx} position={pos} scale={scale}>
          <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.14, 0.25, 2.7, 10]} />
            <meshStandardMaterial color="#5c4230" roughness={0.92} />
          </mesh>
          <mesh position={[0, 3.05, 0]} castShadow receiveShadow>
            <dodecahedronGeometry args={[1.35, 1]} />
            <meshStandardMaterial color="#3f6a3a" roughness={0.86} />
          </mesh>
          <mesh position={[0.65, 2.75, 0.35]} castShadow receiveShadow>
            <dodecahedronGeometry args={[0.95, 1]} />
            <meshStandardMaterial color="#4c7a44" roughness={0.86} />
          </mesh>
          <mesh position={[-0.55, 3.45, -0.25]} castShadow receiveShadow>
            <dodecahedronGeometry args={[0.92, 1]} />
            <meshStandardMaterial color="#55864c" roughness={0.86} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Small municipal water standpipe / tank marker inside the plot.
 */
function WaterPointMarker() {
  return (
    <group position={[-11.5, 0, 14.5]}>
      <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.4, 1.0, 1.4]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.55, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.62, 0.62, 1.15, 14]} />
        <meshStandardMaterial color="#0284c7" roughness={0.45} metalness={0.1} />
      </mesh>
    </group>
  );
}

/**
 * Optimized CC0 2-story house model placed inside the plot boundary.
 */
function VillaModel() {
  const { scene } = useGLTF("/models/project.glb", false, true);

  const clonedScene = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
    return copy;
  }, [scene]);

  return (
    <primitive
      object={clonedScene}
      position={[0, 0, -2]}
      scale={4.2}
      rotation={[0, 0.08, 0]}
    />
  );
}

/**
 * Interactive camera controller supporting presets, hotspot fly-to,
 * scroll-linked azimuth drift, idle auto-rotate, and reduced-motion.
 */
function SceneController({
  activePreset,
  presetTrigger,
  activeHotspot,
  isInView,
  prefersReducedMotion,
  scrollYProgress,
  onUserInteract,
}: {
  activePreset: CameraPresetId | null;
  presetTrigger: number;
  activeHotspot: HotspotItem | null;
  isInView: boolean;
  prefersReducedMotion: boolean;
  scrollYProgress: MotionValue<number>;
  onUserInteract: () => void;
}) {
  const controlsRef = useRef<CameraControlsImpl>(null);
  const isUserDraggingRef = useRef(false);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isIdleRotatingRef = useRef(true);
  const lastScrollProgressRef = useRef<number | null>(null);
  const initialPositionedRef = useRef(false);

  // Position camera immediately on mount
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls || initialPositionedRef.current) return;
    initialPositionedRef.current = true;
    const { pos, target } = CAMERA_PRESETS.orbit;
    controls.setLookAt(pos[0], pos[1], pos[2], target[0], target[1], target[2], false);
  }, []);

  // Fly to selected preset
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls || !activePreset) return;
    const { pos, target } = CAMERA_PRESETS[activePreset];
    const animate = !prefersReducedMotion;
    controls.setLookAt(pos[0], pos[1], pos[2], target[0], target[1], target[2], animate);
  }, [activePreset, presetTrigger, prefersReducedMotion]);

  // Fly to selected hotspot
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls || !activeHotspot) return;
    const { cameraPos, cameraTarget } = activeHotspot;
    const animate = !prefersReducedMotion;
    controls.setLookAt(
      cameraPos[0],
      cameraPos[1],
      cameraPos[2],
      cameraTarget[0],
      cameraTarget[1],
      cameraTarget[2],
      animate
    );
  }, [activeHotspot, prefersReducedMotion]);

  // Scroll-linked gentle azimuth drift (-35° to +35°)
  useEffect(() => {
    if (prefersReducedMotion) return;
    const unsubscribe = scrollYProgress.on("change", (latest) => {
      const controls = controlsRef.current;
      if (!controls || isUserDraggingRef.current) {
        lastScrollProgressRef.current = latest;
        return;
      }
      if (lastScrollProgressRef.current === null) {
        lastScrollProgressRef.current = latest;
        return;
      }
      const deltaProgress = latest - lastScrollProgressRef.current;
      lastScrollProgressRef.current = latest;
      // 70 degrees total sweep across [0, 1] scroll progress
      const deltaAzimuth = deltaProgress * ((70 * Math.PI) / 180);
      controls.rotate(deltaAzimuth, 0, false);
    });
    return () => unsubscribe();
  }, [scrollYProgress, prefersReducedMotion]);

  // Idle timer cleanup
  useEffect(() => {
    return () => {
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current);
      }
    };
  }, []);

  const handleControlStart = useCallback(() => {
    isUserDraggingRef.current = true;
    isIdleRotatingRef.current = false;
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
    onUserInteract();
  }, [onUserInteract]);

  const handleControlEnd = useCallback(() => {
    isUserDraggingRef.current = false;
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
    }
    idleTimerRef.current = setTimeout(() => {
      isIdleRotatingRef.current = true;
    }, 3000);
  }, []);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (
      !controls ||
      !isInView ||
      prefersReducedMotion ||
      isUserDraggingRef.current ||
      !isIdleRotatingRef.current ||
      activeHotspot
    ) {
      return;
    }
    controls.rotate(delta * 0.08, 0, false);
  });

  return (
    <CameraControls
      ref={controlsRef}
      makeDefault
      smoothTime={prefersReducedMotion ? 0 : 0.65}
      minPolarAngle={0.28}
      maxPolarAngle={Math.PI / 2 - 0.08}
      minDistance={12}
      maxDistance={65}
      mouseButtons={{
        left: 1, // ROTATE
        middle: 0,
        right: 0,
        wheel: 0, // Disabled so page scroll is never trapped
      }}
      touches={{
        one: 32, // TOUCH_ROTATE
        two: 0,
        three: 0,
      }}
      onStart={handleControlStart}
      onEnd={handleControlEnd}
    />
  );
}

/**
 * Reports drei loading progress up to ProjectViewer.
 */
function ProgressReporter({
  onProgressChange,
}: {
  onProgressChange: (progress: number, active: boolean) => void;
}) {
  const { progress, active } = useProgress();
  useEffect(() => {
    onProgressChange(progress, active);
  }, [progress, active, onProgressChange]);
  return null;
}

export type ProjectSceneProps = {
  activePreset: CameraPresetId | null;
  presetTrigger: number;
  isInView: boolean;
  prefersReducedMotion: boolean;
  scrollYProgress: MotionValue<number>;
  onUserInteract: () => void;
  onProgressChange: (progress: number, active: boolean) => void;
};

/**
 * Interactive Three.js / React Three Fiber 3D plot showcase.
 * Loaded dynamically with ssr: false so Three.js stays out of the initial bundle.
 */
export function ProjectScene({
  activePreset,
  presetTrigger,
  isInView,
  prefersReducedMotion,
  scrollYProgress,
  onUserInteract,
  onProgressChange,
}: ProjectSceneProps) {
  const [activeHotspot, setActiveHotspot] = useState<HotspotItem | null>(null);

  const handleSelectHotspot = useCallback((hotspot: HotspotItem) => {
    setActiveHotspot((prev) => (prev?.id === hotspot.id ? null : hotspot));
  }, []);

  return (
    <div className="relative h-full w-full">
      <Canvas
        shadows={{ type: THREE.PCFSoftShadowMap }}
        dpr={[1, 1.75]}
        frameloop={isInView ? "always" : "demand"}
        camera={{ fov: 42, near: 0.5, far: 240, position: [26, 20, 32] }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.04,
        }}
        aria-hidden="true"
      >
        <color attach="background" args={["#dce9f2"]} />
        <Sky
          distance={450000}
          sunPosition={[28, 34, 24]}
          turbidity={4.2}
          rayleigh={1.3}
        />
        <fog attach="fog" args={["#dce9f2", 62, 135]} />

        <hemisphereLight args={["#f2f8ff", "#7b6650", 0.92]} />
        <directionalLight
          position={[28, 38, 24]}
          color="#fff6e8"
          intensity={1.95}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-near={5}
          shadow-camera-far={110}
          shadow-camera-left={-32}
          shadow-camera-right={32}
          shadow-camera-top={32}
          shadow-camera-bottom={-32}
          shadow-bias={-0.0004}
        />

        <ProgressReporter onProgressChange={onProgressChange} />

        <Terrain />
        <DistantMountains />
        <PlotBoundary />
        <AccessRoad />
        <StylizedTrees />
        <WaterPointMarker />
        <ContactShadows
          position={[0, 0.04, 0]}
          opacity={0.42}
          scale={52}
          blur={2.2}
          far={18}
        />

        <Suspense fallback={null}>
          <VillaModel />
        </Suspense>

        {SCENE_HOTSPOTS.map((hotspot) => {
          const isSelected = activeHotspot?.id === hotspot.id;
          return (
            <Html
              key={hotspot.id}
              position={hotspot.position}
              center
              zIndexRange={[20, 0]}
            >
              <button
                type="button"
                aria-label={`Inspect ${hotspot.label}`}
                aria-pressed={isSelected}
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelectHotspot(hotspot);
                }}
                className={`group flex items-center gap-1.5 rounded-full px-2 py-1 text-[11px] font-medium shadow-md transition-transform duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  isSelected
                    ? "bg-amber-400 text-brand-navy scale-105"
                    : "bg-brand-navy/90 text-white hover:bg-brand-navy hover:scale-105"
                }`}
              >
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${
                    isSelected
                      ? "bg-brand-navy text-white"
                      : "bg-amber-400 text-brand-navy"
                  }`}
                >
                  {hotspot.number}
                </span>
                <span className="hidden sm:inline whitespace-nowrap pr-1">
                  {hotspot.label}
                </span>
              </button>
            </Html>
          );
        })}

        <SceneController
          activePreset={activePreset}
          presetTrigger={presetTrigger}
          activeHotspot={activeHotspot}
          isInView={isInView}
          prefersReducedMotion={prefersReducedMotion}
          scrollYProgress={scrollYProgress}
          onUserInteract={onUserInteract}
        />
      </Canvas>

      {/* Active hotspot detail card */}
      {activeHotspot && (
        <div
          role="dialog"
          aria-label={activeHotspot.label}
          className="absolute top-4 left-4 right-4 sm:right-auto sm:max-w-[290px] z-20 rounded-[16px] bg-surface-white/95 backdrop-blur-md p-4 shadow-lg ring-1 ring-brand-navy/10"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-400 text-[11px] font-bold text-brand-navy">
                {activeHotspot.number}
              </span>
              <h4 className="text-[13px] font-semibold text-brand-navy">
                {activeHotspot.label}
              </h4>
            </div>
            <button
              type="button"
              aria-label="Close hotspot details"
              onClick={() => setActiveHotspot(null)}
              className="rounded-full p-1 text-ink-muted hover:bg-surface-section hover:text-brand-navy cursor-pointer focus-visible:outline-2 focus-visible:outline-brand-navy"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <p className="mt-1.5 text-[12px] leading-[1.5] text-ink-slate">
            {activeHotspot.description}
          </p>
        </div>
      )}
    </div>
  );
}
