"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls, Sparkles, Stars, Float, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { useRouter } from "next/navigation";

import { hotspots, type Hotspot } from "./hotspots";
import { seeded } from "@/lib/rand";

/* ---------- rivers ---------- */

const riverVert = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const riverFrag = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  varying vec2 vUv;
  void main() {
    float edge = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.75, vUv.y);
    float flow = sin((vUv.x * 60.0 - uTime * 2.2) + sin(vUv.y * 8.0) * 1.5) * 0.5 + 0.5;
    float glint = pow(flow, 6.0);
    vec3 col = uColor * (0.75 + 0.35 * flow) + vec3(1.0, 0.95, 0.8) * glint * 0.5;
    gl_FragColor = vec4(col, edge * 0.92);
  }
`;

function ribbonGeometry(curve: THREE.Curve<THREE.Vector3>, width: number, segments = 240) {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const p = curve.getPointAt(t);
    const tan = curve.getTangentAt(t);
    const side = new THREE.Vector3().crossVectors(up, tan).normalize();
    // rivers widen as they approach the sangam
    const w = width * (0.55 + 0.45 * Math.min(1, t * 1.6));
    const a = p.clone().addScaledVector(side, w / 2);
    const b = p.clone().addScaledVector(side, -w / 2);
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z);
    uv.push(t, 0, t, 1);
    if (i < segments) {
      const k = i * 2;
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const SANGAM = new THREE.Vector3(2.4, 0.03, 1.6);

function River({ points, color, width, y }: { points: [number, number][]; color: string; width: number; y: number }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, y, z)));
    return ribbonGeometry(curve, width);
  }, [points, width, y]);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uColor: { value: new THREE.Color(color) } }), [color]);
  useFrame((s) => mat.current && (mat.current.uniforms.uTime.value = s.clock.elapsedTime));
  return (
    <mesh geometry={geo}>
      <shaderMaterial ref={mat} vertexShader={riverVert} fragmentShader={riverFrag} uniforms={uniforms} transparent depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  );
}

function Rivers() {
  const s = [SANGAM.x, SANGAM.z] as [number, number];
  return (
    <group>
      {/* Ganga from the north-west, Yamuna from the north, Saraswati from the east */}
      <River color="#3e94b8" width={1.5} y={0.03} points={[[-14, -9], [-8, -6], [-3, -4.5], [0.5, -1.5], s, [4, 5], [5, 12]]} />
      <River color="#8ca43e" width={1.2} y={0.035} points={[[6, -16], [5.5, -9], [3.4, -4], [2.6, -0.8], s, [3.8, 5.2], [5.2, 12]]} />
      <River color="#e6bc2e" width={1.0} y={0.04} points={[[16, -4], [11, -2.5], [7, 0.2], [4.2, 1.2], s, [4.3, 5.4], [5.4, 12]]} />
    </group>
  );
}

/* ---------- land, water, mandir ---------- */

function Ground() {
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.02}>
        <circleGeometry args={[40, 64]} />
        <meshStandardMaterial color="#0e2c3d" roughness={0.35} metalness={0.2} />
      </mesh>
      {/* the west bank the mandir stands on */}
      <mesh rotation-x={-Math.PI / 2} position={[-5, 0.0, -4]}>
        <circleGeometry args={[6.4, 48]} />
        <meshStandardMaterial color="#2a3b2c" roughness={0.95} />
      </mesh>
    </group>
  );
}

const gold = new THREE.MeshStandardMaterial({ color: "#e6bc2e", metalness: 0.65, roughness: 0.3, emissive: "#6b4f08", emissiveIntensity: 0.35 });
const ivory = new THREE.MeshStandardMaterial({ color: "#fbf7ec", roughness: 0.55, emissive: "#3a3326", emissiveIntensity: 0.35 });
const terra = new THREE.MeshStandardMaterial({ color: "#ab725f", roughness: 0.8 });

function Shikhara({ h, r, position }: { h: number; r: number; position: [number, number, number] }) {
  // a curved temple spire, turned on a lathe
  const pts = useMemo(() => {
    const p: THREE.Vector2[] = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      p.push(new THREE.Vector2(r * Math.pow(1 - t, 0.7) * (1 + 0.08 * Math.sin(t * 40)), t * h));
    }
    return p;
  }, [h, r]);
  return (
    <group position={position}>
      <mesh material={ivory} castShadow>
        <latheGeometry args={[pts, 8]} />
      </mesh>
      {[0.25, 0.5, 0.72].map((t) => (
        <mesh key={t} material={gold} position-y={t * h} rotation-x={Math.PI / 2}>
          <torusGeometry args={[r * Math.pow(1 - t, 0.7) * 1.02, 0.025, 6, 20]} />
        </mesh>
      ))}
      <mesh material={gold} position-y={h + 0.12}>
        <sphereGeometry args={[r * 0.22, 16, 16]} />
      </mesh>
      <mesh material={gold} position-y={h + 0.34}>
        <coneGeometry args={[r * 0.1, 0.3, 12]} />
      </mesh>
    </group>
  );
}

function Crenellation({ w, d, y }: { w: number; d: number; y: number }) {
  // the row of small pointed merlons along the parapet
  const ref = useRef<THREE.InstancedMesh>(null);
  const spots = useMemo(() => {
    const out: [number, number][] = [];
    const step = 0.22;
    for (let x = -w / 2; x <= w / 2 + 1e-3; x += step) out.push([x, d / 2], [x, -d / 2]);
    for (let z = -d / 2 + step; z < d / 2 - 1e-3; z += step) out.push([w / 2, z], [-w / 2, z]);
    return out;
  }, [w, d]);
  useEffect(() => {
    const m = new THREE.Object3D();
    spots.forEach(([x, z], i) => {
      m.position.set(x, y, z);
      m.updateMatrix();
      ref.current!.setMatrixAt(i, m.matrix);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [spots, y]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, spots.length]} material={ivory}>
      <coneGeometry args={[0.07, 0.14, 4]} />
    </instancedMesh>
  );
}

function Mural({ src, w, h, position, rotation = [0, 0, 0] }: { src: string; w: number; h: number; position: [number, number, number]; rotation?: [number, number, number] }) {
  const tex = useTexture(src, (t) => {
    (Array.isArray(t) ? t : [t]).forEach((x) => (x.colorSpace = THREE.SRGBColorSpace));
  });
  return (
    <group position={position} rotation={rotation}>
      <mesh position-z={-0.005}>
        <planeGeometry args={[w + 0.08, h + 0.08]} />
        <meshStandardMaterial color="#2b2b2b" />
      </mesh>
      <mesh>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Flag({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((s) => {
    if (ref.current) ref.current.rotation.y = Math.sin(s.clock.elapsedTime * 2.2 + position[0]) * 0.3;
  });
  return (
    <group position={position}>
      <mesh material={gold}>
        <cylinderGeometry args={[0.012, 0.012, 0.5, 6]} />
      </mesh>
      <mesh ref={ref} position={[0.09, 0.16, 0]}>
        <planeGeometry args={[0.18, 0.11]} />
        <meshBasicMaterial color="#e8692e" side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/* Modelled after the real Brampton Triveni Mandir: a white crenellated block with three
   shikharas, a lower wing with two small ones, and the painted murals on its walls. */
function Mandir() {
  return (
    <group position={[-4.2, 0, -4.6]} rotation-y={0.5}>
      {/* lawn plinth and the ghat steps down to the water */}
      <mesh position-y={0.06} receiveShadow>
        <boxGeometry args={[8.6, 0.12, 5.6]} />
        <meshStandardMaterial color="#3d5a35" roughness={0.95} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} material={terra} position={[0.3, 0.05 + i * 0.05, 3.5 - i * 0.22]}>
          <boxGeometry args={[2.4 - i * 0.2, 0.1, 0.3]} />
        </mesh>
      ))}

      {/* main block */}
      <mesh material={ivory} position-y={1.22} castShadow>
        <boxGeometry args={[5, 2.2, 3.6]} />
      </mesh>
      <mesh material={ivory} position-y={2.36}>
        <boxGeometry args={[5.1, 0.08, 3.7]} />
      </mesh>
      <Crenellation w={5.1} d={3.7} y={2.47} />

      {/* murals on the front and the side, from the real walls */}
      <Mural src="/img/approach/mural-lakshmi.webp" w={0.95} h={1.1} position={[0.3, 1.5, 1.81]} />
      <Mural src="/img/approach/mural-ganesh.webp" w={0.42} h={0.78} position={[-1.45, 1.5, 1.81]} />
      <Mural src="/img/approach/mural-sign.webp" w={0.9} h={0.24} position={[0.3, 0.7, 1.81]} />
      <Mural src="/img/approach/mural-hanuman.webp" w={0.3} h={0.86} position={[2.51, 1.5, 0.6]} rotation={[0, Math.PI / 2, 0]} />
      {/* the door */}
      <mesh position={[-2.1, 0.55, 1.81]}>
        <planeGeometry args={[0.32, 0.62]} />
        <meshBasicMaterial color="#f3dc8c" toneMapped={false} />
      </mesh>

      <Shikhara h={2.6} r={0.75} position={[0.3, 2.4, -0.1]} />
      <Shikhara h={1.9} r={0.56} position={[-1.3, 2.4, -0.1]} />
      <Shikhara h={1.9} r={0.56} position={[1.9, 2.4, -0.1]} />
      <Flag position={[0.42, 5.55, -0.1]} />
      <Flag position={[-1.2, 4.6, -0.1]} />
      <Flag position={[2.0, 4.6, -0.1]} />

      {/* lower wing with two small shikharas */}
      <group position={[-3.2, 0, 0.3]}>
        <mesh material={ivory} position-y={0.86}>
          <boxGeometry args={[1.4, 1.6, 3]} />
        </mesh>
        <Crenellation w={1.4} d={3} y={1.72} />
        <Shikhara h={0.9} r={0.28} position={[0.2, 1.66, 1.05]} />
        <Shikhara h={0.9} r={0.28} position={[-0.3, 1.66, 1.05]} />
      </group>

      {/* night uplights wash the facade */}
      <spotLight position={[0.3, 0.2, 4.6]} angle={0.75} penumbra={0.8} intensity={30} distance={12} color="#ffe6b0" target-position={[0.3, 2.5, 0]} />
      <pointLight position={[0.3, 1.2, 3]} color="#f3dc8c" intensity={4} distance={6} />

      {/* open pavilion where Triveni Vidya classes gather */}
      <group position={[-4.2, 0, 3.4]}>
        <mesh material={terra} position-y={0.08}>
          <cylinderGeometry args={[1.0, 1.1, 0.16, 8]} />
        </mesh>
        {Array.from({ length: 6 }).map((_, i) => {
          const a = (i / 6) * Math.PI * 2;
          return (
            <mesh key={i} material={ivory} position={[Math.cos(a) * 0.8, 0.7, Math.sin(a) * 0.8]}>
              <cylinderGeometry args={[0.05, 0.05, 1.2, 8]} />
            </mesh>
          );
        })}
        <mesh material={gold} position-y={1.5}>
          <coneGeometry args={[1.15, 0.7, 8]} />
        </mesh>
      </group>
    </group>
  );
}

function FloatingDiyas({ count }: { count: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const data = useMemo(
    () =>
      (() => {
        const rnd = seeded(7);
        return Array.from({ length: count }, () => ({
        t: rnd(),
        speed: 0.004 + rnd() * 0.006,
        off: (rnd() - 0.5) * 1.6,
        phase: rnd() * 10,
      }));
      })(),
    [count],
  );
  const curve = useMemo(
    () => new THREE.CatmullRomCurve3([[-1.5, -2.5], [0.5, -0.6], [SANGAM.x, SANGAM.z], [4, 5], [5.2, 12]].map(([x, z]) => new THREE.Vector3(x, 0.08, z))),
    [],
  );
  const m = useMemo(() => new THREE.Object3D(), []);
  useFrame((s, dt) => {
    if (!ref.current) return;
    data.forEach((d, i) => {
      d.t = (d.t + d.speed * dt * 6) % 1;
      const p = curve.getPointAt(d.t);
      m.position.set(p.x + d.off, 0.08 + Math.sin(s.clock.elapsedTime * 2 + d.phase) * 0.02, p.z + d.off * 0.4);
      const sc = Math.sin(d.t * Math.PI);
      m.scale.setScalar(0.6 + sc * 0.6);
      m.updateMatrix();
      ref.current!.setMatrixAt(i, m.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.07, 10, 10]} />
      <meshBasicMaterial color="#ffd877" toneMapped={false} />
    </instancedMesh>
  );
}

/* ---------- hotspots ---------- */

function Spot({ h, active, setActive }: { h: Hotspot; active: string | null; setActive: (id: string | null) => void }) {
  const router = useRouter();
  const ring = useRef<THREE.Mesh>(null);
  useFrame((s) => {
    if (ring.current) {
      const k = 1 + ((s.clock.elapsedTime * 0.8 + h.pos[0]) % 1) * 1.4;
      ring.current.scale.setScalar(k);
      (ring.current.material as THREE.MeshBasicMaterial).opacity = 1.4 - k * 0.6;
    }
  });
  const on = active === h.id;
  return (
    <group position={h.pos}>
      <Float speed={2} floatIntensity={0.4} rotationIntensity={0}>
        <mesh onPointerOver={() => setActive(h.id)} onPointerOut={() => setActive(null)} onClick={() => router.push(h.href)}>
          <sphereGeometry args={[0.16, 20, 20]} />
          <meshBasicMaterial color={on ? "#fff3c4" : "#e6bc2e"} toneMapped={false} />
        </mesh>
        <mesh ref={ring} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[0.2, 0.24, 32]} />
          <meshBasicMaterial color="#f3dc8c" transparent side={THREE.DoubleSide} />
        </mesh>
        <Html center distanceFactor={10} position={[0, 0.55, 0]} zIndexRange={[20, 0]}>
          <button
            type="button"
            onClick={() => router.push(h.href)}
            onPointerEnter={() => setActive(h.id)}
            onPointerLeave={() => setActive(null)}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-left font-semibold shadow-lg transition-all duration-300 ${
              on ? "scale-110 bg-gold text-ink" : "bg-night/80 text-ivory ring-1 ring-ivory/30 backdrop-blur"
            }`}
            style={{ fontSize: 15 }}
          >
            {h.label}
            {on && <span className="block text-xs font-normal opacity-80">{h.hint}</span>}
          </button>
        </Html>
      </Float>
    </group>
  );
}

function IntroCamera() {
  const { camera } = useThree();
  const t = useRef(0);
  useFrame((_, dt) => {
    if (t.current >= 1) return;
    t.current = Math.min(1, t.current + dt / 3.2);
    const e = 1 - Math.pow(1 - t.current, 3);
    camera.position.lerpVectors(new THREE.Vector3(18, 22, 26), new THREE.Vector3(9, 7.5, 13), e);
    camera.lookAt(-1, 0.5, -1.5);
  });
  return null;
}

export default function SangamWorld({ lite = false }: { lite?: boolean }) {
  const [active, setActive] = useState<string | null>(null);
  return (
    <Canvas
      dpr={lite ? [1, 1.25] : [1, 1.75]}
      camera={{ position: [18, 22, 26], fov: 42 }}
      gl={{ antialias: !lite, powerPreference: "high-performance" }}
      onCreated={({ scene }) => {
        scene.fog = new THREE.FogExp2("#0c2433", 0.035);
        scene.background = new THREE.Color("#0c2433");
      }}
    >
      <Suspense fallback={null}>
        <ambientLight intensity={0.7} color="#b6d3e2" />
        <directionalLight position={[-8, 12, 6]} intensity={1.1} color="#ffe2a8" />
        <hemisphereLight args={["#3e94b8", "#0c2433", 0.5]} />
        <Stars radius={60} depth={30} count={lite ? 1200 : 3000} factor={3} fade speed={0.6} />
        <Ground />
        <Rivers />
        <Mandir />
        <FloatingDiyas count={lite ? 24 : 60} />
        <Sparkles count={lite ? 40 : 120} scale={[14, 4, 14]} position={[0, 2, 0]} size={3} speed={0.3} color="#f3dc8c" />
        {/* the sangam itself glows */}
        <mesh position={[SANGAM.x, 0.06, SANGAM.z]} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[1.2, 48]} />
          <meshBasicMaterial color="#f3dc8c" transparent opacity={0.25} toneMapped={false} />
        </mesh>
        <pointLight position={[SANGAM.x, 1.2, SANGAM.z]} color="#f3dc8c" intensity={8} distance={8} />
        {hotspots.map((h) => (
          <Spot key={h.id} h={h} active={active} setActive={setActive} />
        ))}
        <IntroCamera />
        <OrbitControls
          target={[-1, 0.5, -1.5]}
          enableDamping
          dampingFactor={0.06}
          minDistance={7}
          maxDistance={26}
          minPolarAngle={0.35}
          maxPolarAngle={1.35}
          autoRotate
          autoRotateSpeed={0.35}
          enablePan={false}
        />
      </Suspense>
    </Canvas>
  );
}
