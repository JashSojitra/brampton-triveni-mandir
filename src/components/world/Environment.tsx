"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { Bunting, Flowers, Lamp, M, Palms, Trees } from "./parts";
import { groundHeight, RIVERS, WATER_Y } from "./landform";
import { seeded } from "@/lib/rand";

/* ---------- sky: golden hour, blue overhead fading to warm gold, with a soft sun ---------- */
export function Sky() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          top: { value: new THREE.Color("#2f84ad") },
          mid: { value: new THREE.Color("#9fd0e6") },
          bottom: { value: new THREE.Color("#f9d995") },
          sunDir: { value: new THREE.Vector3(-0.8, 0.42, -0.42).normalize() },
        },
        vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `uniform vec3 top; uniform vec3 mid; uniform vec3 bottom; uniform vec3 sunDir; varying vec3 vP;
          void main(){
            float h = vP.y;
            vec3 c = mix(bottom, mid, smoothstep(-0.02, 0.28, h));
            c = mix(c, top, smoothstep(0.28, 0.9, h));
            float s = max(dot(normalize(vP), sunDir), 0.0);
            c += vec3(1.0, 0.82, 0.5) * pow(s, 8.0) * 0.45;
            c += vec3(1.0, 0.95, 0.8) * smoothstep(0.9975, 0.999, s) * 2.0;
            gl_FragColor = vec4(c, 1.0);
          }`,
      }),
    [],
  );
  return (
    <mesh material={mat} renderOrder={-1}>
      <sphereGeometry args={[180, 48, 24]} />
    </mesh>
  );
}

/** Soft cumulus made of overlapping smooth spheres, drifting slowly. */
function Cloud({ position, scale = 1, seed = 1 }: { position: [number, number, number]; scale?: number; seed?: number }) {
  const ref = useRef<THREE.Group>(null);
  const puffs = useMemo(() => {
    const r = seeded(seed);
    return Array.from({ length: 7 }, (_, i) => [(i - 3) * 1.3 + (r() - 0.5), (r() - 0.3) * 0.8 + (3 - Math.abs(i - 3)) * 0.35, (r() - 0.5) * 1.2, 1.2 + (3 - Math.abs(i - 3)) * 0.35 + r() * 0.3]);
  }, [seed]);
  useFrame((_, dt) => {
    if (!ref.current) return;
    ref.current.position.x += dt * 0.5;
    if (ref.current.position.x > 110) ref.current.position.x = -110;
  });
  const white = useMemo(() => new THREE.MeshStandardMaterial({ color: "#fffaf0", roughness: 1, emissive: "#ffe9c4", emissiveIntensity: 0.4, fog: false }), []);
  return (
    <group ref={ref} position={position} scale={scale}>
      {puffs.map(([x, y, z, r], i) => (
        <mesh key={i} material={white} position={[x, y, z]} scale={[1, 0.78, 1]}>
          <sphereGeometry args={[r, 24, 16]} />
        </mesh>
      ))}
    </group>
  );
}

/** Lit diyas drifting down the merged river from the sangam. */
function FloatingDiyas({ count }: { count: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const glow = useRef<THREE.InstancedMesh>(null);
  const curve = useMemo(() => new THREE.CatmullRomCurve3(RIVERS.merged.pts.map(([x, z]) => new THREE.Vector3(x, WATER_Y + 0.05, z))), []);
  const data = useMemo(() => {
    const rnd = seeded(21);
    return Array.from({ length: count }, () => ({ t: rnd(), speed: 0.004 + rnd() * 0.004, off: (rnd() - 0.5) * 4.6, ph: rnd() * 10 }));
  }, [count]);
  const m = useMemo(() => new THREE.Object3D(), []);
  const p = useMemo(() => new THREE.Vector3(), []);
  useFrame((s, dt) => {
    if (!ref.current || !glow.current) return;
    data.forEach((d, i) => {
      d.t = (d.t + d.speed * dt * 4) % 1;
      curve.getPointAt(d.t, p);
      const fade = Math.min(1, d.t * 8, (1 - d.t) * 6);
      m.position.set(p.x + d.off * (0.5 + d.t * 0.5), p.y + Math.sin(s.clock.elapsedTime * 2 + d.ph) * 0.02, p.z);
      m.rotation.set(0, d.ph, 0);
      m.scale.setScalar(fade);
      m.updateMatrix();
      ref.current!.setMatrixAt(i, m.matrix);
      m.position.y += 0.14;
      m.updateMatrix();
      glow.current!.setMatrixAt(i, m.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
    glow.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <instancedMesh ref={ref} args={[undefined, undefined, count]}>
        <cylinderGeometry args={[0.13, 0.07, 0.07, 16]} />
        <meshStandardMaterial color="#b5623d" roughness={0.6} />
      </instancedMesh>
      <instancedMesh ref={glow} args={[undefined, M.glow, count]}>
        <sphereGeometry args={[0.045, 10, 8]} />
      </instancedMesh>
    </group>
  );
}

const westTrees: [number, number][] = [
  [-38, -8], [-37, 4], [-36, 11], [-33, 17], [-27, 19], [-13, 17], [-7.5, 13], [-39, -1], [-35, -15], [-28, -16], [-14, -14], [-9, -11], [-41, 9], [-31, 22], [-44, 0], [-42, -12], [-24, 24], [-15, 23], [-46, 16], [-36, -22], [-22, -20],
];
const eastPalms: [number, number][] = [
  [10, -11], [12, 9], [20, 10], [28, 8], [34, 3], [35, -6], [32, -14], [21, -14], [12, -14], [37, 10], [9.5, 2.5], [40, -2], [16, 14], [30, 15], [42, 6],
];
// a ring of woods on the hills that frame the valley
const hillTrees: [number, number][] = (() => {
  const r = seeded(77);
  const out: [number, number][] = [];
  for (let i = 0; i < 90; i++) {
    const a = r() * Math.PI * 2;
    const d = 46 + r() * 18;
    out.push([Math.cos(a) * d * 1.15, Math.sin(a) * d]);
  }
  return out;
})();
const BED_SPOTS: [number, number][] = [[-25, 8], [-15, 8], [-26, -1.5], [-14, -1.5], [-17, 12.5], [14, 4], [22, 4], [12.5, -3], [23.5, -9.5]];
const LAMP_SPOTS: [number, number][] = [[-24, 9], [-16, 9], [-26, 0], [-14, 0], [-22.5, 16], [12, 5], [24, 3]];

export function Decor({ lite }: { lite: boolean }) {
  return (
    <group>
      <Trees spots={westTrees} seed={4} height={groundHeight} />
      <Palms spots={eastPalms} seed={8} height={groundHeight} />
      <Trees spots={lite ? hillTrees.slice(0, 45) : hillTrees} seed={11} height={groundHeight} />
      <Flowers spots={BED_SPOTS} height={groundHeight} />
      {LAMP_SPOTS.map(([x, z]) => (
        <Lamp key={`${x}${z}`} position={[x, groundHeight(x, z), z]} />
      ))}
      {/* festival bunting criss-crossing the plaza */}
      {[
        [[-24, 3.9, 9], [-16, 3.9, 9]],
        [[-26, 3.9, 0], [-24, 3.9, 9]],
        [[-14, 3.9, 0], [-16, 3.9, 9]],
      ].map(([a, b], i) => (
        <Bunting key={i} a={a as [number, number, number]} b={b as [number, number, number]} sag={0.8} count={20} />
      ))}
      {[[-24, 9], [-16, 9], [-26, 0], [-14, 0]].map(([x, z]) => (
        <mesh key={`p${x}${z}`} material={M.wood} position={[x, 2.1, z]} castShadow>
          <cylinderGeometry args={[0.05, 0.07, 3.6, 10]} />
        </mesh>
      ))}
      <Bunting a={[12, 3.5, 5]} b={[24, 3.5, 3]} sag={1} count={22} />
      {[[12, 5], [24, 3]].map(([x, z]) => (
        <mesh key={`e${x}`} material={M.wood} position={[x, 1.9, z]} castShadow>
          <cylinderGeometry args={[0.05, 0.07, 3.2, 10]} />
        </mesh>
      ))}
      <FloatingDiyas count={lite ? 16 : 34} />
      {!lite && <Sparkles count={70} scale={[70, 6, 44]} position={[-4, 4, 0]} size={3} speed={0.2} color="#f2a20c" />}
      <Cloud position={[-30, 30, -60]} scale={2.2} seed={1} />
      <Cloud position={[15, 34, -70]} scale={2.8} seed={2} />
      <Cloud position={[55, 28, -45]} scale={1.8} seed={3} />
      <Cloud position={[-80, 32, 0]} scale={2.4} seed={4} />
    </group>
  );
}
