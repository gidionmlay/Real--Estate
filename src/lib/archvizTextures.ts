import * as THREE from "three";

type TextureBundle = {
  plaster: THREE.CanvasTexture;
  wood: THREE.CanvasTexture;
  roof: THREE.CanvasTexture;
  pavers: THREE.CanvasTexture;
  grass: THREE.CanvasTexture;
};

let cachedBundle: TextureBundle | null = null;

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  return [canvas, ctx];
}

function wrapRepeat(tex: THREE.CanvasTexture, rx: number, ry: number): THREE.CanvasTexture {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates realistic tileable architectural textures in-memory on the client
 * (fine mineral stucco, warm cedar slats, dark roof tiles, interlocking pavers, and natural lawn).
 */
export function getArchvizTextures(): TextureBundle | null {
  if (typeof document === "undefined") return null;
  if (cachedBundle) return cachedBundle;

  // 1. Warm architectural mineral stucco
  const [pCanvas, pCtx] = makeCanvas(256, 256);
  pCtx.fillStyle = "#f4f1ea";
  pCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4200; i++) {
    const x = (i * 73) % 256;
    const y = (i * 137) % 256;
    const shade = 232 + ((i * 19) % 20);
    pCtx.fillStyle = `rgb(${shade},${shade - 3},${shade - 8})`;
    pCtx.fillRect(x, y, 2, 2);
  }
  const plaster = wrapRepeat(new THREE.CanvasTexture(pCanvas), 3, 2);

  // 2. Horizontal natural cedar timber slats
  const [wCanvas, wCtx] = makeCanvas(256, 256);
  wCtx.fillStyle = "#9b643b";
  wCtx.fillRect(0, 0, 256, 256);
  const plankCount = 12;
  const plankH = 256 / plankCount;
  for (let p = 0; p < plankCount; p++) {
    const y = p * plankH;
    const toneOffset = ((p * 17) % 18) - 9;
    wCtx.fillStyle = `rgb(${156 + toneOffset},${100 + Math.round(toneOffset * 0.7)},${58 + Math.round(toneOffset * 0.5)})`;
    wCtx.fillRect(0, y, 256, plankH - 2);
    // Fine grain streaks
    wCtx.fillStyle = "rgba(60,30,12,0.14)";
    wCtx.fillRect(0, y + plankH * 0.45, 256, 1);
    // Shadow groove between slats
    wCtx.fillStyle = "#3d2210";
    wCtx.fillRect(0, y + plankH - 2, 256, 2);
  }
  const wood = wrapRepeat(new THREE.CanvasTexture(wCanvas), 2, 2);

  // 3. Dark charcoal architectural roof tiles / standing seam
  const [rCanvas, rCtx] = makeCanvas(256, 256);
  rCtx.fillStyle = "#26313d";
  rCtx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 16; row++) {
    const y = row * 16;
    rCtx.fillStyle = row % 2 === 0 ? "#2a3644" : "#222c38";
    rCtx.fillRect(0, y, 256, 14);
    rCtx.fillStyle = "#161d26";
    rCtx.fillRect(0, y + 14, 256, 2);
    for (let col = 0; col < 8; col++) {
      const x = col * 32 + (row % 2 === 0 ? 0 : 16);
      rCtx.fillRect(x % 256, y, 2, 16);
    }
  }
  const roof = wrapRepeat(new THREE.CanvasTexture(rCanvas), 4, 4);

  // 4. Interlocking stone driveway pavers
  const [dCanvas, dCtx] = makeCanvas(256, 256);
  dCtx.fillStyle = "#9aa3ad";
  dCtx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 4; col++) {
      const x = col * 64 + (row % 2 === 0 ? 0 : 32);
      const y = row * 32;
      const v = 166 + ((row * 7 + col * 13) % 22);
      dCtx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
      dCtx.fillRect((x + 2) % 256, y + 2, 60, 28);
      dCtx.strokeStyle = "#6c7580";
      dCtx.lineWidth = 2;
      dCtx.strokeRect((x + 2) % 256, y + 2, 60, 28);
    }
  }
  const pavers = wrapRepeat(new THREE.CanvasTexture(dCanvas), 5, 5);

  // 5. Lush manicured lawn grass
  const [gCanvas, gCtx] = makeCanvas(256, 256);
  gCtx.fillStyle = "#4f7742";
  gCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 6000; i++) {
    const x = (i * 97) % 256;
    const y = (i * 53) % 256;
    const g = 106 + ((i * 23) % 34);
    gCtx.fillStyle = `rgb(${Math.round(g * 0.64)},${g},${Math.round(g * 0.52)})`;
    gCtx.fillRect(x, y, 2, 3);
  }
  const grass = wrapRepeat(new THREE.CanvasTexture(gCanvas), 8, 8);

  cachedBundle = { plaster, wood, roof, pavers, grass };
  return cachedBundle;
}
