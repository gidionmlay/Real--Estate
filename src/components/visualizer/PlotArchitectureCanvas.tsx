"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import {
  CameraControls,
  ContactShadows,
  Html,
  Line,
  Sky,
  useGLTF,
} from "@react-three/drei";
import type CameraControlsImpl from "camera-controls";
import * as THREE from "three";
import type { ArchitecturePreset } from "@/lib/architecturePresets";
import { getArchvizTextures } from "@/lib/archvizTextures";

export type PlotArchitectureCanvasProps = {
  widthM: number;
  lengthM: number;
  houseWidthM: number;
  houseDepthM: number;
  floors: number;
  preset: ArchitecturePreset;
  viewMode: "3d" | "2d";
  showSetbacks: boolean;
  sunHour: number; // 8 to 17.5
  resetTrigger: number;
};

/**
 * Recessed architectural window with bronze aluminum frame, mullions, stone sill,
 * warm interior depth plane, and physical reflective exterior glass.
 */
function ArchitecturalWindow({
  position,
  rotation = [0, 0, 0],
  width,
  height,
  panes = 2,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  width: number;
  height: number;
  panes?: number;
}) {
  const frameT = 0.07;
  return (
    <group position={position} rotation={rotation}>
      {/* Dark bronze outer frame */}
      <mesh castShadow>
        <boxGeometry args={[width, height, 0.14]} />
        <meshStandardMaterial color="#1e242b" roughness={0.42} metalness={0.65} />
      </mesh>
      {/* Warm interior backing */}
      <mesh position={[0, 0, 0.01]}>
        <boxGeometry args={[width - frameT * 2, height - frameT * 2, 0.1]} />
        <meshStandardMaterial
          color="#e7dcc8"
          emissive="#f5d08a"
          emissiveIntensity={0.14}
          roughness={0.9}
        />
      </mesh>
      {/* Reflective architectural glazing */}
      <mesh position={[0, 0, 0.065]}>
        <planeGeometry args={[width - frameT * 2, height - frameT * 2]} />
        <meshPhysicalMaterial
          color="#8ab4cc"
          roughness={0.07}
          metalness={0.15}
          reflectivity={0.92}
          clearcoat={1}
          clearcoatRoughness={0.08}
          transparent
          opacity={0.78}
        />
      </mesh>
      {/* Vertical mullions */}
      {panes > 1 &&
        Array.from({ length: panes - 1 }).map((_, idx) => {
          const x = -width / 2 + ((idx + 1) * width) / panes;
          return (
            <mesh key={idx} position={[x, 0, 0.07]}>
              <boxGeometry args={[0.045, height - frameT, 0.05]} />
              <meshStandardMaterial color="#1e242b" roughness={0.4} metalness={0.7} />
            </mesh>
          );
        })}
      {/* Stone sill */}
      <mesh position={[0, -height / 2 - 0.035, 0.06]} castShadow>
        <boxGeometry args={[width + 0.14, 0.07, 0.22]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.75} />
      </mesh>
    </group>
  );
}

/**
 * Rooftop solar PV array on upper roofs for realistic East African modern builds.
 */
function SolarArray({
  position,
  width,
  depth,
}: {
  position: [number, number, number];
  width: number;
  depth: number;
}) {
  return (
    <group position={position} rotation={[0.14, 0, 0]}>
      <mesh castShadow>
        <boxGeometry args={[width, 0.06, depth]} />
        <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.75} />
      </mesh>
      <mesh position={[0, 0.035, 0]}>
        <boxGeometry args={[width - 0.12, 0.01, depth - 0.12]} />
        <meshStandardMaterial color="#1d4ed8" roughness={0.18} metalness={0.65} />
      </mesh>
    </group>
  );
}

/**
 * Loads /models/project.glb and scales its exact bounding box to match target [w, targetH, d]
 * so the real 3D mesh dynamically resizes with the user's House Size slider!
 */
function ScaledGlbVilla({
  targetW,
  targetD,
  targetFloors,
}: {
  targetW: number;
  targetD: number;
  targetFloors: number;
}) {
  const { scene } = useGLTF("/models/project.glb", false, true);

  const { clone, scaleVec, yZeroOffset } = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.castShadow = true;
        m.receiveShadow = true;
      }
    });
    const box = new THREE.Box3().setFromObject(copy);
    const size = new THREE.Vector3();
    box.getSize(size);
    const sx = targetW / Math.max(0.5, size.x);
    const sz = targetD / Math.max(0.5, size.z);
    const desiredHeight = targetFloors * 3.25;
    const sy = desiredHeight / Math.max(0.5, size.y);
    return {
      clone: copy,
      scaleVec: [sx, sy, sz] as [number, number, number],
      yZeroOffset: -box.min.y * sy,
    };
  }, [scene, targetW, targetD, targetFloors]);

  return (
    <primitive
      object={clone}
      scale={scaleVec}
      position={[0, yZeroOffset + 0.18, 0]}
    />
  );
}

/**
 * Realistic PBR ArchViz house / apartment / mixed-use structure that responds live
 * to exact houseWidthM, houseDepthM, and floors!
 */
function RealisticBuilding({
  preset,
  w,
  d,
  floors,
  plotL,
}: {
  preset: ArchitecturePreset;
  w: number;
  d: number;
  floors: number;
  plotL: number;
}) {
  const textures = useMemo(() => getArchvizTextures(), []);
  const floorH = preset.floorHeightM;
  const totalH = floors * floorH;

  // Position house neatly with rear setback ~2.4m so front courtyard & parking breathe
  const zOffset = -Math.max(0.8, (plotL / 2 - 2.6 - d / 2) * 0.55);

  // Use the real 3D GLTF architectural house for the 2-Story Villa when 2 floors!
  if (preset.id === "villa-2story") {
    return (
      <group position={[0, 0, zOffset]}>
        <mesh position={[0, 0.1, 0]} receiveShadow castShadow>
          <boxGeometry args={[w + 1.2, 0.2, d + 1.2]} />
          <meshStandardMaterial
            map={textures?.pavers ?? null}
            color="#d6dce2"
            roughness={0.85}
          />
        </mesh>
        <Suspense fallback={null}>
          <ScaledGlbVilla targetW={w} targetD={d} targetFloors={floors} />
        </Suspense>
      </group>
    );
  }

  return (
    <group position={[0, 0, zOffset]}>
      {/* Stepped stone plinth foundation */}
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w + 0.9, 0.4, d + 0.9]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.42, d / 2 + 0.55]} castShadow receiveShadow>
        <boxGeometry args={[Math.min(w * 0.36, 3.4), 0.18, 0.9]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
      </mesh>

      {/* Stacked Architectural Floors */}
      {Array.from({ length: floors }).map((_, fIdx) => {
        const yBase = 0.4 + fIdx * floorH;
        const isGround = fIdx === 0;
        const isCommercialGround = preset.id === "mixed-use-retail" && isGround;
        const floorW = !isGround && preset.id === "coastal-villa-pool" ? w * 0.76 : w;

        return (
          <group key={fIdx} position={[0, yBase, 0]}>
            {/* Main textured plaster structural walls */}
            <mesh position={[0, floorH / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[floorW, floorH - 0.14, d]} />
              <meshStandardMaterial
                map={isCommercialGround ? null : textures?.plaster ?? null}
                color={isCommercialGround ? "#24303f" : fIdx % 2 === 0 ? "#f8f5ef" : "#efeae0"}
                roughness={0.82}
              />
            </mesh>

            {/* Cedar timber feature cladding panel */}
            {!isCommercialGround && (
              <mesh
                position={[-floorW * 0.28, floorH * 0.5, d / 2 + 0.03]}
                castShadow
              >
                <boxGeometry args={[floorW * 0.28, floorH - 0.28, 0.08]} />
                <meshStandardMaterial
                  map={textures?.wood ?? null}
                  color="#b87b4b"
                  roughness={0.74}
                />
              </mesh>
            )}

            {/* Floor slab / architectural cornice overhang */}
            <mesh position={[0, floorH - 0.07, 0.22]} castShadow receiveShadow>
              <boxGeometry args={[floorW + 0.55, 0.2, d + 0.75]} />
              <meshStandardMaterial color="#273240" roughness={0.55} metalness={0.18} />
            </mesh>

            {/* Front Facade Windows & Doors */}
            {isCommercialGround ? (
              <>
                <ArchitecturalWindow
                  position={[-floorW * 0.24, floorH * 0.48, d / 2 + 0.02]}
                  width={floorW * 0.36}
                  height={floorH * 0.72}
                  panes={3}
                />
                <ArchitecturalWindow
                  position={[floorW * 0.24, floorH * 0.48, d / 2 + 0.02]}
                  width={floorW * 0.36}
                  height={floorH * 0.72}
                  panes={3}
                />
                {/* Storefront canopy */}
                <mesh position={[0, floorH * 0.92, d / 2 + 0.65]} castShadow>
                  <boxGeometry args={[floorW + 0.6, 0.18, 1.3]} />
                  <meshStandardMaterial color="#162231" roughness={0.45} metalness={0.35} />
                </mesh>
              </>
            ) : (
              <>
                <ArchitecturalWindow
                  position={[floorW * 0.22, floorH * 0.52, d / 2 + 0.02]}
                  width={Math.min(3.4, floorW * 0.36)}
                  height={floorH * 0.56}
                  panes={3}
                />
                <ArchitecturalWindow
                  position={[-floorW * 0.28, floorH * 0.54, d / 2 + 0.07]}
                  width={Math.min(2.1, floorW * 0.2)}
                  height={floorH * 0.48}
                  panes={2}
                />
                {/* Main timber entrance door on ground floor */}
                {isGround && (
                  <group position={[-0.2, 1.15, d / 2 + 0.04]}>
                    <mesh castShadow>
                      <boxGeometry args={[1.15, 2.25, 0.12]} />
                      <meshStandardMaterial
                        map={textures?.wood ?? null}
                        color="#6d3f20"
                        roughness={0.65}
                      />
                    </mesh>
                    {/* Door handle */}
                    <mesh position={[0.4, 0, 0.09]}>
                      <boxGeometry args={[0.04, 0.45, 0.04]} />
                      <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
                    </mesh>
                  </group>
                )}
              </>
            )}

            {/* Side & Rear Windows so all 4 elevations look real */}
            <ArchitecturalWindow
              position={[floorW / 2 + 0.02, floorH * 0.54, -d * 0.18]}
              rotation={[0, Math.PI / 2, 0]}
              width={Math.min(2.4, d * 0.24)}
              height={floorH * 0.46}
              panes={2}
            />
            <ArchitecturalWindow
              position={[-floorW / 2 - 0.02, floorH * 0.54, d * 0.16]}
              rotation={[0, -Math.PI / 2, 0]}
              width={Math.min(2.4, d * 0.24)}
              height={floorH * 0.46}
              panes={2}
            />
            <ArchitecturalWindow
              position={[0, floorH * 0.54, -d / 2 - 0.02]}
              rotation={[0, Math.PI, 0]}
              width={Math.min(3.0, floorW * 0.32)}
              height={floorH * 0.48}
              panes={3}
            />

            {/* Upper-floor balcony slab + tempered glass balustrade */}
            {!isGround && (
              <group position={[floorW * 0.2, 0.06, d / 2 + 0.52]}>
                <mesh castShadow receiveShadow>
                  <boxGeometry args={[floorW * 0.42, 0.14, 1.05]} />
                  <meshStandardMaterial color="#dce3ea" roughness={0.78} />
                </mesh>
                <mesh position={[0, 0.52, 0.48]}>
                  <boxGeometry args={[floorW * 0.41, 0.92, 0.05]} />
                  <meshPhysicalMaterial
                    color="#93c5fd"
                    transparent
                    opacity={0.46}
                    roughness={0.08}
                    reflectivity={0.9}
                  />
                </mesh>
                {/* Top stainless handrail */}
                <mesh position={[0, 0.99, 0.48]}>
                  <boxGeometry args={[floorW * 0.42, 0.045, 0.07]} />
                  <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
                </mesh>
              </group>
            )}
          </group>
        );
      })}

      {/* Roof System: Pitched Architectural Hip Roof on Bungalow, Parapet + Pergola + Solar on Multi-Story */}
      {floors === 1 && preset.id === "bungalow-3bed" ? (
        <group position={[0, 0.4 + totalH, 0]}>
          {/* Wide timber-lined roof eave soffit */}
          <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
            <boxGeometry args={[w + 1.35, 0.18, d + 1.35]} />
            <meshStandardMaterial
              map={textures?.wood ?? null}
              color="#7c4d2b"
              roughness={0.75}
            />
          </mesh>
          {/* Pitched dark slate hip roof */}
          <mesh
            position={[0, 1.35, 0]}
            rotation={[0, Math.PI / 4, 0]}
            scale={[w * 0.82, 1, d * 0.82]}
            castShadow
            receiveShadow
          >
            <coneGeometry args={[1, 2.45, 4]} />
            <meshStandardMaterial
              map={textures?.roof ?? null}
              color="#2b3746"
              roughness={0.68}
              metalness={0.12}
            />
          </mesh>
          <SolarArray position={[w * 0.14, 1.25, d * 0.18]} width={2.8} depth={1.5} />
        </group>
      ) : (
        <group position={[0, 0.4 + totalH, 0]}>
          {/* Parapet coping wall & textured roof deck */}
          <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
            <boxGeometry args={[w + 0.5, 0.36, d + 0.5]} />
            <meshStandardMaterial
              map={textures?.roof ?? null}
              color="#25303d"
              roughness={0.65}
            />
          </mesh>
          {/* Cedar rooftop pergola */}
          <group position={[-w * 0.18, 0.36, -d * 0.1]}>
            {Array.from({ length: 6 }).map((_, sIdx) => (
              <mesh
                key={sIdx}
                position={[0, 2.15, -1.5 + sIdx * 0.6]}
                castShadow
              >
                <boxGeometry args={[w * 0.42, 0.1, 0.14]} />
                <meshStandardMaterial
                  map={textures?.wood ?? null}
                  color="#9a6338"
                  roughness={0.75}
                />
              </mesh>
            ))}
          </group>
          <SolarArray
            position={[w * 0.22, 0.48, -d * 0.15]}
            width={Math.min(3.6, w * 0.36)}
            depth={1.8}
          />
        </group>
      )}

      {/* Optional Swimming Pool & Timber Lounge Deck */}
      {preset.hasPool && (
        <group position={[w * 0.18, 0.04, d / 2 + 2.3]}>
          <mesh receiveShadow>
            <boxGeometry args={[Math.min(6.5, w * 0.55), 0.14, 3.4]} />
            <meshStandardMaterial
              map={textures?.wood ?? null}
              color="#b57d4c"
              roughness={0.78}
            />
          </mesh>
          <mesh position={[0, 0.05, 0]}>
            <boxGeometry args={[Math.min(5.2, w * 0.44), 0.08, 2.4]} />
            <meshPhysicalMaterial
              color="#0ea5e9"
              roughness={0.06}
              reflectivity={0.95}
              clearcoat={1}
              transparent
              opacity={0.86}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}

/**
 * Realistic multi-canopy botanical trees & garden hedges (replaces geometric cones).
 */
function OrganicTree({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      {/* Natural tapered trunk */}
      <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.13, 0.24, 2.7, 10]} />
        <meshStandardMaterial color="#5c4230" roughness={0.92} />
      </mesh>
      {/* Layered organic foliage clusters */}
      {[
        { pos: [0, 3.05, 0] as [number, number, number], r: 1.25, c: "#3f6a3a" },
        { pos: [0.65, 2.75, 0.42] as [number, number, number], r: 0.92, c: "#4a7843" },
        { pos: [-0.62, 2.8, -0.35] as [number, number, number], r: 0.96, c: "#375e33" },
        { pos: [0.2, 3.65, -0.22] as [number, number, number], r: 0.88, c: "#53844b" },
      ].map((leaf, idx) => (
        <mesh key={idx} position={leaf.pos} castShadow receiveShadow>
          <dodecahedronGeometry args={[leaf.r, 1]} />
          <meshStandardMaterial color={leaf.c} roughness={0.86} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Sculpted modern SUVs with rubber tires, alloy rims, glass cabin & headlights.
 */
function RealisticParkedVehicles({
  count,
  plotW,
  plotL,
}: {
  count: number;
  plotW: number;
  plotL: number;
}) {
  const shown = Math.min(3, Math.max(1, Math.floor(count / 2)));
  const spacing = Math.min(3.1, (plotW - 6) / Math.max(1, shown));
  const startX = -((shown - 1) * spacing) / 2;
  const zPos = plotL / 2 - 3.4;
  const paints = ["#1e293b", "#f1f5f9", "#475569"];

  return (
    <group>
      {Array.from({ length: shown }).map((_, idx) => {
        const x = startX + idx * spacing;
        const paint = paints[idx % paints.length];
        return (
          <group key={idx} position={[x, 0.06, zPos]}>
            {/* Lower chassis */}
            <mesh position={[0, 0.46, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.82, 0.58, 4.15]} />
              <meshPhysicalMaterial
                color={paint}
                roughness={0.22}
                metalness={0.6}
                clearcoat={0.9}
              />
            </mesh>
            {/* Upper glazed cabin */}
            <mesh position={[0, 0.94, -0.18]} castShadow>
              <boxGeometry args={[1.56, 0.48, 2.15]} />
              <meshPhysicalMaterial
                color="#1e293b"
                roughness={0.1}
                metalness={0.25}
                clearcoat={1}
              />
            </mesh>
            {/* 4 Wheels */}
            {[
              [-0.88, 0.28, 1.25],
              [0.88, 0.28, 1.25],
              [-0.88, 0.28, -1.25],
              [0.88, 0.28, -1.25],
            ].map(([wx, wy, wz], wIdx) => (
              <mesh
                key={wIdx}
                position={[wx, wy, wz]}
                rotation={[0, 0, Math.PI / 2]}
                castShadow
              >
                <cylinderGeometry args={[0.3, 0.3, 0.22, 14]} />
                <meshStandardMaterial color="#111827" roughness={0.85} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
}

/**
 * Architectural perimeter wall with rendered masonry piers, charcoal slats & sliding gate.
 */
function ArchitecturalPerimeter({
  widthM,
  lengthM,
}: {
  widthM: number;
  lengthM: number;
}) {
  const hw = widthM / 2;
  const hl = lengthM / 2;
  const gateWidth = Math.min(5.2, widthM * 0.35);
  const frontWingW = Math.max(1, (widthM - gateWidth) / 2);

  return (
    <group>
      {/* Rear & Side rendered walls */}
      <mesh position={[0, 0.85, -hl]} castShadow receiveShadow>
        <boxGeometry args={[widthM, 1.7, 0.24]} />
        <meshStandardMaterial color="#e5e0d8" roughness={0.86} />
      </mesh>
      <mesh position={[-hw, 0.85, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.24, 1.7, lengthM]} />
        <meshStandardMaterial color="#e5e0d8" roughness={0.86} />
      </mesh>
      <mesh position={[hw, 0.85, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.24, 1.7, lengthM]} />
        <meshStandardMaterial color="#e5e0d8" roughness={0.86} />
      </mesh>

      {/* Front masonry dwarf walls + modern dark slat fence */}
      {[-hw + frontWingW / 2, hw - frontWingW / 2].map((fx, i) => (
        <group key={i} position={[fx, 0, hl]}>
          <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
            <boxGeometry args={[frontWingW, 0.9, 0.24]} />
            <meshStandardMaterial color="#e5e0d8" roughness={0.85} />
          </mesh>
          <mesh position={[0, 1.25, 0]} castShadow>
            <boxGeometry args={[frontWingW - 0.2, 0.68, 0.08]} />
            <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.5} />
          </mesh>
        </group>
      ))}

      {/* Gate pillars with warm lantern sconces */}
      {[-gateWidth / 2, gateWidth / 2].map((gx, i) => (
        <group key={i} position={[gx, 0, hl]}>
          <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.46, 2.0, 0.46]} />
            <meshStandardMaterial color="#f1ede6" roughness={0.8} />
          </mesh>
          <mesh position={[0, 2.12, 0]}>
            <sphereGeometry args={[0.14, 12, 12]} />
            <meshStandardMaterial
              color="#fef3c7"
              emissive="#f59e0b"
              emissiveIntensity={0.85}
            />
          </mesh>
        </group>
      ))}

      {/* Sliding charcoal aluminum gate */}
      <mesh position={[0, 0.88, hl - 0.05]} castShadow>
        <boxGeometry args={[gateWidth - 0.1, 1.68, 0.1]} />
        <meshStandardMaterial color="#17212f" roughness={0.42} metalness={0.62} />
      </mesh>
    </group>
  );
}

function CameraRig({
  widthM,
  lengthM,
  viewMode,
  resetTrigger,
}: {
  widthM: number;
  lengthM: number;
  viewMode: "3d" | "2d";
  resetTrigger: number;
}) {
  const controlsRef = useRef<CameraControlsImpl>(null);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    const maxDim = Math.max(widthM, lengthM);
    if (viewMode === "2d") {
      controls.setLookAt(0, maxDim * 1.65, 0.01, 0, 0, 0, true);
    } else {
      controls.setLookAt(
        maxDim * 0.88,
        Math.max(12, maxDim * 0.56),
        maxDim * 1.02,
        0,
        2.4,
        0,
        true
      );
    }
  }, [widthM, lengthM, viewMode, resetTrigger]);

  return (
    <CameraControls
      ref={controlsRef}
      makeDefault
      smoothTime={0.48}
      minDistance={10}
      maxDistance={Math.max(85, Math.max(widthM, lengthM) * 3)}
      maxPolarAngle={viewMode === "2d" ? 0.05 : Math.PI / 2 - 0.05}
      minPolarAngle={0.01}
    />
  );
}

export function PlotArchitectureCanvas({
  widthM,
  lengthM,
  houseWidthM,
  houseDepthM,
  floors,
  preset,
  viewMode,
  showSetbacks,
  sunHour,
  resetTrigger,
}: PlotArchitectureCanvasProps) {
  const textures = useMemo(() => getArchvizTextures(), []);
  const hw = widthM / 2;
  const hl = lengthM / 2;

  const sideSetback = 2;
  const rearSetback = 2;
  const frontSetback = 3;

  const boundaryPoints = useMemo<[number, number, number][]>(
    () => [
      [-hw, 0.12, -hl],
      [hw, 0.12, -hl],
      [hw, 0.12, hl],
      [-hw, 0.12, hl],
      [-hw, 0.12, -hl],
    ],
    [hw, hl]
  );

  const setbackPoints = useMemo<[number, number, number][]>(
    () => [
      [-hw + sideSetback, 0.16, -hl + rearSetback],
      [hw - sideSetback, 0.16, -hl + rearSetback],
      [hw - sideSetback, 0.16, hl - frontSetback],
      [-hw + sideSetback, 0.16, hl - frontSetback],
      [-hw + sideSetback, 0.16, -hl + rearSetback],
    ],
    [hw, hl]
  );

  // Realistic daylight arc & sun color warmth
  const sunAngle = ((sunHour - 6) / 12.5) * Math.PI;
  const sunX = Math.cos(sunAngle) * -46;
  const sunY = Math.max(9, Math.sin(sunAngle) * 46);
  const sunZ = 26;
  const isGoldenHour = sunHour < 9.2 || sunHour > 16.0;

  const treePositions = useMemo<[number, number, number, number][]>(
    () => [
      [-hw - 4.2, 0, -hl + 2.5, 1.12],
      [hw + 4.4, 0, -hl + 3.5, 1.0],
      [-hw - 4.8, 0, hl - 4.0, 0.95],
      [hw + 4.6, 0, hl - 3.2, 1.08],
      [-hw + 1.6, 0, -hl + 1.6, 0.78],
      [hw - 1.6, 0, -hl + 1.6, 0.82],
    ],
    [hw, hl]
  );

  return (
    <Canvas
      shadows={{ type: THREE.PCFSoftShadowMap }}
      dpr={[1, 1.75]}
      camera={{ fov: 40, near: 0.5, far: 300, position: [24, 16, 28] }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.04,
      }}
    >
      <color
        attach="background"
        args={[viewMode === "2d" ? "#0f1e2e" : "#d9e7f2"]}
      />
      {viewMode === "3d" && (
        <>
          <Sky
            distance={450000}
            sunPosition={[sunX, sunY, sunZ]}
            turbidity={isGoldenHour ? 6.5 : 3.4}
            rayleigh={isGoldenHour ? 2.1 : 1.15}
          />
          <fog attach="fog" args={["#d9e7f2", 75, 185]} />
        </>
      )}

      <hemisphereLight
        args={[isGoldenHour ? "#ffe8cc" : "#f2f8ff", "#6e5d4b", 0.88]}
      />
      <directionalLight
        position={[sunX, sunY, sunZ]}
        color={isGoldenHour ? "#ffd9a8" : "#fff9ef"}
        intensity={2.1}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={4}
        shadow-camera-far={140}
        shadow-camera-left={-42}
        shadow-camera-right={42}
        shadow-camera-top={42}
        shadow-camera-bottom={-42}
        shadow-bias={-0.0004}
      />

      {/* Surrounding savanna / neighborhood terrain */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[220, 220]} />
        <meshStandardMaterial
          color={viewMode === "2d" ? "#132638" : "#8fa174"}
          roughness={0.96}
        />
      </mesh>

      {/* Textured Plot Lawn */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <planeGeometry args={[widthM, lengthM]} />
        <meshStandardMaterial
          map={viewMode === "3d" ? textures?.grass ?? null : null}
          color={viewMode === "2d" ? "#1d3850" : "#6c9159"}
          roughness={0.92}
        />
      </mesh>

      {/* Asphalt & Tarmac Front Road with Concrete Kerbs */}
      <group position={[0, 0, hl + 3.6]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
          <planeGeometry args={[160, 6.4]} />
          <meshStandardMaterial color="#374151" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.08, -3.2]} receiveShadow>
          <boxGeometry args={[160, 0.16, 0.24]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
          <planeGeometry args={[160, 0.18]} />
          <meshBasicMaterial color="#fbbf24" />
        </mesh>
      </group>

      {/* Interlocking Paver Driveway Forecourt */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.025, hl - 3.5]}
        receiveShadow
      >
        <planeGeometry args={[Math.min(widthM - 3.4, 11.8), 6.6]} />
        <meshStandardMaterial
          map={textures?.pavers ?? null}
          color="#cbd5e1"
          roughness={0.85}
        />
      </mesh>

      {/* Architectural Perimeter Fence & Gate */}
      {viewMode === "3d" && (
        <ArchitecturalPerimeter widthM={widthM} lengthM={lengthM} />
      )}

      {/* Grounded Ambient Occlusion Contact Shadows */}
      {viewMode === "3d" && (
        <ContactShadows
          position={[0, 0.03, 0]}
          opacity={0.42}
          scale={Math.max(widthM, lengthM) * 1.4}
          blur={2.1}
          far={18}
        />
      )}

      {/* Survey Boundary & Corner Beacons */}
      <Line points={boundaryPoints} color="#fbbf24" lineWidth={2.5} />
      {[
        [-hw, 0.25, -hl],
        [hw, 0.25, -hl],
        [hw, 0.25, hl],
        [-hw, 0.25, hl],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]}>
          <cylinderGeometry args={[0.18, 0.22, 0.5, 12]} />
          <meshStandardMaterial color="#fbbf24" roughness={0.4} />
        </mesh>
      ))}

      {/* Buildable Setback Envelope */}
      {showSetbacks && (
        <Line
          points={setbackPoints}
          color="#38bdf8"
          lineWidth={2}
          dashed
          dashSize={0.9}
          gapSize={0.55}
        />
      )}

      {/* Clean Dimension Tags */}
      <Html position={[0, 0.5, -hl - 1.5]} center zIndexRange={[10, 0]}>
        <div className="pointer-events-none select-none rounded-full bg-brand-navy/90 px-2.5 py-0.5 text-[11px] font-bold text-amber-300 shadow-sm whitespace-nowrap">
          Plot Width: {widthM}m
        </div>
      </Html>
      <Html position={[hw + 2.0, 0.5, 0]} center zIndexRange={[10, 0]}>
        <div className="pointer-events-none select-none rounded-full bg-brand-navy/90 px-2.5 py-0.5 text-[11px] font-bold text-amber-300 shadow-sm whitespace-nowrap">
          Plot Depth: {lengthM}m
        </div>
      </Html>

      {/* Realistic Resizable 3D Building */}
      <RealisticBuilding
        preset={preset}
        w={houseWidthM}
        d={houseDepthM}
        floors={floors}
        plotL={lengthM}
      />

      {/* Realistic Parked Vehicles */}
      <RealisticParkedVehicles
        count={preset.parkingBays}
        plotW={widthM}
        plotL={lengthM}
      />

      {/* Organic Botanical Trees */}
      {viewMode === "3d" &&
        treePositions.map(([x, y, z, s], idx) => (
          <OrganicTree key={idx} position={[x, y, z]} scale={s} />
        ))}

      <CameraRig
        widthM={widthM}
        lengthM={lengthM}
        viewMode={viewMode}
        resetTrigger={resetTrigger}
      />
    </Canvas>
  );
}
