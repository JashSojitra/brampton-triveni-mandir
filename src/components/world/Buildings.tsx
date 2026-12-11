"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { RoundedBox, useGLTF } from "@react-three/drei";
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

/** Black iron railing between stone posts, with an opening for the path. */
function Fence({ pts, gap }: { pts: [number, number][]; gap?: [number, number] }) {
  const pickets = useRef<THREE.InstancedMesh>(null);
  const { posts, bars, picks } = useMemo(() => {
    const posts: [number, number][] = [];
    const bars: { c: [number, number]; len: number; rot: number }[] = [];
    const picks: [number, number][] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i];
      const [bx, bz] = pts[i + 1];
      const len = Math.hypot(bx - ax, bz - az);
      const n = Math.max(1, Math.round(len / 1.3));
      for (let k = 0; k < n; k++) {
        const t0 = k / n;
        const t1 = (k + 1) / n;
        const p0: [number, number] = [ax + (bx - ax) * t0, az + (bz - az) * t0];
        const p1: [number, number] = [ax + (bx - ax) * t1, az + (bz - az) * t1];
        const mid: [number, number] = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
        const open = gap && Math.abs(az - bz) < 1e-6 && mid[0] > gap[0] && mid[0] < gap[1];
        posts.push(p0);
        if (open) continue;
        bars.push({ c: mid, len: len / n, rot: -Math.atan2(bz - az, bx - ax) });
        const m = Math.round((len / n) / 0.13);
        for (let j = 1; j < m; j++) picks.push([p0[0] + (p1[0] - p0[0]) * (j / m), p0[1] + (p1[1] - p0[1]) * (j / m)]);
      }
    }
    posts.push(pts[pts.length - 1]);
    return { posts, bars, picks };
  }, [pts, gap]);
  useEffect(() => {
    const o = new THREE.Object3D();
    picks.forEach(([x, z], i) => {
      o.position.set(x, 0.32, z);
      o.updateMatrix();
      pickets.current!.setMatrixAt(i, o.matrix);
    });
    pickets.current!.instanceMatrix.needsUpdate = true;
  }, [picks]);
  return (
    <group>
      {posts.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <RoundedBox args={[0.2, 0.6, 0.2]} radius={0.03} smoothness={2} position-y={0.3} material={M.stone} castShadow />
          <RoundedBox args={[0.26, 0.06, 0.26]} radius={0.02} smoothness={2} position-y={0.62} material={M.stone} />
        </group>
      ))}
      {bars.map((b, i) =>
        [0.12, 0.5].map((y) => (
          <mesh key={`${i}-${y}`} material={M.ink} position={[b.c[0], y, b.c[1]]} rotation-y={b.rot}>
            <boxGeometry args={[b.len, 0.03, 0.03]} />
          </mesh>
        )),
      )}
      <instancedMesh ref={pickets} args={[undefined, M.ink, picks.length]}>
        <cylinderGeometry args={[0.012, 0.012, 0.52, 5]} />
      </instancedMesh>
    </group>
  );
}

/* Brampton Triveni Mandir, after the real building (public/img/approach/aerial.webp):
   a plain white block topped with small saw-tooth crenellations, three shikharas built from
   clusters of smaller spires with gold kalash tips, arched murals of Ganesh Ji, Lakshmi Mata
   and Hanuman Ji, a lower wing with two small spires, and a black iron fence with stone posts. */
export function TriveniMandir(props: ThreeElements["group"]) {
  return (
    <group {...props}>
      <group scale={1.55}>
        {/* plinth */}
        <RoundedBox args={[7.3, 0.16, 4.2]} radius={0.04} smoothness={2} position={[-0.75, 0.08, 0]} material={M.stone} receiveShadow />

        {/* main block */}
        <RoundedBox args={[5, 2.2, 3.6]} radius={0.03} smoothness={3} position-y={1.26} material={M.ivory} castShadow receiveShadow />
        <Band w={5} d={3.6} y={0.24} t={0.06} out={0.03} />
        <Band w={5} d={3.6} y={2.26} t={0.06} out={0.04} />
        <Crenellation w={5.06} d={3.66} y={2.42} />

        {/* murals, as on the building */}
        <Mural src="/img/approach/mural-lakshmi.webp" w={1.02} h={1.19} position={[0.45, 1.5, 1.81]} arch />
        <Mural src="/img/approach/mural-sign.webp" w={0.92} h={0.24} position={[0.45, 0.66, 1.81]} />
        <Mural src="/img/approach/mural-ganesh.webp" w={0.5} h={0.9} position={[-1.3, 1.58, 1.81]} arch />
        <Mural src="/img/approach/mural-hanuman.webp" w={0.32} h={1.0} position={[2.51, 1.58, 1.0]} rotation={[0, Math.PI / 2, 0]} arch />
        {/* the back wall has tall windows */}
        {[-1.6, -0.6, 0.6, 1.6].map((x) => (
          <Window key={x} position={[x, 0.95, -1.81]} rotation={[0, Math.PI, 0]} />
        ))}

        {/* shikharas on square podiums, set back on the roof */}
        {(
          [
            [0.45, -0.45, 2.55, 0.74, 6, 0.95],
            [-1.15, -0.45, 1.95, 0.56, 4, 0.75],
            [1.95, -0.85, 1.95, 0.56, 4, 0.75],
          ] as const
        ).map(([x, z, h, r, c, pod]) => (
          <group key={x} position={[x, 2.36, z]}>
            <RoundedBox args={[pod * 1.9, 0.22, pod * 1.9]} radius={0.03} smoothness={2} position-y={0.11} material={M.ivory} castShadow />
            <Shikhara h={h} r={r} position={[0, 0.22, 0]} cluster={c} />
            <Flag position={[0.12, h + 0.22 + r * 0.95, 0]} />
          </group>
        ))}

        {/* lower wing at the front left, with small arched windows and a wooden door */}
        <group position={[-3.3, 0, 0.3]}>
          <RoundedBox args={[1.6, 1.75, 3.0]} radius={0.03} smoothness={3} position-y={1.0} material={M.ivory} castShadow receiveShadow />
          <Band w={1.6} d={3} y={1.82} t={0.05} out={0.03} />
          <Crenellation w={1.66} d={3.06} y={1.96} />
          {[0.5, -0.5].map((z) => (
            <Window key={z} position={[-0.81, 1.15, z]} rotation={[0, -Math.PI / 2, 0]} w={0.2} h={0.32} />
          ))}
          <Window position={[0.3, 1.15, 1.51]} w={0.2} h={0.32} />
          <Window position={[0.3, 0.48, 1.51]} w={0.2} h={0.32} />
          <RoundedBox args={[0.34, 0.72, 0.04]} radius={0.015} smoothness={1} position={[-0.35, 0.52, 1.52]} material={M.wood} />
          <Shikhara h={0.9} r={0.28} position={[0.2, 1.88, -0.6]} cluster={4} />
          <Shikhara h={0.8} r={0.24} position={[-0.4, 1.88, -0.6]} cluster={4} />
        </group>

        <Fence
          pts={[
            [-4.7, -2.7],
            [-4.7, 3.3],
            [3.6, 3.3],
            [3.6, -2.7],
          ]}
          gap={[-0.6, 1.5]}
        />
        {/* garden beds along the front wall */}
        {[-1.9, 1.7].map((x) => (
          <RoundedBox key={x} args={[1.9, 0.26, 0.5]} radius={0.12} smoothness={3} position={[x, 0.24, 2.25]} castShadow>
            <meshStandardMaterial color="#4f7d2a" roughness={0.9} />
          </RoundedBox>
        ))}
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

// The murti body is sculpted offline from the photos of the finished murti and saved as
// public/models/shiva.glb (see scripts/modelgen). Fine markings are drawn here in shaders.
const MURTI = "/models/shiva.glb";
useGLTF.preload(MURTI);

const markings = {
  skin: /* glsl */ `
    vec3 q = vStatue;
    float aa = 0.012;
    float face = step(0.45, q.z) * step(abs(q.x), 0.5) * step(10.2, q.y) * step(q.y, 11.35);
    float tri = 0.0;
    for (int i = 0; i < 3; i++) {
      float y0 = 11.02 + float(i) * 0.08;
      tri = max(tri, (1.0 - smoothstep(0.016, 0.016 + aa, abs(q.y - y0))) * (1.0 - smoothstep(0.34, 0.36, abs(q.x))));
    }
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93), tri * face);
    float dotR = 1.0 - smoothstep(0.035, 0.035 + aa, length(vec2(q.x, q.y - 11.1)));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.75, 0.02, 0.02), dotR * face);
    float lash = 0.0;
    for (int s = -1; s <= 1; s += 2) {
      float dx = q.x - float(s) * 0.24;
      float arc = 10.815 - 0.25 * dx * dx;
      lash = max(lash, (1.0 - smoothstep(0.012, 0.012 + aa, abs(q.y - arc))) * (1.0 - smoothstep(0.12, 0.13, abs(dx))));
      float brow = 10.94 + 0.12 * (0.15 - abs(dx));
      lash = max(lash, (1.0 - smoothstep(0.014, 0.014 + aa, abs(q.y - brow))) * (1.0 - smoothstep(0.13, 0.15, abs(dx))) * 0.85);
    }
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.01, 0.01, 0.02), lash * face);
    float lip = (1.0 - smoothstep(0.03, 0.03 + aa, abs(q.y - 10.4))) * (1.0 - smoothstep(0.11, 0.13, abs(q.x))) * step(0.68, q.z);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.7, 0.05, 0.04), lip);
  `,
  robe: /* glsl */ `
    vec3 q = vStatue;
    float ang = atan(q.x, q.z);
    vec2 g = vec2(ang * 1.3, q.y);
    float G = 0.52;
    vec2 cell = floor(g / G);
    float spot = 0.0;
    for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
      vec2 c = cell + vec2(float(i), float(j));
      vec2 jit = fract(sin(vec2(dot(c, vec2(78.233, 12.9898)), dot(c, vec2(11.135, 39.346)))) * vec2(43758.5453, 24634.6345)) * 0.26;
      vec2 ctr = c * G + 0.13 + jit;
      vec2 d = (g - ctr) * vec2(1.2, 1.0);
      float r = 0.1 + 0.03 * fract(jit.x * 7.0);
      float l = length(d);
      // rosettes: a dark ring with a slightly lighter centre
      spot = max(spot, (1.0 - smoothstep(r - 0.015, r, l)) * (0.75 + 0.25 * smoothstep(0.0, r * 0.6, l)));
    }
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.03, 0.015, 0.008), spot);
    float strap = (1.0 - smoothstep(0.06, 0.075, abs(q.y - (5.6 + 0.367 * q.x)))) * step(q.y, 6.6) * step(2.4, q.y);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.1, 0.045, 0.025), strap);
  `,
};

function withMarkings(mat: THREE.MeshStandardMaterial, kind: keyof typeof markings, local: THREE.Matrix4) {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uLocal = { value: local };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform mat4 uLocal;\nvarying vec3 vStatue;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvStatue = (uLocal * vec4(transformed, 1.0)).xyz;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vStatue;")
      .replace("#include <color_fragment>", "#include <color_fragment>\n" + markings[kind]);
  };
  mat.customProgramCacheKey = () => `murti-${kind}`;
  return mat;
}

function useDamaruTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 128;
    const g = c.getContext("2d")!;
    g.fillStyle = "#b5705a";
    g.fillRect(0, 0, 512, 128);
    g.strokeStyle = "#6b3527";
    g.lineWidth = 7;
    for (let i = 0; i < 8; i++) {
      const x = i * 64;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + 64, 128);
      g.moveTo(x + 64, 0);
      g.lineTo(x, 128);
      g.stroke();
    }
    g.fillStyle = "#6b3527";
    g.fillRect(0, 0, 512, 10);
    g.fillRect(0, 118, 512, 10);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.anisotropy = 8;
    return t;
  }, []);
}

/** The trishul as in the photos: a leaf-shaped centre blade, two crescent prongs and a damaru tied below. */
function Trishul({ position }: { position: [number, number, number] }) {
  const damaruTex = useDamaruTexture();
  const geos = useMemo(() => {
    const blade = new THREE.Shape();
    blade.moveTo(0, 0);
    blade.bezierCurveTo(0.3, 0.35, 0.28, 0.95, 0, 1.55);
    blade.bezierCurveTo(-0.28, 0.95, -0.3, 0.35, 0, 0);
    const crescent = new THREE.Shape();
    // the right-hand prong; the left is its mirror
    crescent.moveTo(0.1, 0.05);
    crescent.bezierCurveTo(0.75, 0.1, 0.95, 0.65, 0.72, 1.35);
    crescent.bezierCurveTo(0.68, 0.85, 0.55, 0.38, 0.12, 0.28);
    crescent.closePath();
    const ext = { depth: 0.07, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 3, curveSegments: 24 };
    const orn = new THREE.LatheGeometry(
      [[0.001, 0], [0.13, 0], [0.2, 0.1], [0.12, 0.22], [0.2, 0.32], [0.08, 0.45], [0.001, 0.46]].map(([x, y]) => new THREE.Vector2(x, y)),
      24,
    );
    const damaru = new THREE.LatheGeometry(
      [[0.001, -0.42], [0.36, -0.42], [0.34, -0.36], [0.12, -0.03], [0.12, 0.03], [0.34, 0.36], [0.36, 0.42], [0.001, 0.42]].map(([x, y]) => new THREE.Vector2(x, y)),
      40,
    );
    return { blade: new THREE.ExtrudeGeometry(blade, ext).translate(0, 0, -0.035), crescent: new THREE.ExtrudeGeometry(crescent, ext).translate(0, 0, -0.035), orn, damaru };
  }, []);
  return (
    <group position={position}>
      <mesh material={M.gold} position-y={6.2} castShadow>
        <cylinderGeometry args={[0.1, 0.12, 12.4, 20]} />
      </mesh>
      <group position-y={12.35}>
        <mesh geometry={geos.orn} material={M.gold} castShadow />
        <group position-y={0.42}>
          <mesh geometry={geos.blade} material={M.gold} castShadow />
          <mesh geometry={geos.crescent} material={M.gold} castShadow />
          <mesh geometry={geos.crescent} material={M.gold} scale-x={-1} castShadow />
        </group>
        {/* damaru tied crosswise under the prongs */}
        <mesh geometry={geos.damaru} position-y={-0.15} rotation-z={Math.PI / 2} scale={[1.05, 0.75, 1.05]} castShadow>
          <meshStandardMaterial map={damaruTex} roughness={0.55} />
        </mesh>
      </group>
    </group>
  );
}

/* The 50 ft Bhagwan Shiva murti, sculpted from the photos of the finished murti at
   Badrinaath Ashram: blue form, tiger-skin robe and pink sash, right hand raised in
   blessing, left hand on the trishul, the serpent and rudraksha, Ganga Ji in the jata. */
export function ShivaMurti(props: ThreeElements["group"]) {
  const { scene } = useGLTF(MURTI);
  const model = useMemo(() => {
    const root = scene.clone(true);
    root.updateMatrixWorld(true);
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const local = m.matrix.clone();
      const base = { vertexColors: true } as const;
      let mat: THREE.MeshStandardMaterial;
      switch (m.name) {
        case "skin":
          mat = withMarkings(new THREE.MeshPhysicalMaterial({ ...base, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.25 }), "skin", local);
          break;
        case "robe":
          mat = withMarkings(new THREE.MeshPhysicalMaterial({ ...base, roughness: 0.42, metalness: 0.15, clearcoat: 0.4 }), "robe", local);
          break;
        case "gold":
          mat = new THREE.MeshStandardMaterial({ ...base, metalness: 0.9, roughness: 0.25 });
          break;
        case "dark":
          mat = new THREE.MeshStandardMaterial({ ...base, roughness: 0.38, metalness: 0.1 });
          break;
        default:
          mat = new THREE.MeshPhysicalMaterial({ ...base, roughness: 0.35, clearcoat: 0.4 });
      }
      m.material = mat;
      m.castShadow = true;
      m.receiveShadow = true;
    });
    return root;
  }, [scene]);

  return (
    <group {...props}>
      {/* pedestal: white, with a gold-patterned parapet as at the ashram */}
      <mesh castShadow receiveShadow material={M.ivory}>
        <cylinderGeometry args={[3.3, 3.45, 1.4, 8]} />
      </mesh>
      <mesh material={M.gold} position-y={0.62}>
        <cylinderGeometry args={[3.32, 3.32, 0.12, 8]} />
      </mesh>
      <mesh castShadow receiveShadow material={M.ivory} position-y={1.55}>
        <cylinderGeometry args={[2.55, 2.75, 0.9, 8]} />
      </mesh>
      <mesh material={M.gold} position-y={1.85}>
        <cylinderGeometry args={[2.57, 2.57, 0.1, 8]} />
      </mesh>
      <group position-y={0.7} rotation-y={Math.PI / 8} position-z={0}>
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return (
            <mesh key={i} material={M.ivory} position={[Math.cos(a) * 3.25, 0.4, Math.sin(a) * 3.25]} rotation-y={-a}>
              <boxGeometry args={[0.18, 0.8, 0.18]} />
            </mesh>
          );
        })}
      </group>
      <group position-y={2.0}>
        <primitive object={model} />
        <Trishul position={[2.95, 0, 0.98]} />
      </group>
    </group>
  );
}
