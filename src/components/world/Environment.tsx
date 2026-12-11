"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { Bunting, Flowers, Lamp, M, Trees } from "./parts";
import { seeded } from "@/lib/rand";

/* ---------- sky: golden hour, blue overhead fading to warm gold at the horizon ---------- */
export function Sky() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: { top: { value: new THREE.Color("#3e94b8") }, mid: { value: new THREE.Color("#9fd0e6") }, bottom: { value: new THREE.Color("#f6d38a") } },
        vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `uniform vec3 top; uniform vec3 mid; uniform vec3 bottom; varying vec3 vP;
          void main(){ float h = vP.y; vec3 c = mix(bottom, mid, smoothstep(-0.05, 0.25, h)); c = mix(c, top, smoothstep(0.25, 0.85, h)); gl_FragColor = vec4(c,1.0); }`,
      }),
    [],
  );
  return (
    <mesh material={mat} renderOrder={-1}>
      <sphereGeometry args={[160, 32, 16]} />
    </mesh>
  );
}

function Cloud({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (!ref.current) return;
    ref.current.position.x += dt * 0.6;
    if (ref.current.position.x > 90) ref.current.position.x = -90;
  });
  const white = useMemo(() => new THREE.MeshStandardMaterial({ color: "#fffaf0", roughness: 1, emissive: "#fff3dc", emissiveIntensity: 0.35 }), []);
  return (
    <group ref={ref} position={position} scale={scale}>
      {[
        [0, 0, 0, 2.2],
        [2.2, -0.3, 0.4, 1.7],
        [-2.1, -0.4, -0.2, 1.6],
        [0.8, 0.9, 0, 1.5],
      ].map(([x, y, z, r], i) => (
        <mesh key={i} material={white} position={[x, y, z]}>
          <sphereGeometry args={[r, 14, 10]} />
        </mesh>
      ))}
    </group>
  );
}

/* ---------- land, paths, plazas ---------- */
const sand = new THREE.MeshStandardMaterial({ color: "#f2ead6", roughness: 1 });
const grass = new THREE.MeshStandardMaterial({ color: "#9cc04a", roughness: 1 });
const grassDeep = new THREE.MeshStandardMaterial({ color: "#7fa83a", roughness: 1 });
const tile = new THREE.MeshStandardMaterial({ color: "#efd9a8", roughness: 0.9 });
const waterBed = new THREE.MeshStandardMaterial({ color: "#2b6f8c", roughness: 0.3, metalness: 0.2 });

function Path({ from, to, w = 2.2 }: { from: [number, number]; to: [number, number]; w?: number }) {
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  const len = Math.hypot(dx, dz);
  return (
    <mesh material={sand} position={[(from[0] + to[0]) / 2, 0.03, (from[1] + to[1]) / 2]} rotation={[-Math.PI / 2, 0, -Math.atan2(dz, dx)]} receiveShadow>
      <planeGeometry args={[len, w]} />
    </mesh>
  );
}

export function Land() {
  return (
    <group>
      {/* water bed under everything */}
      <mesh rotation-x={-Math.PI / 2} position-y={-0.25} material={waterBed}>
        <circleGeometry args={[150, 48]} />
      </mesh>
      {/* west bank: Brampton */}
      <mesh rotation-x={-Math.PI / 2} position={[-24, 0, 2]} material={grass} receiveShadow>
        <circleGeometry args={[22, 48]} />
      </mesh>
      {/* east bank: Guyana */}
      <mesh rotation-x={-Math.PI / 2} position={[22, 0, 0]} material={grassDeep} receiveShadow>
        <circleGeometry args={[19, 48]} />
      </mesh>
      {/* plaza in front of the mandir */}
      <mesh rotation-x={-Math.PI / 2} position={[-20, 0.02, 3]} material={tile} receiveShadow>
        <circleGeometry args={[7, 40]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[-20, 0.025, 3]} material={M.gold}>
        <ringGeometry args={[2.2, 2.4, 40]} />
      </mesh>
      {/* ashram courtyard */}
      <mesh rotation-x={-Math.PI / 2} position={[19, 0.02, 1]} material={tile} receiveShadow>
        <circleGeometry args={[6.5, 40]} />
      </mesh>
      <Path from={[-20, 17]} to={[-20, 3]} />
      <Path from={[-20, 12]} to={[-26, 12]} w={1.6} />
      <Path from={[-20, 3]} to={[-30, 3.5]} />
      <Path from={[-20, 3]} to={[-10.5, 6]} />
      <Path from={[-20, 3]} to={[-31, -5]} w={1.8} />
      <Path from={[-20, 3]} to={[-11.5, -2.5]} w={1.8} />
      <Path from={[-14, 6]} to={[-6, 6]} w={2.4} />
      <Path from={[6, 6]} to={[16, 2]} w={2.4} />
      <Path from={[19, 1]} to={[25, -1.5]} w={2} />
    </group>
  );
}

/* ---------- the three rivers and their sangam ---------- */
const riverVert = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const riverFrag = `uniform float uTime; uniform vec3 uColor; varying vec2 vUv;
  void main(){
    float edge = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.82, vUv.y);
    float flow = sin((vUv.x * 70.0 - uTime * 2.4) + sin(vUv.y * 9.0) * 1.6) * 0.5 + 0.5;
    vec3 col = uColor * (0.85 + 0.25 * flow) + vec3(1.0, 0.97, 0.85) * pow(flow, 8.0) * 0.45;
    gl_FragColor = vec4(col, edge * 0.95);
  }`;

function ribbon(curve: THREE.Curve<THREE.Vector3>, w0: number, w1: number, segs = 220) {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const p = curve.getPointAt(t);
    const side = new THREE.Vector3().crossVectors(up, curve.getTangentAt(t)).normalize();
    const w = THREE.MathUtils.lerp(w0, w1, t);
    const a = p.clone().addScaledVector(side, w / 2);
    const b = p.clone().addScaledVector(side, -w / 2);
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

function River({ pts, color, w0, w1, y }: { pts: [number, number][]; color: string; w0: number; w1: number; y: number }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const geo = useMemo(() => ribbon(new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, y, z))), w0, w1), [pts, w0, w1, y]);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uColor: { value: new THREE.Color(color) } }), [color]);
  useFrame((s) => mat.current && (mat.current.uniforms.uTime.value = s.clock.elapsedTime));
  return (
    <mesh geometry={geo}>
      <shaderMaterial ref={mat} vertexShader={riverVert} fragmentShader={riverFrag} uniforms={uniforms} transparent depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  );
}

export function Rivers() {
  return (
    <group>
      <River color="#3e94b8" w0={3} w1={4.2} y={0.05} pts={[[-16, -46], [-11, -30], [-5, -14], [-1, -5], [0, 0], [0.4, 14], [1.5, 46]]} />
      <River color="#8ca43e" w0={2.6} w1={3.6} y={0.06} pts={[[0, -48], [1, -30], [0.6, -14], [0.2, -5], [0, 0], [0.4, 14], [1.5, 46]]} />
      <River color="#e6bc2e" w0={2.2} w1={3.2} y={0.07} pts={[[16, -46], [11, -30], [5, -14], [1, -5], [0, 0], [0.4, 14], [1.5, 46]]} />
      {/* the sangam glows where the three meet */}
      <mesh position={[0, 0.09, -1]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[2.4, 40]} />
        <meshBasicMaterial color="#f3dc8c" transparent opacity={0.4} toneMapped={false} />
      </mesh>
      <Sangam />
    </group>
  );
}

function Sangam() {
  const ring = useRef<THREE.Mesh>(null);
  useFrame((s) => {
    if (!ring.current) return;
    const k = 1 + ((s.clock.elapsedTime * 0.4) % 1) * 1.8;
    ring.current.scale.setScalar(k);
    (ring.current.material as THREE.MeshBasicMaterial).opacity = 0.7 - (k - 1) * 0.38;
  });
  return (
    <mesh ref={ring} position={[0, 0.1, -1]} rotation-x={-Math.PI / 2}>
      <ringGeometry args={[2.2, 2.4, 48]} />
      <meshBasicMaterial color="#fff3c4" transparent toneMapped={false} />
    </mesh>
  );
}

/** A gently arched footbridge across the merged river. */
export function Bridge() {
  const deck = useMemo(() => {
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-6.5, 0.05, 0), new THREE.Vector3(0, 1.4, 0), new THREE.Vector3(6.5, 0.05, 0));
    return new THREE.TubeGeometry(curve, 40, 0.05, 4, false);
  }, []);
  return (
    <group position={[0, 0, 6]}>
      {Array.from({ length: 27 }).map((_, i) => {
        const t = i / 26;
        const x = -6.5 + t * 13;
        const y = 0.05 + Math.sin(t * Math.PI) * 0.7;
        return (
          <mesh key={i} material={M.wood} position={[x, y, 0]} rotation-z={Math.cos(t * Math.PI) * -0.2}>
            <boxGeometry args={[0.46, 0.1, 2.4]} />
          </mesh>
        );
      })}
      {[-1.15, 1.15].map((z) => (
        <mesh key={z} geometry={deck} material={M.gold} position={[0, 0.75, z]} />
      ))}
      {[-6.2, -3, 0, 3, 6.2].map((x) =>
        [-1.15, 1.15].map((z) => (
          <mesh key={`${x}${z}`} material={M.terraDeep} position={[x, 0.45 + Math.sin(((x + 6.5) / 13) * Math.PI) * 0.7, z]}>
            <cylinderGeometry args={[0.06, 0.06, 0.9, 6]} />
          </mesh>
        )),
      )}
    </group>
  );
}

function FloatingDiyas({ count }: { count: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const data = useMemo(() => {
    const rnd = seeded(21);
    return Array.from({ length: count }, () => ({ t: rnd(), speed: 0.006 + rnd() * 0.008, off: (rnd() - 0.5) * 2.2, ph: rnd() * 10 }));
  }, [count]);
  const m = useMemo(() => new THREE.Object3D(), []);
  useFrame((s, dt) => {
    if (!ref.current) return;
    data.forEach((d, i) => {
      d.t = (d.t + d.speed * dt * 5) % 1;
      const z = -2 + d.t * 44;
      m.position.set(0.4 + z * 0.03 + d.off, 0.14 + Math.sin(s.clock.elapsedTime * 2 + d.ph) * 0.03, z);
      m.scale.setScalar(Math.sin(d.t * Math.PI) * 1.2 + 0.2);
      m.updateMatrix();
      ref.current!.setMatrixAt(i, m.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.09, 8, 8]} />
      <meshBasicMaterial color="#ffd877" toneMapped={false} />
    </instancedMesh>
  );
}

function ZoneLabel({ position, title, sub }: { position: [number, number, number]; title: string; sub: string }) {
  return (
    <Html position={position} center distanceFactor={22} zIndexRange={[5, 0]} pointerEvents="none">
      <div className="whitespace-nowrap text-center">
        <p className="font-display text-[26px] font-black leading-none text-ink [text-shadow:0_2px_0_rgba(253,250,241,.9)]">{title}</p>
        <p className="mt-1 text-[13px] font-bold text-terra-deep">{sub}</p>
      </div>
    </Html>
  );
}

const westTrees: [number, number][] = [
  [-38, -8], [-36, 4], [-35, 10], [-33, 15], [-27, 16], [-12, 16], [-7, 13], [-38, -2], [-34, -14], [-27, -15], [-14, -13], [-9, -10], [-8, 0], [-40, 9], [-30, 19],
];
const eastPalms: [number, number][] = [
  [10, -10], [12, 8], [20, 9], [27, 7], [33, 2], [34, -6], [31, -13], [21, -14], [12, -14], [36, 9], [9, 2],
];

export function Decor({ lite }: { lite: boolean }) {
  return (
    <group>
      <Trees spots={westTrees} seed={4} />
      <Trees spots={eastPalms} seed={8} palm />
      <Flowers spots={[[-25, 8], [-15, 8], [-25, -1], [-15, -1], [-17, 12], [16, 6], [22, 6], [13, -3]]} />
      {[[-24, 9], [-16, 9], [-26, 0], [-14, 0], [-20, 16], [12, 5], [26, 3]].map(([x, z]) => (
        <Lamp key={`${x}${z}`} position={[x, 0, z]} />
      ))}
      {/* festival bunting criss-crossing the plaza */}
      {[
        [[-24, 3.6, 9], [-16, 3.6, 9]],
        [[-26, 3.6, 0], [-24, 3.6, 9]],
        [[-14, 3.6, 0], [-16, 3.6, 9]],
        [[-26, 3.6, 0], [-14, 3.6, 0]],
      ].map(([a, b], i) => (
        <Bunting key={i} a={a as [number, number, number]} b={b as [number, number, number]} sag={0.8} count={20} />
      ))}
      {[[-24, 9], [-16, 9], [-26, 0], [-14, 0]].map(([x, z]) => (
        <mesh key={`p${x}${z}`} material={M.wood} position={[x, 1.8, z]}>
          <cylinderGeometry args={[0.06, 0.08, 3.6, 6]} />
        </mesh>
      ))}
      <Bunting a={[12, 3.2, 5]} b={[26, 3.2, 3]} sag={1} count={22} />
      {[[12, 5], [26, 3]].map(([x, z]) => (
        <mesh key={`e${x}`} material={M.wood} position={[x, 1.6, z]}>
          <cylinderGeometry args={[0.06, 0.08, 3.2, 6]} />
        </mesh>
      ))}
      <FloatingDiyas count={lite ? 18 : 40} />
      <Sparkles count={lite ? 40 : 110} scale={[80, 8, 50]} position={[0, 4, 0]} size={3.5} speed={0.25} color="#f2a20c" />
      <Cloud position={[-30, 26, -40]} scale={1.6} />
      <Cloud position={[10, 30, -50]} scale={2} />
      <Cloud position={[40, 24, -30]} scale={1.3} />
      <Cloud position={[-60, 28, 10]} scale={1.8} />
      <ZoneLabel position={[-20, 9.5, -9]} title="Brampton" sub="Triveni Mandir, Canada" />
      <ZoneLabel position={[15, 10, -9]} title="Guyana" sub="Badrinaath Ashram, Essequibo Coast" />
      <ZoneLabel position={[0, 2.2, -4]} title="The sangam" sub="Ganga, Yamuna, Saraswati" />
    </group>
  );
}
