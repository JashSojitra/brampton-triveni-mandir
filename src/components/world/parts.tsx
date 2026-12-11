"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { seeded } from "@/lib/rand";

// Theme materials, shared so the whole world reads as one palette.
export const M = {
  gold: new THREE.MeshStandardMaterial({ color: "#e6bc2e", metalness: 0.85, roughness: 0.28, emissive: "#5a3f05", emissiveIntensity: 0.18, envMapIntensity: 1.4 }),
  ivory: new THREE.MeshStandardMaterial({ color: "#fdfaf1", roughness: 0.6 }),
  terra: new THREE.MeshStandardMaterial({ color: "#ab725f", roughness: 0.85 }),
  terraDeep: new THREE.MeshStandardMaterial({ color: "#8a5443", roughness: 0.85 }),
  saffron: new THREE.MeshStandardMaterial({ color: "#e8812e", roughness: 0.6 }),
  red: new THREE.MeshStandardMaterial({ color: "#c2332b", roughness: 0.55 }),
  blue: new THREE.MeshStandardMaterial({ color: "#3e94b8", roughness: 0.5 }),
  leaf: new THREE.MeshStandardMaterial({ color: "#8ca43e", roughness: 0.9 }),
  leafDark: new THREE.MeshStandardMaterial({ color: "#5f7a2a", roughness: 0.9 }),
  wood: new THREE.MeshStandardMaterial({ color: "#7a4e32", roughness: 0.9 }),
  stone: new THREE.MeshStandardMaterial({ color: "#efe5cf", roughness: 0.9 }),
  ink: new THREE.MeshStandardMaterial({ color: "#3b2a22", roughness: 0.7 }),
  glow: new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffc65a").multiplyScalar(2.2), toneMapped: false }),
};

/** A curved nagara spire: ribbed body, amalaka cap, kalash finial, and optional smaller spires clustered round it. */
export function Shikhara({ h, r, position, mat = M.ivory, cluster = 0 }: { h: number; r: number; position: [number, number, number]; mat?: THREE.Material; cluster?: number }) {
  const geo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    const n = 40;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      // tiers: the profile steps in gently, like stacked courses of stone
      const tier = 1 - 0.035 * Math.pow(Math.sin(t * Math.PI * 9), 2);
      pts.push(new THREE.Vector2(r * Math.pow(1 - t, 0.62) * tier + 0.001, t * h));
    }
    const g = new THREE.LatheGeometry(pts, 48);
    // vertical ribs (rathas) around the body
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const a = Math.atan2(z, x);
      const k = 1 + 0.06 * Math.pow(Math.abs(Math.cos(a * 4)), 6);
      pos.setX(i, x * k);
      pos.setZ(i, z * k);
    }
    g.computeVertexNormals();
    return g;
  }, [h, r]);
  const amalaka = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 32, 12);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const a = Math.atan2(p.getZ(i), p.getX(i));
      const k = 1 + 0.12 * Math.cos(a * 16);
      p.setX(i, p.getX(i) * k);
      p.setZ(i, p.getZ(i) * k);
    }
    g.scale(1, 0.42, 1);
    g.computeVertexNormals();
    return g;
  }, []);
  const top = r * 0.26 + 0.04;
  return (
    <group position={position}>
      <mesh geometry={geo} material={mat} castShadow receiveShadow />
      {[0.28, 0.56].map((t) => (
        <mesh key={t} material={M.gold} position-y={t * h} rotation-x={Math.PI / 2}>
          <torusGeometry args={[r * Math.pow(1 - t, 0.62) * 1.02, 0.02 + r * 0.012, 8, 48]} />
        </mesh>
      ))}
      <mesh geometry={amalaka} material={mat} position-y={h + top * 0.25} scale={top * 1.25} castShadow />
      <group position-y={h + top * 0.7}>
        <mesh material={M.gold} position-y={top * 0.45}>
          <sphereGeometry args={[top * 0.55, 24, 16]} />
        </mesh>
        <mesh material={M.gold} position-y={top * 1.1}>
          <cylinderGeometry args={[top * 0.12, top * 0.3, top * 0.5, 16]} />
        </mesh>
        <mesh material={M.gold} position-y={top * 1.6}>
          <coneGeometry args={[top * 0.14, top * 0.8, 16]} />
        </mesh>
      </group>
      {cluster > 0 &&
        Array.from({ length: cluster }).map((_, i) => {
          const a = (i / cluster) * Math.PI * 2 + Math.PI / cluster;
          return <Shikhara key={i} h={h * 0.42} r={r * 0.42} position={[Math.cos(a) * r * 0.78, 0, Math.sin(a) * r * 0.78]} mat={mat} />;
        })}
    </group>
  );
}

/** The row of small pointed merlons along a flat roof. */
export function Crenellation({ w, d, y }: { w: number; d: number; y: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const spots = useMemo(() => {
    const out: [number, number][] = [];
    const step = 0.24;
    for (let x = -w / 2; x <= w / 2 + 1e-3; x += step) out.push([x, d / 2], [x, -d / 2]);
    for (let z = -d / 2 + step; z < d / 2 - 1e-3; z += step) out.push([w / 2, z], [-w / 2, z]);
    return out;
  }, [w, d]);
  useEffect(() => {
    const m = new THREE.Object3D();
    spots.forEach(([x, z], i) => {
      m.position.set(x, y, z);
      m.rotation.y = Math.PI / 4;
      m.updateMatrix();
      ref.current!.setMatrixAt(i, m.matrix);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [spots, y]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, spots.length]} material={M.ivory}>
      <coneGeometry args={[0.08, 0.16, 4]} />
    </instancedMesh>
  );
}

/** A painted mural set into the wall. arch: a round-arched top, like the murals on the mandir. */
export function Mural({ src, w, h, position, rotation = [0, 0, 0], arch = false }: { src: string; w: number; h: number; position: [number, number, number]; rotation?: [number, number, number]; arch?: boolean }) {
  const tex = useTexture(src, (t) => {
    (Array.isArray(t) ? t : [t]).forEach((x) => {
      x.colorSpace = THREE.SRGBColorSpace;
      x.anisotropy = 8;
    });
  });
  const { face, frame } = useMemo(() => {
    const outline = (W: number, H: number) => {
      const s = new THREE.Shape();
      const r = W / 2;
      s.moveTo(-r, -H / 2);
      s.lineTo(r, -H / 2);
      if (arch) {
        s.lineTo(r, H / 2 - r);
        s.absarc(0, H / 2 - r, r, 0, Math.PI, false);
      } else {
        s.lineTo(r, H / 2);
        s.lineTo(-r, H / 2);
      }
      s.closePath();
      return s;
    };
    const g = new THREE.ShapeGeometry(outline(w, h), 24);
    // map the picture across the shape's bounding box
    const p = g.attributes.position as THREE.BufferAttribute;
    const uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) {
      uv[i * 2] = p.getX(i) / w + 0.5;
      uv[i * 2 + 1] = p.getY(i) / h + 0.5;
    }
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    const fs = outline(w + 0.12, h + 0.12);
    const hole = outline(w, h);
    fs.holes.push(new THREE.Path(hole.getPoints(24)));
    return { face: g, frame: new THREE.ExtrudeGeometry(fs, { depth: 0.04, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1, curveSegments: 24 }) };
  }, [w, h, arch]);
  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={face}>
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <mesh geometry={frame} material={M.ivory} position-z={-0.02} castShadow />
    </group>
  );
}

export function Flag({ position, color = "#e8692e", scale = 1 }: { position: [number, number, number]; color?: string; scale?: number }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((s) => {
    if (ref.current) ref.current.rotation.y = Math.sin(s.clock.elapsedTime * 2.4 + position[0]) * 0.35;
  });
  return (
    <group position={position} scale={scale}>
      <mesh material={M.gold} position-y={0.25}>
        <cylinderGeometry args={[0.014, 0.014, 0.6, 6]} />
      </mesh>
      <mesh ref={ref} position={[0.11, 0.45, 0]}>
        <planeGeometry args={[0.22, 0.14]} />
        <meshStandardMaterial color={color} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

const BUNTING = ["#e6bc2e", "#e8812e", "#c2332b", "#3e94b8", "#8ca43e", "#e83e8c"];

/** A sagging string of triangle flags between two points. */
export function Bunting({ a, b, sag = 0.9, count = 18 }: { a: [number, number, number]; b: [number, number, number]; sag?: number; count?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const { pts, colors } = useMemo(() => {
    const A = new THREE.Vector3(...a);
    const B = new THREE.Vector3(...b);
    const p: THREE.Vector3[] = [];
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const v = A.clone().lerp(B, t);
      v.y -= Math.sin(t * Math.PI) * sag;
      p.push(v);
    }
    return { pts: p, colors: p.map((_, i) => new THREE.Color(BUNTING[i % BUNTING.length])) };
  }, [a, b, sag, count]);
  const line = useMemo(() => new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: "#5a3d2b" })), [pts]);
  useEffect(() => {
    const m = new THREE.Object3D();
    const dir = new THREE.Vector3(b[0] - a[0], 0, b[2] - a[2]).normalize();
    const ang = Math.atan2(dir.x, dir.z);
    pts.forEach((p, i) => {
      m.position.copy(p).add(new THREE.Vector3(0, -0.14, 0));
      m.rotation.set(0, ang + Math.PI / 2, Math.PI);
      m.updateMatrix();
      ref.current!.setMatrixAt(i, m.matrix);
      ref.current!.setColorAt(i, colors[i]);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
    if (ref.current!.instanceColor) ref.current!.instanceColor.needsUpdate = true;
  }, [pts, colors, a, b]);
  return (
    <group>
      <primitive object={line} />
      <instancedMesh ref={ref} args={[undefined, undefined, pts.length]}>
        <coneGeometry args={[0.2, 0.42, 3]} />
        <meshStandardMaterial side={THREE.DoubleSide} roughness={0.7} />
      </instancedMesh>
    </group>
  );
}

function blobGeometry(seed: number) {
  // a soft, lumpy crown: an icosphere pushed out by a few smooth bumps
  const g = mergeVertices(new THREE.IcosahedronGeometry(1, 4).deleteAttribute("normal").deleteAttribute("uv"));
  const p = g.attributes.position as THREE.BufferAttribute;
  const rnd = seeded(seed);
  const bumps = Array.from({ length: 7 }, () => new THREE.Vector3(rnd() - 0.5, rnd() * 0.8 - 0.2, rnd() - 0.5).normalize());
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    let k = 0.86;
    for (const b of bumps) k += Math.pow(Math.max(0, v.dot(b)), 4) * 0.22;
    k += Math.sin(v.x * 9) * Math.sin(v.y * 8) * Math.sin(v.z * 7) * 0.03;
    v.multiplyScalar(k);
    if (v.y < -0.35) v.y = -0.35 - (v.y + 0.35) * 0.4;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

function frondGeometry() {
  // one arching palm frond with leaflets, as a single curved strip
  const segs = 14;
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const x = t * 2.3;
    const y = Math.sin(t * Math.PI * 0.85) * 0.7 - t * t * 0.9;
    const w = Math.sin(t * Math.PI) * 0.42 + 0.02;
    pos.push(x, y, 0, x, y - 0.12, w, x, y - 0.12, -w);
    if (i < segs) {
      const a = i * 3;
      idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3, a, a + 3, a + 2, a + 2, a + 3, a + 5);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const CROWN_COLORS = ["#7da23a", "#93b843", "#6c9131", "#a4c24c"];

/** Broadleaf trees: each is a trunk with two or three soft overlapping crowns. Instanced. */
export function Trees({ spots, seed = 3, height }: { spots: [number, number][]; seed?: number; height: (x: number, z: number) => number }) {
  const trunks = useRef<THREE.InstancedMesh>(null);
  const crowns = useRef<THREE.InstancedMesh>(null);
  const crownGeo = useMemo(() => blobGeometry(seed), [seed]);
  const trunkGeo = useMemo(() => new THREE.CylinderGeometry(0.12, 0.22, 1, 10).translate(0, 0.5, 0), []);
  const per = 3;
  useEffect(() => {
    const rnd = seeded(seed);
    const m = new THREE.Object3D();
    const c = new THREE.Color();
    spots.forEach(([x, z], i) => {
      const s = 0.85 + rnd() * 0.55;
      const y = height(x, z) - 0.05;
      m.position.set(x, y, z);
      m.rotation.set(0, rnd() * 6, 0);
      m.scale.set(s, s * 2.1, s);
      m.updateMatrix();
      trunks.current!.setMatrixAt(i, m.matrix);
      const base = CROWN_COLORS[Math.floor(rnd() * CROWN_COLORS.length)];
      for (let j = 0; j < per; j++) {
        const a = rnd() * 6.28;
        const off = j === 0 ? 0 : 0.55 * s;
        m.position.set(x + Math.cos(a) * off, y + s * (2.3 + (j === 0 ? 0.5 : rnd() * 0.3)), z + Math.sin(a) * off);
        const k = s * (j === 0 ? 1.15 : 0.8 + rnd() * 0.2);
        m.scale.set(k, k * 0.9, k);
        m.rotation.set(0, rnd() * 6, 0);
        m.updateMatrix();
        crowns.current!.setMatrixAt(i * per + j, m.matrix);
        crowns.current!.setColorAt(i * per + j, c.set(base).offsetHSL(0, 0, (rnd() - 0.5) * 0.06));
      }
    });
    trunks.current!.instanceMatrix.needsUpdate = true;
    crowns.current!.instanceMatrix.needsUpdate = true;
    if (crowns.current!.instanceColor) crowns.current!.instanceColor.needsUpdate = true;
  }, [spots, seed, height]);
  return (
    <group>
      <instancedMesh ref={trunks} args={[trunkGeo, M.wood, spots.length]} castShadow />
      <instancedMesh ref={crowns} args={[crownGeo, undefined, spots.length * per]} castShadow receiveShadow>
        <meshStandardMaterial roughness={0.8} />
      </instancedMesh>
    </group>
  );
}

/** Coconut palms with curved trunks and arching fronds. Instanced. */
export function Palms({ spots, seed = 8, height }: { spots: [number, number][]; seed?: number; height: (x: number, z: number) => number }) {
  const trunks = useRef<THREE.InstancedMesh>(null);
  const fronds = useRef<THREE.InstancedMesh>(null);
  const per = 9;
  const trunkGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.25, 1.6, 0), new THREE.Vector3(0.7, 3.2, 0), new THREE.Vector3(1.1, 4.4, 0)]);
    const g = new THREE.TubeGeometry(curve, 24, 0.14, 10, false);
    // ringed bark
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const k = 1 + 0.12 * Math.pow(Math.abs(Math.sin(p.getY(i) * 9)), 3) - p.getY(i) * 0.02;
      const cp = curve.getPointAt(Math.min(1, Math.max(0, p.getY(i) / 4.4)));
      p.setX(i, cp.x + (p.getX(i) - cp.x) * k);
      p.setZ(i, p.getZ(i) * k);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  const frondGeo = useMemo(() => frondGeometry(), []);
  useEffect(() => {
    const rnd = seeded(seed);
    const m = new THREE.Object3D();
    const c = new THREE.Color();
    spots.forEach(([x, z], i) => {
      const s = 0.85 + rnd() * 0.4;
      const yaw = rnd() * 6.28;
      const y = height(x, z) - 0.05;
      m.position.set(x, y, z);
      m.rotation.set(0, yaw, 0);
      m.scale.setScalar(s);
      m.updateMatrix();
      trunks.current!.setMatrixAt(i, m.matrix);
      const top = new THREE.Vector3(1.1, 4.4, 0).multiplyScalar(s).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
      for (let j = 0; j < per; j++) {
        m.position.set(x + top.x, y + top.y, z + top.z);
        m.rotation.set(0, (j / per) * Math.PI * 2 + rnd() * 0.3, (rnd() - 0.3) * 0.35, "YZX");
        m.scale.setScalar(s * (0.85 + rnd() * 0.3));
        m.updateMatrix();
        fronds.current!.setMatrixAt(i * per + j, m.matrix);
        fronds.current!.setColorAt(i * per + j, c.set(rnd() > 0.5 ? "#5f8f2a" : "#78a834"));
      }
    });
    trunks.current!.instanceMatrix.needsUpdate = true;
    fronds.current!.instanceMatrix.needsUpdate = true;
    if (fronds.current!.instanceColor) fronds.current!.instanceColor.needsUpdate = true;
  }, [spots, seed, height]);
  return (
    <group>
      <instancedMesh ref={trunks} args={[trunkGeo, undefined, spots.length]} castShadow>
        <meshStandardMaterial color="#8a6a4a" roughness={0.95} />
      </instancedMesh>
      <instancedMesh ref={fronds} args={[frondGeo, undefined, spots.length * per]} castShadow>
        <meshStandardMaterial side={THREE.DoubleSide} roughness={0.75} />
      </instancedMesh>
    </group>
  );
}

/** Flower beds: low rounded shrubs dotted with marigold, pink and white blooms. */
export function Flowers({ spots, seed = 9, height }: { spots: [number, number][]; seed?: number; height: (x: number, z: number) => number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const bush = useRef<THREE.InstancedMesh>(null);
  const per = 22;
  const n = spots.length * per;
  useEffect(() => {
    const rnd = seeded(seed);
    const m = new THREE.Object3D();
    const c = new THREE.Color();
    const cols = ["#f2a20c", "#e8812e", "#e83e8c", "#fdfaf1", "#ffcf3a", "#c2332b"];
    let k = 0;
    spots.forEach(([x, z], si) => {
      m.position.set(x, height(x, z) + 0.05, z);
      m.scale.set(1.3, 0.38, 0.75);
      m.rotation.set(0, 0, 0);
      m.updateMatrix();
      bush.current!.setMatrixAt(si, m.matrix);
      for (let j = 0; j < per; j++) {
        const a = rnd() * 6.28;
        const r = Math.sqrt(rnd());
        const px = x + Math.cos(a) * r * 1.15;
        const pz = z + Math.sin(a) * r * 0.65;
        m.position.set(px, height(x, z) + 0.12 + (1 - r * r) * 0.28, pz);
        m.scale.setScalar(0.7 + rnd() * 0.6);
        m.updateMatrix();
        ref.current!.setMatrixAt(k, m.matrix);
        ref.current!.setColorAt(k, c.set(cols[Math.floor(rnd() * cols.length)]));
        k++;
      }
    });
    ref.current!.instanceMatrix.needsUpdate = true;
    bush.current!.instanceMatrix.needsUpdate = true;
    if (ref.current!.instanceColor) ref.current!.instanceColor.needsUpdate = true;
  }, [spots, seed, height]);
  return (
    <group>
      <instancedMesh ref={bush} args={[undefined, undefined, spots.length]} receiveShadow castShadow>
        <sphereGeometry args={[1, 24, 12]} />
        <meshStandardMaterial color="#5f8a2c" roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={ref} args={[undefined, undefined, n]}>
        <sphereGeometry args={[0.1, 10, 8]} />
        <meshStandardMaterial roughness={0.55} />
      </instancedMesh>
    </group>
  );
}

/** A cast-iron lamp post holding a clay diya whose flame flickers. */
export function Lamp({ position }: { position: [number, number, number] }) {
  const flame = useRef<THREE.Mesh>(null);
  useFrame((s) => {
    if (flame.current) flame.current.scale.set(1, 1 + Math.sin(s.clock.elapsedTime * 9 + position[0] * 3) * 0.15, 1);
  });
  return (
    <group position={position}>
      <mesh material={M.ink} position-y={0.12}>
        <cylinderGeometry args={[0.16, 0.2, 0.24, 16]} />
      </mesh>
      <mesh material={M.ink} position-y={1.1}>
        <cylinderGeometry args={[0.045, 0.06, 2, 12]} />
      </mesh>
      <mesh material={M.gold} position-y={2.06}>
        <cylinderGeometry args={[0.22, 0.09, 0.12, 24]} />
      </mesh>
      <mesh ref={flame} material={M.glow} position-y={2.24}>
        <sphereGeometry args={[0.06, 12, 10]} />
      </mesh>
      <mesh material={M.glow} position-y={2.32} scale={[0.6, 1.6, 0.6]}>
        <sphereGeometry args={[0.04, 10, 8]} />
      </mesh>
    </group>
  );
}
