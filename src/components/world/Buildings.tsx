"use client";

import { useMemo, useRef } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { Crenellation, Flag, M, Mural, Shikhara } from "./parts";

/** Text drawn onto a canvas, for signs that read in 3D without loading a font. */
export function useSign(text: string, opts: { bg?: string; fg?: string; w?: number; h?: number; size?: number } = {}) {
  const { bg = "#3b2a22", fg = "#f3dc8c", w = 1024, h = 256, size = 110 } = opts;
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d")!;
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#e6bc2e";
    g.lineWidth = 10;
    g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = fg;
    g.font = `800 ${size}px Fraunces, Georgia, serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, w / 2, h / 2 + 6);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [text, bg, fg, w, h, size]);
}

/** A flat wall with a row of arched openings cut through it, bevelled so edges catch the light. */
function ArchWall({ w, h, n, aw, ah, depth = 0.18, sill = 0, mat = M.ivory }: { w: number; h: number; n: number; aw: number; ah: number; depth?: number; sill?: number; mat?: THREE.Material }) {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, 0);
    s.lineTo(w / 2, 0);
    s.lineTo(w / 2, h);
    s.lineTo(-w / 2, h);
    s.closePath();
    const gap = w / n;
    for (let i = 0; i < n; i++) {
      const cx = -w / 2 + gap * (i + 0.5);
      const r = aw / 2;
      const p = new THREE.Path();
      p.moveTo(cx - r, sill);
      p.lineTo(cx - r, ah - r);
      // a gently pointed (Mughal-style) arch
      p.quadraticCurveTo(cx - r, ah - r * 0.1, cx, ah + r * 0.25);
      p.quadraticCurveTo(cx + r, ah - r * 0.1, cx + r, ah - r);
      p.lineTo(cx + r, sill);
      p.closePath();
      s.holes.push(p);
    }
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 2, curveSegments: 16 });
    g.translate(0, 0, -depth / 2);
    return g;
  }, [w, h, n, aw, ah, depth, sill]);
  return <mesh geometry={geo} material={mat} castShadow receiveShadow />;
}

/** A turned pillar: base, fluted shaft, capital. */
export function Pillar({ h, r = 0.09, position, mat = M.ivory }: { h: number; r?: number; position: [number, number, number]; mat?: THREE.Material }) {
  const geo = useMemo(() => {
    const pts = [
      [r * 1.7, 0],
      [r * 1.7, h * 0.05],
      [r * 1.3, h * 0.08],
      [r * 1.05, h * 0.12],
      [r, h * 0.5],
      [r * 0.92, h * 0.86],
      [r * 1.25, h * 0.9],
      [r * 1.1, h * 0.93],
      [r * 1.6, h * 0.97],
      [r * 1.6, h],
      [0.001, h],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry([new THREE.Vector2(0.001, 0), ...pts], 20);
  }, [h, r]);
  return <mesh geometry={geo} material={mat} position={position} castShadow />;
}

/** A horizontal moulding band running round a block. */
export function Band({ w, d, y, t = 0.06, out = 0.05, mat = M.ivory }: { w: number; d: number; y: number; t?: number; out?: number; mat?: THREE.Material }) {
  return (
    <RoundedBox args={[w + out * 2, t, d + out * 2]} radius={t / 2.2} smoothness={3} position-y={y} material={mat} castShadow receiveShadow />
  );
}

/** A tall pointed window recess with a gold frame, glowing softly from inside. */
function Window({ position, rotation = [0, 0, 0], w = 0.32, h = 0.7 }: { position: [number, number, number]; rotation?: [number, number, number]; w?: number; h?: number }) {
  const { frame, pane } = useMemo(() => {
    const r = w / 2;
    const outline = (k: number) => {
      const s = new THREE.Shape();
      const rr = r * k;
      s.moveTo(-rr, 0);
      s.lineTo(-rr, h - rr);
      s.quadraticCurveTo(-rr, h - rr * 0.1 + (k - 1) * r, 0, h + rr * 0.3);
      s.quadraticCurveTo(rr, h - rr * 0.1 + (k - 1) * r, rr, h - rr);
      s.lineTo(rr, 0);
      s.closePath();
      return s;
    };
    const f = outline(1.25);
    f.holes.push(outline(1) as unknown as THREE.Path);
    return {
      frame: new THREE.ExtrudeGeometry(f, { depth: 0.03, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 1, curveSegments: 12 }),
      pane: new THREE.ShapeGeometry(outline(1), 12),
    };
  }, [w, h]);
  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={pane}>
        <meshStandardMaterial color="#5b3a26" emissive="#ffb347" emissiveIntensity={0.55} roughness={0.4} />
      </mesh>
      <mesh geometry={frame} material={M.gold} />
    </group>
  );
}

/** Deepastambha: the tall lamp pillar that stands before many mandirs. */
function Deepastambha({ position }: { position: [number, number, number] }) {
  const geo = useMemo(() => {
    const pts: THREE.Vector2[] = [new THREE.Vector2(0.001, 0)];
    pts.push(new THREE.Vector2(0.32, 0), new THREE.Vector2(0.32, 0.18), new THREE.Vector2(0.2, 0.26));
    for (let i = 0; i < 7; i++) {
      const y = 0.4 + i * 0.36;
      pts.push(new THREE.Vector2(0.11, y), new THREE.Vector2(0.2, y + 0.06), new THREE.Vector2(0.11, y + 0.14));
    }
    pts.push(new THREE.Vector2(0.11, 3.0), new THREE.Vector2(0.22, 3.1), new THREE.Vector2(0.001, 3.12));
    return new THREE.LatheGeometry(pts, 24);
  }, []);
  return (
    <group position={position}>
      <mesh geometry={geo} material={M.stone} castShadow />
      {Array.from({ length: 7 }).map((_, i) => (
        <group key={i} position-y={0.47 + i * 0.36}>
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <mesh key={k} material={M.glow} position={[Math.cos((k / 6) * Math.PI * 2 + i) * 0.21, 0.03, Math.sin((k / 6) * Math.PI * 2 + i) * 0.21]}>
              <sphereGeometry args={[0.028, 8, 6]} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh material={M.glow} position-y={3.24}>
        <sphereGeometry args={[0.07, 12, 10]} />
      </mesh>
    </group>
  );
}

/* Brampton Triveni Mandir, after the real building: a white crenellated block with
   three shikharas, a lower wing with two small ones, murals on its walls, a garden front. */
export function TriveniMandir(props: ThreeElements["group"]) {
  return (
    <group {...props}>
      <group scale={1.55}>
        {/* plinth, steps and the garden wall */}
        <RoundedBox args={[8.4, 0.22, 5.8]} radius={0.06} smoothness={3} position={[-0.4, 0.05, 0.2]} material={M.stone} receiveShadow />
        {[0, 1, 2].map((i) => (
          <RoundedBox key={i} args={[2.4 - i * 0.24, 0.1, 0.36]} radius={0.03} smoothness={2} material={M.stone} position={[0.3, 0.12 + i * 0.09, 2.95 - i * 0.24]} receiveShadow castShadow />
        ))}
        {[-1, 1].map((d) => (
          <RoundedBox key={d} args={[0.16, 0.42, 0.9]} radius={0.04} smoothness={2} material={M.terra} position={[0.3 + d * 1.28, 0.36, 2.75]} castShadow />
        ))}

        {/* main block */}
        <RoundedBox args={[5, 2.2, 3.6]} radius={0.05} smoothness={3} position-y={1.26} material={M.ivory} castShadow receiveShadow />
        <Band w={5} d={3.6} y={0.24} t={0.1} out={0.06} mat={M.terra} />
        <Band w={5} d={3.6} y={2.0} t={0.05} out={0.04} mat={M.gold} />
        <Band w={5} d={3.6} y={2.38} t={0.1} out={0.08} />
        <Crenellation w={5.16} d={3.76} y={2.5} />
        {/* pilasters on the corners and between bays */}
        {[-2.5, -0.9, 1.5, 2.5].map((x) => (
          <RoundedBox key={x} args={[0.16, 2.1, 0.06]} radius={0.025} smoothness={2} position={[x, 1.26, 1.82]} material={M.stone} />
        ))}

        <Mural src="/img/approach/mural-lakshmi.webp" w={0.95} h={1.1} position={[0.3, 1.5, 1.83]} />
        <Mural src="/img/approach/mural-ganesh.webp" w={0.42} h={0.78} position={[-1.55, 1.5, 1.83]} />
        <Mural src="/img/approach/mural-sign.webp" w={0.9} h={0.24} position={[0.3, 0.72, 1.83]} />
        <Mural src="/img/approach/mural-hanuman.webp" w={0.3} h={0.86} position={[2.53, 1.5, 0.6]} rotation={[0, Math.PI / 2, 0]} />
        {/* side windows */}
        {[-0.7, -1.5].map((z) => (
          <Window key={z} position={[2.52, 0.95, z]} rotation={[0, Math.PI / 2, 0]} />
        ))}
        {[-1.6, -0.6, 0.6, 1.6].map((x) => (
          <Window key={x} position={[x, 0.95, -1.82]} rotation={[0, Math.PI, 0]} />
        ))}
        {/* entrance with a carved torana arch */}
        <group position={[-2.1, 0, 1.83]}>
          <Window position={[0, 0.26, 0.005]} w={0.42} h={0.62} />
          <RoundedBox args={[0.7, 0.07, 0.14]} radius={0.03} smoothness={2} position={[0, 1.06, 0.04]} material={M.gold} />
        </group>

        <Shikhara h={2.7} r={0.78} position={[0.3, 2.44, -0.1]} cluster={4} />
        <Shikhara h={1.9} r={0.56} position={[-1.45, 2.44, -0.1]} cluster={4} />
        <Shikhara h={1.9} r={0.56} position={[2.0, 2.44, -0.1]} cluster={4} />
        <Flag position={[0.3, 5.75, -0.1]} />
        <Flag position={[-1.45, 4.85, -0.1]} />
        <Flag position={[2.0, 4.85, -0.1]} />

        {/* lower wing */}
        <group position={[-3.3, 0, 0.3]}>
          <RoundedBox args={[1.6, 1.6, 3]} radius={0.04} smoothness={3} position-y={0.96} material={M.ivory} castShadow receiveShadow />
          <Band w={1.6} d={3} y={0.24} t={0.1} out={0.05} mat={M.terra} />
          <Band w={1.6} d={3} y={1.76} t={0.08} out={0.06} />
          <Crenellation w={1.72} d={3.12} y={1.86} />
          {[0.6, -0.4].map((z) => (
            <Window key={z} position={[-0.81, 0.62, z]} rotation={[0, -Math.PI / 2, 0]} w={0.26} h={0.55} />
          ))}
          <Shikhara h={0.95} r={0.3} position={[0.25, 1.8, 1.0]} />
          <Shikhara h={0.95} r={0.3} position={[-0.35, 1.8, 1.0]} />
        </group>

        <Deepastambha position={[-1.25, 0.16, 3.0]} />
        <Deepastambha position={[1.85, 0.16, 3.0]} />
      </group>
    </group>
  );
}

/* Badrinaath Ashram, Spring Garden, Guyana. A placeholder until real photos arrive:
   a raised Caribbean-Hindu mandir with an arched verandah, a saffron band and one tall shikhara. */
export function Ashram(props: ThreeElements["group"]) {
  const sign = useSign("BADRINAATH ASHRAM", { size: 92 });
  return (
    <group {...props}>
      <group scale={1.45}>
        {/* raised base and steps */}
        <RoundedBox args={[5.6, 0.62, 4.6]} radius={0.06} smoothness={3} position-y={0.31} material={M.terra} castShadow receiveShadow />
        <Band w={5.6} d={4.6} y={0.64} t={0.06} out={0.04} mat={M.stone} />
        {[0, 1, 2, 3].map((i) => (
          <RoundedBox key={i} args={[1.9, 0.15, 0.32]} radius={0.03} smoothness={2} material={M.terra} position={[0, 0.08 + i * 0.155, 2.75 - i * 0.24]} castShadow receiveShadow />
        ))}
        {/* sanctum */}
        <RoundedBox args={[4.4, 1.9, 2.8]} radius={0.05} smoothness={3} position={[0, 1.6, -0.5]} material={M.ivory} castShadow receiveShadow />
        <Band w={4.4} d={2.8} y={2.48} t={0.2} out={0.06} mat={M.saffron} />
        <group position={[0, 0, -0.5]}>
          {[-1.4, 1.4].map((z) => (
            <Window key={z} position={[2.22, 1.0, z * 0.6]} rotation={[0, Math.PI / 2, 0]} />
          ))}
        </group>
        {/* verandah: arched front, roof slab, pillars behind each pier */}
        <group position={[0, 0.65, 2.0]}>
          <ArchWall w={4.6} h={1.8} n={5} aw={0.62} ah={1.3} depth={0.16} />
          <Band w={4.6} d={0.2} y={1.82} t={0.1} out={0.06} mat={M.saffron} />
        </group>
        <RoundedBox args={[4.7, 0.16, 1.5]} radius={0.05} smoothness={2} position={[0, 2.52, 1.35]} material={M.ivory} castShadow receiveShadow />
        {[-2.3, 2.3].map((x) => (
          <RoundedBox key={x} args={[0.16, 1.8, 1.4]} radius={0.04} smoothness={2} position={[x, 1.55, 1.35]} material={M.ivory} castShadow />
        ))}
        {[-1.38, -0.46, 0.46, 1.38].map((x) => (
          <Pillar key={x} h={1.8} r={0.07} position={[x, 0.65, 1.0]} />
        ))}
        <mesh position={[0, 2.92, 2.12]}>
          <planeGeometry args={[2.6, 0.65]} />
          <meshBasicMaterial map={sign} toneMapped={false} />
        </mesh>
        <Window position={[0, 0.66, 0.92]} w={0.5} h={0.95} />

        <Shikhara h={3.1} r={0.88} position={[0, 2.58, -0.6]} cluster={4} />
        <Flag position={[0, 6.35, -0.6]} color="#c2332b" scale={1.4} />
        {/* two corner chhatris */}
        {[-1.85, 1.85].map((x) => (
          <group key={x} position={[x, 2.6, -1.5]}>
            {[0, 1, 2, 3].map((k) => (
              <Pillar key={k} h={0.62} r={0.03} position={[Math.cos((k * Math.PI) / 2 + 0.78) * 0.26, 0, Math.sin((k * Math.PI) / 2 + 0.78) * 0.26]} />
            ))}
            <mesh material={M.saffron} position-y={0.66} castShadow>
              <sphereGeometry args={[0.38, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
            </mesh>
            <mesh material={M.gold} position-y={1.1}>
              <coneGeometry args={[0.05, 0.26, 12]} />
            </mesh>
          </group>
        ))}
        {/* jhandi flags: the bamboo prayer flags of Guyanese mandirs */}
        {[
          [-2.75, 2.2, "#c2332b", 3.4],
          [-3.05, 1.5, "#e6bc2e", 3.0],
          [2.8, 2.1, "#e8812e", 3.6],
          [3.1, 1.3, "#fdfaf1", 2.8],
          [-2.6, 0.7, "#3e94b8", 3.2],
        ].map(([x, z, c, h], i) => (
          <group key={i} position={[x as number, 0, z as number]}>
            <mesh material={M.wood} position-y={(h as number) / 2}>
              <cylinderGeometry args={[0.025, 0.035, h as number, 8]} />
            </mesh>
            <JhandiFlag color={c as string} y={(h as number) - 0.3} />
          </group>
        ))}
      </group>
    </group>
  );
}

function JhandiFlag({ color, y }: { color: string; y: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const geo = useMemo(() => new THREE.PlaneGeometry(0.55, 0.5, 10, 4).translate(0.29, 0, 0), []);
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array), [geo]);
  useFrame((s) => {
    if (!ref.current) return;
    const p = ref.current.geometry.attributes.position as THREE.BufferAttribute;
    const t = s.clock.elapsedTime * 3 + color.length;
    for (let i = 0; i < p.count; i++) {
      const x = base[i * 3];
      p.setZ(i, Math.sin(x * 8 - t) * 0.06 * x * 2);
    }
    p.needsUpdate = true;
  });
  return (
    <mesh ref={ref} geometry={geo} position-y={y}>
      <meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={0.8} />
    </mesh>
  );
}

/* ---------- Bhagwan Shiva ---------- */

function useTigerSkin() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const g = c.getContext("2d")!;
    g.fillStyle = "#e08a2c";
    g.fillRect(0, 0, 512, 256);
    // pale belly fur along the hem
    const grad = g.createLinearGradient(0, 200, 0, 256);
    grad.addColorStop(0, "rgba(255,240,210,0)");
    grad.addColorStop(1, "rgba(255,240,210,0.8)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 256);
    g.fillStyle = "#2a1a12";
    let seed = 7;
    const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 26; i++) {
      const x = (i / 26) * 512 + r() * 10;
      const y0 = r() * 60;
      g.beginPath();
      g.moveTo(x, y0);
      g.bezierCurveTo(x + 14, y0 + 50, x - 12, y0 + 110, x + 6, y0 + 150 + r() * 60);
      g.bezierCurveTo(x + 2, y0 + 110, x + 22, y0 + 50, x + 9, y0);
      g.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.anisotropy = 8;
    return t;
  }, []);
}

/** Lathe a profile, then squash it front-to-back so it reads as a body rather than a vase. */
function bodyGeo(profile: [number, number][], depth = 0.72, segs = 40) {
  const g = new THREE.LatheGeometry(
    profile.map(([r, y]) => new THREE.Vector2(r, y)),
    segs,
  );
  g.scale(1, 1, depth);
  g.computeVertexNormals();
  return g;
}

function limb(len: number, r0: number, r1: number) {
  // a tapered capsule along -Y, pivoting at the top
  const pts: THREE.Vector2[] = [];
  const n = 18;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const r = r0 + (r1 - r0) * t;
    const cap = Math.sin(Math.min(1, Math.min(t, 1 - t) * 6) * (Math.PI / 2));
    pts.push(new THREE.Vector2(Math.max(0.001, r * (0.55 + 0.45 * cap) * (1 + 0.08 * Math.sin(t * Math.PI))), -t * len));
  }
  return new THREE.LatheGeometry(pts, 24);
}

/* The 50 ft Bhagwan Shiva murti, as in the photos: blue form, tiger-skin robe,
   right hand raised in blessing, left hand on the trishul with its damaru,
   a serpent round his neck, rudraksha, the crescent moon in his jata. */
export function ShivaMurti(props: ThreeElements["group"]) {
  const blue = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#3d78cf", roughness: 0.38, metalness: 0.05, clearcoat: 0.5, clearcoatRoughness: 0.35 }), []);
  const tiger = useTigerSkin();
  const robe = useMemo(() => new THREE.MeshStandardMaterial({ map: tiger, roughness: 0.75 }), [tiger]);
  const hair = useMemo(() => new THREE.MeshStandardMaterial({ color: "#26222e", roughness: 0.75 }), []);
  const snake = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3f6b34", roughness: 0.45, metalness: 0.1 }), []);
  const bead = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6b3a22", roughness: 0.6 }), []);
  const white = useMemo(() => new THREE.MeshStandardMaterial({ color: "#fbf7ec", roughness: 0.5 }), []);
  const petal = useMemo(() => new THREE.MeshStandardMaterial({ color: "#f7c6cf", roughness: 0.5, emissive: "#e8899b", emissiveIntensity: 0.12 }), []);
  const halo = useRef<THREE.Mesh>(null);
  useFrame((s) => {
    if (halo.current) (halo.current.material as THREE.MeshBasicMaterial).opacity = 0.45 + Math.sin(s.clock.elapsedTime * 1.4) * 0.12;
  });

  const geos = useMemo(() => {
    const pedestal = new THREE.LatheGeometry(
      [
        [0.001, 0], [3.4, 0], [3.4, 0.3], [3.15, 0.38], [3.15, 1.1], [3.35, 1.2], [3.35, 1.36], [2.6, 1.42], [2.5, 1.9], [2.65, 2.0], [0.001, 2.0],
      ].map(([x, y]) => new THREE.Vector2(x, y)),
      8,
    );
    const torso = bodyGeo(
      [
        [0.001, 0], [1.05, 0], [1.08, 0.4], [1.0, 0.9], [1.05, 1.4], [1.28, 2.0], [1.42, 2.5], [1.45, 2.8], [1.25, 3.15], [0.75, 3.35], [0.42, 3.45], [0.001, 3.46],
      ],
      0.68,
    );
    const skirt = bodyGeo(
      [
        [0.001, 0], [1.5, 0], [1.46, 0.5], [1.32, 1.6], [1.18, 2.6], [1.1, 3.3], [1.12, 3.5], [0.001, 3.5],
      ],
      0.78,
    );
    const head = new THREE.SphereGeometry(0.72, 40, 32);
    {
      // gentle jaw and brow so the head is not a ball
      const p = head.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i);
        const z = p.getZ(i);
        const jaw = y < 0 ? 1 - Math.pow(-y / 0.72, 2) * 0.28 : 1;
        p.setX(i, p.getX(i) * jaw * 0.9);
        p.setZ(i, z * (z > 0 ? 1.02 : 0.95) * jaw);
        p.setY(i, y * 1.16);
      }
      head.computeVertexNormals();
    }
    const bun = new THREE.LatheGeometry(
      [[0.001, 0], [0.62, 0], [0.7, 0.2], [0.56, 0.55], [0.42, 0.8], [0.48, 1.0], [0.3, 1.25], [0.12, 1.4], [0.001, 1.42]].map(([x, y]) => new THREE.Vector2(x, y)),
      32,
    );
    // serpent: coils once round the neck, then rises over the right shoulder with its hood
    const snakeCurve = new THREE.CatmullRomCurve3(
      [
        [-0.3, 0.1, -0.55], [-0.75, 0.0, 0.0], [-0.55, -0.1, 0.55], [0.0, -0.2, 0.72], [0.55, -0.1, 0.55], [0.8, 0.05, 0.1], [0.95, 0.35, 0.25], [0.95, 0.75, 0.45],
      ].map(([x, y, z]) => new THREE.Vector3(x, y, z)),
    );
    const snakeG = new THREE.TubeGeometry(snakeCurve, 80, 0.11, 12, false);
    const mala = new THREE.CatmullRomCurve3(
      Array.from({ length: 24 }, (_, i) => {
        const a = (i / 24) * Math.PI * 2;
        return new THREE.Vector3(Math.sin(a) * 0.95, -Math.cos(a) * 0.55 - 0.55 - Math.max(0, Math.cos(a)) * 0.9, Math.cos(a) * 0.45 + 0.3);
      }),
      true,
    );
    // trishul head: a single bevelled shape with three flame-like prongs
    const t = new THREE.Shape();
    t.moveTo(-0.12, 0);
    t.lineTo(-0.12, 0.35);
    t.bezierCurveTo(-0.55, 0.38, -0.85, 0.7, -0.78, 1.5);
    t.bezierCurveTo(-0.62, 1.05, -0.45, 0.78, -0.16, 0.72);
    t.lineTo(-0.1, 1.6);
    t.lineTo(0, 2.05);
    t.lineTo(0.1, 1.6);
    t.lineTo(0.16, 0.72);
    t.bezierCurveTo(0.45, 0.78, 0.62, 1.05, 0.78, 1.5);
    t.bezierCurveTo(0.85, 0.7, 0.55, 0.38, 0.12, 0.35);
    t.lineTo(0.12, 0);
    t.closePath();
    const trishul = new THREE.ExtrudeGeometry(t, { depth: 0.08, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3, curveSegments: 20 });
    trishul.translate(0, 0, -0.04);
    const damaru = new THREE.LatheGeometry(
      [[0.001, -0.5], [0.38, -0.5], [0.36, -0.42], [0.12, -0.04], [0.12, 0.04], [0.36, 0.42], [0.38, 0.5], [0.001, 0.5]].map(([x, y]) => new THREE.Vector2(x, y)),
      32,
    );
    // a lotus petal: a pointed teardrop, flattened
    const petal = new THREE.LatheGeometry(
      [[0.001, 0], [0.22, 0.12], [0.3, 0.35], [0.24, 0.62], [0.1, 0.85], [0.001, 0.95]].map(([x, y]) => new THREE.Vector2(x, y)),
      20,
    );
    petal.scale(1.3, 1, 0.32);
    const palm = new THREE.SphereGeometry(0.3, 24, 16);
    palm.scale(1, 1.25, 0.42);
    return { petal, pedestal, torso, skirt, head, bun, snakeG, mala, trishul, damaru, palm, upper: limb(1.7, 0.36, 0.3), fore: limb(1.6, 0.3, 0.22), leg: limb(1.5, 0.38, 0.3) };
  }, []);

  const beads = useMemo(() => geos.mala.getSpacedPoints(54), [geos.mala]);

  return (
    <group {...props}>
      <mesh geometry={geos.pedestal} material={M.terra} castShadow receiveShadow />
      <mesh material={M.gold} position-y={1.28}>
        <cylinderGeometry args={[3.38, 3.38, 0.06, 8]} />
      </mesh>
      {/* lotus petals round the top of the pedestal */}
      {Array.from({ length: 20 }).map((_, i) => {
        const a = (i / 20) * Math.PI * 2;
        return (
          <group key={i} position={[Math.cos(a) * 2.25, 1.95, Math.sin(a) * 2.25]} rotation={[0, -a - Math.PI / 2, 0]}>
            <mesh geometry={geos.petal} material={petal} rotation-x={0.55} castShadow />
          </group>
        );
      })}

      <group position-y={2.0}>
        {/* feet */}
        {[-0.48, 0.48].map((x) => (
          <mesh key={x} material={blue} position={[x, 0.16, 0.3]} scale={[0.34, 0.2, 0.62]} castShadow>
            <sphereGeometry args={[1, 24, 16]} />
          </mesh>
        ))}
        {[-0.45, 0.45].map((x) => (
          <mesh key={x} geometry={geos.leg} material={blue} position={[x, 1.75, 0]} castShadow />
        ))}
        {/* tiger-skin dhoti, with a gold sash at the waist */}
        <mesh geometry={geos.skirt} material={robe} position-y={1.4} castShadow receiveShadow />
        <mesh material={M.gold} position-y={4.88} rotation-x={Math.PI / 2} scale={[1, 0.8, 1]}>
          <torusGeometry args={[1.12, 0.09, 12, 48]} />
        </mesh>
        {/* torso */}
        <mesh geometry={geos.torso} material={blue} position-y={4.85} castShadow receiveShadow />
        {/* rudraksha mala */}
        <group position={[0, 8.0, 0]}>
          {beads.map((p, i) => (
            <mesh key={i} material={bead} position={p}>
              <sphereGeometry args={[0.075, 10, 8]} />
            </mesh>
          ))}
        </group>
        {/* neck, serpent */}
        <mesh material={blue} position={[0, 8.45, 0]}>
          <cylinderGeometry args={[0.38, 0.46, 0.55, 24]} />
        </mesh>
        <group position={[0, 8.35, 0]}>
          <mesh geometry={geos.snakeG} material={snake} castShadow />
          <mesh material={snake} position={[0.95, 0.95, 0.5]} rotation={[0.3, 0, 0]} scale={[0.34, 0.4, 0.12]}>
            <sphereGeometry args={[1, 20, 14]} />
          </mesh>
        </group>
        {/* head */}
        <group position={[0, 9.45, 0.05]}>
          <mesh geometry={geos.head} material={blue} castShadow />
          {/* closed, meditative eyes and the tripundra across the brow */}
          {[-0.24, 0.24].map((x) => (
            <mesh key={x} material={M.ink} position={[x, 0.08, 0.6]} rotation={[0.1, x * 0.6, Math.PI]}>
              <torusGeometry args={[0.1, 0.02, 6, 16, Math.PI]} />
            </mesh>
          ))}
          {[0.3, 0.38, 0.46].map((y) => (
            <mesh key={y} material={white} position={[0, y, 0.6 - (y - 0.3) * 0.25]} rotation-x={-0.25}>
              <boxGeometry args={[0.5, 0.025, 0.02]} />
            </mesh>
          ))}
          <mesh material={M.red} position={[0, 0.38, 0.6]}>
            <sphereGeometry args={[0.045, 12, 10]} />
          </mesh>
          <mesh material={blue} position={[0, -0.08, 0.66]} scale={[0.09, 0.16, 0.1]}>
            <sphereGeometry args={[1, 12, 10]} />
          </mesh>
          <mesh material={M.red} position={[0, -0.36, 0.58]} rotation-z={Math.PI}>
            <torusGeometry args={[0.1, 0.025, 6, 16, Math.PI]} />
          </mesh>
          {/* ears with gold kundals */}
          {[-1, 1].map((d) => (
            <group key={d} position={[d * 0.66, 0, 0]}>
              <mesh material={blue} scale={[0.08, 0.2, 0.13]}>
                <sphereGeometry args={[1, 12, 10]} />
              </mesh>
              <mesh material={M.gold} position-y={-0.3} rotation-y={Math.PI / 2}>
                <torusGeometry args={[0.1, 0.03, 8, 20]} />
              </mesh>
            </group>
          ))}
          {/* jata: coiled hair and a tall bun, with the crescent moon */}
          <mesh material={hair} position={[0, 0.25, -0.08]} scale={[0.98, 0.9, 1]}>
            <sphereGeometry args={[0.72, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
          </mesh>
          <mesh geometry={geos.bun} material={hair} position-y={0.7} castShadow />
          {[0.95, 1.25].map((y, i) => (
            <mesh key={y} material={M.gold} position-y={y} rotation-x={Math.PI / 2}>
              <torusGeometry args={[i ? 0.38 : 0.55, 0.035, 8, 32]} />
            </mesh>
          ))}
          <mesh material={white} position={[0.32, 1.25, 0.32]} rotation={[0, -0.6, 0.7]}>
            <torusGeometry args={[0.2, 0.05, 10, 24, Math.PI * 1.1]} />
          </mesh>
          {/* hair falling onto the shoulders */}
          {[-1, 1].map((d) => (
            <mesh key={d} material={hair} position={[d * 0.62, -0.75, -0.35]} rotation-z={d * 0.15} scale={[0.25, 0.75, 0.25]}>
              <sphereGeometry args={[1, 16, 12]} />
            </mesh>
          ))}
        </group>
        {/* aura behind the head */}
        <mesh ref={halo} position={[0, 9.75, -0.95]}>
          <ringGeometry args={[1.25, 1.95, 64]} />
          <meshBasicMaterial color={new THREE.Color("#ffd877").multiplyScalar(1.6)} transparent opacity={0.5} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>

        {/* shoulders */}
        {[-1, 1].map((d) => (
          <mesh key={d} material={blue} position={[d * 1.3, 7.9, 0]} scale={[0.5, 0.46, 0.44]} castShadow>
            <sphereGeometry args={[1, 24, 18]} />
          </mesh>
        ))}
        {/* right arm: upper arm down at the side, forearm raised, palm facing out in blessing (abhaya mudra) */}
        <group position={[1.42, 7.85, 0]} rotation-z={0.32}>
          <mesh geometry={geos.upper} material={blue} castShadow />
          <group position-y={-1.6} rotation={[-2.55, 0, 0.35]}>
            <mesh geometry={geos.fore} material={blue} castShadow />
            <mesh material={M.gold} position-y={-1.3} rotation-x={Math.PI / 2}>
              <torusGeometry args={[0.24, 0.05, 8, 24]} />
            </mesh>
            <mesh geometry={geos.palm} material={blue} position={[0, -1.82, 0]} rotation-x={0.35} castShadow />
          </group>
        </group>
        {/* left arm down, holding the trishul */}
        <group position={[-1.42, 7.85, 0]} rotation-z={-0.3}>
          <mesh geometry={geos.upper} material={blue} castShadow />
          <group position-y={-1.6} rotation={[-0.75, 0, -0.1]}>
            <mesh geometry={geos.fore} material={blue} castShadow />
            <mesh material={M.gold} position-y={-1.3} rotation-x={Math.PI / 2}>
              <torusGeometry args={[0.24, 0.05, 8, 24]} />
            </mesh>
            <mesh material={blue} position-y={-1.75} scale={[0.26, 0.3, 0.26]}>
              <sphereGeometry args={[1, 20, 14]} />
            </mesh>
          </group>
        </group>
        {/* trishul with damaru */}
        <group position={[-2.35, 0, 1.0]}>
          <mesh material={M.gold} position-y={6.2} castShadow>
            <cylinderGeometry args={[0.09, 0.11, 12.4, 16]} />
          </mesh>
          {[2, 6.4].map((y) => (
            <mesh key={y} material={M.gold} position-y={y}>
              <sphereGeometry args={[0.16, 16, 12]} />
            </mesh>
          ))}
          <mesh geometry={geos.trishul} material={M.gold} position-y={12.3} castShadow />
          <group position-y={11.6}>
            <mesh geometry={geos.damaru} material={M.terraDeep} rotation-z={Math.PI / 2} scale={0.75} />
            <mesh material={M.red} position={[0.15, -0.25, 0.1]} rotation-z={0.3}>
              <planeGeometry args={[0.18, 0.6]} />
            </mesh>
            {[-1, 1].map((d) => (
              <mesh key={d} material={M.gold} position={[d * 0.38, 0, 0]} rotation-y={Math.PI / 2}>
                <torusGeometry args={[0.28, 0.025, 8, 24]} />
              </mesh>
            ))}
          </group>
        </group>
      </group>
    </group>
  );
}
