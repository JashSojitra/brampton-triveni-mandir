"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { seeded } from "@/lib/rand";

// Theme materials, shared so the whole world reads as one palette.
export const M = {
  gold: new THREE.MeshStandardMaterial({ color: "#e6bc2e", metalness: 0.55, roughness: 0.32, emissive: "#6b4f08", emissiveIntensity: 0.25 }),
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
  glow: new THREE.MeshBasicMaterial({ color: "#ffd877", toneMapped: false }),
};

/** A curved temple spire with gold rings and a kalash on top. */
export function Shikhara({ h, r, position, mat = M.ivory }: { h: number; r: number; position: [number, number, number]; mat?: THREE.Material }) {
  const pts = useMemo(() => {
    const p: THREE.Vector2[] = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      p.push(new THREE.Vector2(r * Math.pow(1 - t, 0.75) * (1 + 0.07 * Math.sin(t * 38)), t * h));
    }
    return p;
  }, [h, r]);
  return (
    <group position={position}>
      <mesh material={mat} castShadow>
        <latheGeometry args={[pts, 10]} />
      </mesh>
      {[0.22, 0.48, 0.7].map((t) => (
        <mesh key={t} material={M.gold} position-y={t * h} rotation-x={Math.PI / 2}>
          <torusGeometry args={[r * Math.pow(1 - t, 0.75) * 1.03, 0.028, 6, 24]} />
        </mesh>
      ))}
      <mesh material={M.gold} position-y={h + 0.12}>
        <sphereGeometry args={[Math.max(0.09, r * 0.2), 16, 16]} />
      </mesh>
      <mesh material={M.gold} position-y={h + 0.36}>
        <coneGeometry args={[Math.max(0.04, r * 0.09), 0.32, 12]} />
      </mesh>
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

export function Mural({ src, w, h, position, rotation = [0, 0, 0] }: { src: string; w: number; h: number; position: [number, number, number]; rotation?: [number, number, number] }) {
  const tex = useTexture(src, (t) => {
    (Array.isArray(t) ? t : [t]).forEach((x) => (x.colorSpace = THREE.SRGBColorSpace));
  });
  return (
    <group position={position} rotation={rotation}>
      <mesh position-z={-0.01}>
        <planeGeometry args={[w + 0.1, h + 0.1]} />
        <meshStandardMaterial color="#3b2a22" />
      </mesh>
      <mesh>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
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
        <coneGeometry args={[0.13, 0.28, 3]} />
        <meshStandardMaterial side={THREE.DoubleSide} roughness={0.7} />
      </instancedMesh>
    </group>
  );
}

/** Many round trees in one draw call. */
export function Trees({ spots, seed = 3, palm = false }: { spots: [number, number][]; seed?: number; palm?: boolean }) {
  const trunks = useRef<THREE.InstancedMesh>(null);
  const crowns = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const rnd = seeded(seed);
    const m = new THREE.Object3D();
    const c = new THREE.Color();
    spots.forEach(([x, z], i) => {
      const s = 0.8 + rnd() * 0.6;
      m.position.set(x, (palm ? 1.6 : 0.7) * s, z);
      m.rotation.set(palm ? (rnd() - 0.5) * 0.2 : 0, rnd() * 6, palm ? (rnd() - 0.5) * 0.2 : 0);
      m.scale.set(s, s, s);
      m.updateMatrix();
      trunks.current!.setMatrixAt(i, m.matrix);
      m.position.y = (palm ? 3.3 : 2) * s;
      m.scale.set(s * (palm ? 1.2 : 1), s * (palm ? 0.35 : 1), s * (palm ? 1.2 : 1));
      m.updateMatrix();
      crowns.current!.setMatrixAt(i, m.matrix);
      crowns.current!.setColorAt(i, c.set(palm ? (rnd() > 0.5 ? "#6f9a2c" : "#86b53a") : rnd() > 0.5 ? "#8ca43e" : rnd() > 0.5 ? "#a6bd4a" : "#6e8a2e"));
    });
    trunks.current!.instanceMatrix.needsUpdate = true;
    crowns.current!.instanceMatrix.needsUpdate = true;
    if (crowns.current!.instanceColor) crowns.current!.instanceColor.needsUpdate = true;
  }, [spots, seed, palm]);
  return (
    <group>
      <instancedMesh ref={trunks} args={[undefined, undefined, spots.length]} material={M.wood} castShadow>
        <cylinderGeometry args={[palm ? 0.12 : 0.16, palm ? 0.2 : 0.22, palm ? 3.2 : 1.4, 7]} />
      </instancedMesh>
      <instancedMesh ref={crowns} args={[undefined, undefined, spots.length]} castShadow>
        {palm ? <coneGeometry args={[1.5, 1.2, 7, 1, true]} /> : <icosahedronGeometry args={[1.25, 1]} />}
        <meshStandardMaterial roughness={0.85} flatShading side={palm ? THREE.DoubleSide : THREE.FrontSide} />
      </instancedMesh>
    </group>
  );
}

/** Flower beds: marigold, pink and white dots. */
export function Flowers({ spots, seed = 9 }: { spots: [number, number][]; seed?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const n = spots.length * 14;
  useEffect(() => {
    const rnd = seeded(seed);
    const m = new THREE.Object3D();
    const c = new THREE.Color();
    const cols = ["#f2a20c", "#e8812e", "#e83e8c", "#fdfaf1", "#e6bc2e", "#c2332b"];
    let k = 0;
    spots.forEach(([x, z]) => {
      for (let j = 0; j < 14; j++) {
        m.position.set(x + (rnd() - 0.5) * 2.2, 0.16, z + (rnd() - 0.5) * 1.1);
        m.scale.setScalar(0.6 + rnd() * 0.6);
        m.updateMatrix();
        ref.current!.setMatrixAt(k, m.matrix);
        ref.current!.setColorAt(k, c.set(cols[Math.floor(rnd() * cols.length)]));
        k++;
      }
    });
    ref.current!.instanceMatrix.needsUpdate = true;
    if (ref.current!.instanceColor) ref.current!.instanceColor.needsUpdate = true;
  }, [spots, seed]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, n]}>
      <icosahedronGeometry args={[0.13, 0]} />
      <meshStandardMaterial roughness={0.6} flatShading />
    </instancedMesh>
  );
}

/** A lamp post with a little diya flame that flickers. */
export function Lamp({ position }: { position: [number, number, number] }) {
  const flame = useRef<THREE.Mesh>(null);
  useFrame((s) => {
    if (flame.current) flame.current.scale.y = 1 + Math.sin(s.clock.elapsedTime * 9 + position[0] * 3) * 0.15;
  });
  return (
    <group position={position}>
      <mesh material={M.ink} position-y={1}>
        <cylinderGeometry args={[0.05, 0.07, 2, 8]} />
      </mesh>
      <mesh material={M.terra} position-y={2.05}>
        <cylinderGeometry args={[0.2, 0.08, 0.12, 12]} />
      </mesh>
      <mesh ref={flame} material={M.glow} position-y={2.22}>
        <coneGeometry args={[0.06, 0.2, 8]} />
      </mesh>
    </group>
  );
}
