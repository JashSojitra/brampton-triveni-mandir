// Shape of the land: pure functions shared by the ground mesh, the water and the player.
// x runs west → east, z runs north → south. Brampton is the west bank, Guyana the east.

export type Pt = [number, number];

type River = { pts: Pt[]; w: [number, number] };

// The three rivers and the single river they become after the sangam.
export const RIVERS: Record<"ganga" | "yamuna" | "saraswati" | "merged", River> = {
  ganga: { pts: [[-18, -52], [-11, -30], [-5, -14], [-1.2, -6], [0, -3.5]], w: [1.7, 2.1] },
  yamuna: { pts: [[0, -54], [0.9, -30], [0.6, -14], [0.2, -6], [0, -3.5]], w: [1.5, 1.9] },
  saraswati: { pts: [[18, -52], [11, -30], [5, -14], [1.2, -6], [0, -3.5]], w: [1.4, 1.8] },
  merged: { pts: [[0, -3.5], [0.3, 6], [0.9, 20], [1.8, 34], [3, 56]], w: [3.4, 4.2] },
};

export const SANGAM: Pt = [0, -3.5];
export const WATER_Y = -0.12;
export const BRIDGE = { z: 6, half: 6.8, width: 2.6 };

function segDist(px: number, pz: number, a: Pt, b: Pt) {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (pz - a[1]) * dz) / (dx * dx + dz * dz)));
  return { d: Math.hypot(px - (a[0] + dx * t), pz - (a[1] + dz * t)), t };
}

/** How far a point is from a river's edge (negative = in the water). */
function riverEdge(x: number, z: number, r: River) {
  let best = Infinity;
  const n = r.pts.length - 1;
  for (let i = 0; i < n; i++) {
    const { d, t } = segDist(x, z, r.pts[i], r.pts[i + 1]);
    const along = (i + t) / n;
    const w = r.w[0] + (r.w[1] - r.w[0]) * along;
    best = Math.min(best, d - w);
  }
  return best;
}

export function waterEdge(x: number, z: number) {
  return Math.min(riverEdge(x, z, RIVERS.ganga), riverEdge(x, z, RIVERS.yamuna), riverEdge(x, z, RIVERS.saraswati), riverEdge(x, z, RIVERS.merged));
}

// Flat areas: plazas, courtyards and building footprints.
const FLATS: { c: Pt; r: number; h: number }[] = [
  { c: [-20, 2.5], r: 10, h: 0.3 }, // Brampton plaza
  { c: [-20, -7], r: 8, h: 0.3 }, // mandir grounds
  { c: [-30, -3], r: 6, h: 0.3 },
  { c: [-12, 0], r: 6.5, h: 0.3 },
  { c: [-24, 13], r: 5, h: 0.3 },
  { c: [18, -2], r: 10, h: 0.35 }, // ashram courtyard
  { c: [26, -6], r: 6, h: 0.35 }, // murti
];

export const PATHS: { a: Pt; b: Pt; w: number }[] = [
  { a: [-20, 20], b: [-20, 3], w: 2.4 },
  { a: [-20, 3], b: [-30, 3.5], w: 2 },
  { a: [-20, 3], b: [-10.5, 6], w: 2 },
  { a: [-20, 3], b: [-31, -5], w: 1.7 },
  { a: [-20, 3], b: [-11.5, -2.5], w: 1.7 },
  { a: [-20, 12.6], b: [-23.5, 13], w: 1.6 },
  { a: [-12, 6], b: [-BRIDGE.half, BRIDGE.z], w: 2.6 },
  { a: [BRIDGE.half, BRIDGE.z], b: [16, 1.5], w: 2.6 },
  { a: [18, 0], b: [25.5, -1.5], w: 2 },
];

export function pathDist(x: number, z: number) {
  let best = Infinity;
  for (const p of PATHS) best = Math.min(best, segDist(x, z, p.a, p.b).d - p.w / 2);
  return best;
}

const smooth = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Ground height at a point, before water. */
export function groundHeight(x: number, z: number) {
  // rolling meadow
  let h = 0.45 + 0.35 * Math.sin(x * 0.11 + 1.3) * Math.cos(z * 0.09) + 0.22 * Math.sin(x * 0.05 - z * 0.07) + 0.08 * Math.sin(x * 0.4) * Math.sin(z * 0.37);
  // hills rising at the edges frame the scene
  const r = Math.hypot(x * 0.85, z);
  h += smooth(40, 70, r) * 9 * (0.7 + 0.3 * Math.sin(Math.atan2(z, x) * 5));
  // plazas and building pads are level
  for (const f of FLATS) {
    const k = 1 - smooth(f.r * 0.7, f.r, Math.hypot(x - f.c[0], z - f.c[1]));
    h = h + (f.h - h) * k;
  }
  // paths sit slightly into the grass
  h -= (1 - smooth(-0.4, 0.6, pathDist(x, z))) * 0.04;
  // river banks fall away into the water
  const e = waterEdge(x, z);
  const bank = smooth(-1.2, 2.4, e);
  h = -0.7 + (h + 0.7) * bank;
  return h;
}

export function inWater(x: number, z: number) {
  return waterEdge(x, z) < 0.15;
}

export function onBridge(x: number, z: number) {
  return Math.abs(z - BRIDGE.z) < BRIDGE.width / 2 + 0.3 && Math.abs(x - 0.3) < BRIDGE.half;
}

export function bridgeHeight(x: number) {
  const t = (x - 0.3 + BRIDGE.half) / (BRIDGE.half * 2);
  return 0.35 + Math.sin(Math.max(0, Math.min(1, t)) * Math.PI) * 1.1;
}

/** Where something standing at (x, z) rests, bridge included. */
export function standHeight(x: number, z: number) {
  if (onBridge(x, z)) return Math.max(bridgeHeight(x), groundHeight(x, z));
  return groundHeight(x, z);
}
