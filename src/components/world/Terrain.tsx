"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { BRIDGE, bridgeHeight, groundHeight, pathDist, RIVERS, SANGAM, WATER_Y, waterEdge } from "./landform";
import { M } from "./parts";

const C = (h: string) => new THREE.Color(h);
const GRASS_A = C("#7cab37");
const GRASS_B = C("#a3c84e");
const HILL = C("#5f8f2e");
const SAND = C("#e8d6a8");
const PATH = C("#efdcb0");
const MUD = C("#7b8f5c");

function n2(x: number, z: number) {
  return 0.5 + 0.25 * Math.sin(x * 0.31 + z * 0.17) + 0.25 * Math.sin(x * 0.13 - z * 0.29 + 1.7);
}

/** One sculpted ground mesh: meadow, hills, sandy banks and paths, all in vertex colour. */
export function Ground({ lite }: { lite: boolean }) {
  const geo = useMemo(() => {
    const seg = lite ? 150 : 230;
    const g = new THREE.PlaneGeometry(150, 150, seg, seg);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const h = groundHeight(x, z);
      pos.setY(i, h);
      c.copy(GRASS_A).lerp(GRASS_B, n2(x, z));
      c.lerp(HILL, Math.min(1, Math.max(0, (h - 1.2) / 5)));
      const e = waterEdge(x, z);
      if (e < 1.6) c.lerp(SAND, Math.min(1, (1.6 - e) / 1.3));
      if (e < -0.2) c.lerp(MUD, Math.min(1, -e / 1.2));
      const p = pathDist(x, z);
      if (p < 0.5) c.lerp(PATH, Math.min(1, (0.5 - p) / 0.5));
      colors.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, [lite]);
  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial vertexColors roughness={0.95} metalness={0} />
    </mesh>
  );
}

/* ---------- water ---------- */
const waterVert = /* glsl */ `
  #include <fog_pars_vertex>
  varying vec3 vWorld;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorld = wp.xyz;
    vec4 mvPosition = viewMatrix * wp;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`;
const waterFrag = /* glsl */ `
  #include <fog_pars_fragment>
  uniform float uTime;
  varying vec3 vWorld;
  void main() {
    vec2 p = vWorld.xz;
    float t = uTime;
    // layered ripples flowing south
    float w = sin(p.x * 1.7 + t * 0.9) * 0.5 + sin(p.y * 1.3 - t * 1.6 + p.x * 0.4) * 0.5 + sin((p.x + p.y) * 3.1 - t * 2.3) * 0.25;
    vec3 n = normalize(vec3(cos(p.x * 1.7 + t) * 0.18, 1.0, cos(p.y * 1.3 - t * 1.6) * 0.18));
    vec3 view = normalize(cameraPosition - vWorld);
    vec3 sun = normalize(vec3(-0.5, 0.75, 0.45));
    float spec = pow(max(dot(reflect(-sun, n), view), 0.0), 60.0);
    float fres = pow(1.0 - max(dot(view, vec3(0.0, 1.0, 0.0)), 0.0), 3.0);
    vec3 deep = vec3(0.03, 0.22, 0.3);
    vec3 shallow = vec3(0.1, 0.42, 0.5);
    vec3 col = mix(deep, shallow, 0.5 + 0.3 * w);
    col = mix(col, vec3(0.55, 0.75, 0.82), fres * 0.35);
    col += vec3(1.0, 0.9, 0.7) * spec * 1.4;
    gl_FragColor = vec4(col, 0.92);
    #include <fog_fragment>
  }
`;

export function Water() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: waterVert,
        fragmentShader: waterFrag,
        uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uTime: { value: 0 } }]),
        transparent: true,
        fog: true,
      }),
    [],
  );
  const ref = useRef<THREE.Mesh>(null);
  useFrame((s) => {
    if (ref.current) (ref.current.material as THREE.ShaderMaterial).uniforms.uTime.value = s.clock.elapsedTime;
  });
  return (
    <mesh ref={ref} material={mat} rotation-x={-Math.PI / 2} position-y={WATER_Y}>
      <planeGeometry args={[150, 150, 1, 1]} />
    </mesh>
  );
}

/* ---------- the three luminous currents ---------- */
const currentFrag = /* glsl */ `
  uniform float uTime; uniform vec3 uColor; varying vec2 vUv;
  void main() {
    float across = smoothstep(0.0, 0.5, vUv.y) * smoothstep(1.0, 0.5, vUv.y);
    float dash = smoothstep(0.35, 1.0, sin(vUv.x * 160.0 - uTime * 3.0) * 0.5 + 0.5);
    float glow = across * (0.35 + 0.65 * dash);
    gl_FragColor = vec4(uColor * (0.9 + dash * 0.6), glow * 0.42);
  }
`;
const currentVert = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;

function ribbon(pts: THREE.Vector3[], width: number) {
  const curve = new THREE.CatmullRomCurve3(pts);
  const segs = 260;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const p = curve.getPointAt(t);
    const side = new THREE.Vector3().crossVectors(up, curve.getTangentAt(t)).normalize();
    const a = p.clone().addScaledVector(side, width / 2);
    const b = p.clone().addScaledVector(side, -width / 2);
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z);
    uv.push(t, 0, t, 1);
    if (i < segs) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

function Current({ branch, color, offset }: { branch: "ganga" | "yamuna" | "saraswati"; color: string; offset: number }) {
  const geo = useMemo(() => {
    const y = WATER_Y + 0.02;
    const pts = [...RIVERS[branch].pts, ...RIVERS.merged.pts.slice(1)].map(([x, z], i, arr) => {
      // after the sangam the three currents braid side by side
      const after = i >= RIVERS[branch].pts.length;
      return new THREE.Vector3(x + (after ? offset * (1 + i / arr.length) : 0), y, z);
    });
    return ribbon(pts, 0.4);
  }, [branch, offset]);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: currentVert,
        fragmentShader: currentFrag,
        uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(color) } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [color],
  );
  const ref = useRef<THREE.Mesh>(null);
  useFrame((s) => {
    if (ref.current) (ref.current.material as THREE.ShaderMaterial).uniforms.uTime.value = s.clock.elapsedTime + offset;
  });
  return <mesh ref={ref} geometry={geo} material={mat} />;
}

export function Currents() {
  const ring = useRef<THREE.Mesh>(null);
  useFrame((s) => {
    if (!ring.current) return;
    const k = 1 + ((s.clock.elapsedTime * 0.35) % 1) * 2.2;
    ring.current.scale.setScalar(k);
    (ring.current.material as THREE.MeshBasicMaterial).opacity = 0.8 - (k - 1) * 0.36;
  });
  return (
    <group>
      <Current branch="ganga" color="#5fc0e8" offset={-0.9} />
      <Current branch="yamuna" color="#a9d35a" offset={0} />
      <Current branch="saraswati" color="#ffd24a" offset={0.9} />
      <mesh ref={ring} position={[SANGAM[0], WATER_Y + 0.03, SANGAM[1]]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[1.6, 1.75, 64]} />
        <meshBasicMaterial color="#fff1b8" transparent toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  );
}

/* ---------- rangoli in the plaza ---------- */
function useRangoli(size = 1024) {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const g = c.getContext("2d")!;
    const cx = size / 2;
    g.translate(cx, cx);
    const ring = (n: number, r: number, len: number, wid: number, col: string, rot = 0) => {
      for (let i = 0; i < n; i++) {
        g.save();
        g.rotate((i / n) * Math.PI * 2 + rot);
        g.beginPath();
        g.moveTo(0, -r);
        g.quadraticCurveTo(wid, -r - len / 2, 0, -r - len);
        g.quadraticCurveTo(-wid, -r - len / 2, 0, -r);
        g.fillStyle = col;
        g.fill();
        g.restore();
      }
    };
    g.beginPath();
    g.arc(0, 0, cx - 6, 0, Math.PI * 2);
    g.fillStyle = "#f6e7c4";
    g.fill();
    g.lineWidth = 10;
    g.strokeStyle = "#ab725f";
    g.stroke();
    ring(24, cx * 0.62, cx * 0.3, 34, "#c2332b");
    ring(24, cx * 0.64, cx * 0.24, 22, "#e8812e", Math.PI / 24);
    ring(16, cx * 0.4, cx * 0.24, 40, "#3e94b8");
    ring(16, cx * 0.42, cx * 0.17, 24, "#8ca43e", Math.PI / 16);
    ring(8, cx * 0.16, cx * 0.24, 46, "#e6bc2e");
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      g.beginPath();
      g.arc(Math.cos(a) * cx * 0.95, Math.sin(a) * cx * 0.95, 9, 0, Math.PI * 2);
      g.fillStyle = i % 2 ? "#e6bc2e" : "#c2332b";
      g.fill();
    }
    g.beginPath();
    g.arc(0, 0, cx * 0.12, 0, Math.PI * 2);
    g.fillStyle = "#c2332b";
    g.fill();
    g.beginPath();
    g.arc(0, 0, cx * 0.06, 0, Math.PI * 2);
    g.fillStyle = "#ffd877";
    g.fill();
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [size]);
}

export function Plaza() {
  const rangoli = useRangoli();
  const tiles = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    g.fillStyle = "#ecd9ad";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "#d9bf86";
    g.lineWidth = 4;
    for (let i = 0; i <= 256; i += 64) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i, 256);
      g.moveTo(0, i);
      g.lineTo(256, i);
      g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(9, 9);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, []);
  return (
    <group>
      <mesh position={[-20, 0.315, 2.5]} rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[7.2, 64]} />
        <meshStandardMaterial map={tiles} roughness={0.9} />
      </mesh>
      <mesh position={[-20, 0.32, 2.5]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[7.2, 7.55, 64]} />
        <meshStandardMaterial color="#ab725f" roughness={0.8} />
      </mesh>
      <mesh position={[-20, 0.325, 2.5]} rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[2.6, 64]} />
        <meshStandardMaterial map={rangoli} roughness={0.95} transparent />
      </mesh>
      <mesh position={[18, 0.365, -1]} rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[6.4, 64]} />
        <meshStandardMaterial map={tiles} roughness={0.9} />
      </mesh>
      <mesh position={[18, 0.37, -1]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[1.9, 64]} />
        <meshStandardMaterial map={rangoli} roughness={0.95} transparent />
      </mesh>
    </group>
  );
}

/* ---------- stone arch footbridge ---------- */
export function Bridge() {
  const { side, deck } = useMemo(() => {
    const H = BRIDGE.half;
    const s = new THREE.Shape();
    s.moveTo(-H - 0.6, -0.8);
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const x = -H - 0.6 + t * (H * 2 + 1.2);
      s.lineTo(x, 0.35 + Math.sin(t * Math.PI) * 1.1 + 0.25);
    }
    s.lineTo(H + 0.6, -0.8);
    // the arch opening
    const hole = new THREE.Path();
    hole.moveTo(H - 1.4, -0.8);
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI;
      hole.lineTo(Math.cos(a) * (H - 1.4), -0.8 + Math.sin(a) * 1.5);
    }
    s.holes.push(hole);
    const sideG = new THREE.ExtrudeGeometry(s, { depth: 0.35, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2, curveSegments: 24 });
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 40; i++) {
      const x = -H + (i / 40) * H * 2;
      pts.push(new THREE.Vector3(x, bridgeHeight(x + 0.3) - 0.02, 0));
    }
    return { side: sideG, deck: new THREE.CatmullRomCurve3(pts) };
  }, []);
  const deckGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos: number[] = [];
    const idx: number[] = [];
    const w = BRIDGE.width / 2;
    for (let i = 0; i <= 80; i++) {
      const p = deck.getPointAt(i / 80);
      pos.push(p.x, p.y, -w, p.x, p.y, w);
      if (i < 80) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [deck]);
  const rail = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(deck.getPoints(40).map((p) => p.clone().add(new THREE.Vector3(0, 0.85, 0)))), 60, 0.05, 8, false), [deck]);
  return (
    <group position={[0.3, 0, BRIDGE.z]}>
      {[-BRIDGE.width / 2 - 0.35, BRIDGE.width / 2].map((z) => (
        <mesh key={z} geometry={side} material={M.stone} position-z={z} castShadow receiveShadow />
      ))}
      <mesh geometry={deckGeo} material={M.wood} receiveShadow castShadow />
      {[-BRIDGE.width / 2 - 0.17, BRIDGE.width / 2 + 0.17].map((z) => (
        <group key={z} position-z={z}>
          <mesh geometry={rail} material={M.gold} />
          {Array.from({ length: 15 }).map((_, i) => {
            const x = -BRIDGE.half + 0.4 + (i / 14) * (BRIDGE.half * 2 - 0.8);
            return (
              <mesh key={i} material={M.stone} position={[x, bridgeHeight(x + 0.3) + 0.42, 0]}>
                <cylinderGeometry args={[0.05, 0.06, 0.85, 10]} />
              </mesh>
            );
          })}
        </group>
      ))}
    </group>
  );
}
