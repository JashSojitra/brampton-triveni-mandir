"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, useTexture } from "@react-three/drei";
import * as THREE from "three";

/* The three sangams of Triveni's story, joined by the journey between them. */
const PLACES = [
  { id: "prayag", label: "Prayag, India", lat: 25.43, lon: 81.85 },
  { id: "guyana", label: "Bartica, Guyana", lat: 6.4, lon: -58.62 },
  { id: "brampton", label: "Brampton, Canada", lat: 43.73, lon: -79.76 },
] as const;
const R = 1;
const DIVE_TIME = 2.1;

function toVec(lat: number, lon: number, r = R) {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lon + 180);
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
}

// 1 while the globe idles, falling to 0 as the camera nears the surface; markers and arcs fade with it
const diveFade = { v: 1 };

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function arcCurve(a: THREE.Vector3, b: THREE.Vector3) {
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const lift = 1 + a.angleTo(b) * 0.32;
  mid.normalize().multiplyScalar(lift);
  return new THREE.QuadraticBezierCurve3(a.clone().multiplyScalar(1.005), mid, b.clone().multiplyScalar(1.005));
}

const arcFrag = /* glsl */ `
  uniform float uTime; uniform float uOffset; varying vec2 vUv;
  void main() {
    float head = fract(uTime * 0.28 + uOffset);
    float trail = smoothstep(head - 0.35, head, vUv.x) * step(vUv.x, head);
    float base = 0.28;
    float a = max(base, trail);
    gl_FragColor = vec4(vec3(1.0, 0.78, 0.25) * (1.0 + trail * 2.0), a);
  }
`;
const arcVert = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;

function Arc({ from, to, offset }: { from: THREE.Vector3; to: THREE.Vector3; offset: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const geo = useMemo(() => new THREE.TubeGeometry(arcCurve(from, to), 96, 0.006, 8, false), [from, to]);
  const mat = useMemo(
    () => new THREE.ShaderMaterial({ vertexShader: arcVert, fragmentShader: arcFrag, uniforms: { uTime: { value: 0 }, uOffset: { value: offset } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
    [offset],
  );
  useFrame((s) => {
    if (ref.current) {
      (ref.current.material as THREE.ShaderMaterial).uniforms.uTime.value = s.clock.elapsedTime;
      ref.current.visible = diveFade.v > 0.05;
    }
  });
  return <mesh ref={ref} geometry={geo} material={mat} />;
}

function Marker({ p, label, brampton }: { p: THREE.Vector3; label: string; brampton: boolean }) {
  const ring = useRef<THREE.Mesh>(null);
  const tag = useRef<HTMLSpanElement>(null);
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), p.clone().normalize()), [p]);
  const world = useMemo(() => new THREE.Vector3(), []);
  useFrame((s) => {
    const t = (s.clock.elapsedTime * 0.6 + (brampton ? 0 : 0.5)) % 1;
    if (ring.current) {
      ring.current.scale.setScalar(1 + t * 2.2);
      (ring.current.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - t) * diveFade.v;
      if (ring.current.parent) ring.current.parent.scale.setScalar(Math.max(0.001, diveFade.v));
    }
    if (tag.current && ring.current) {
      // hide the label once its place turns to the far side of the globe
      ring.current.getWorldPosition(world);
      const facing = world.clone().sub(s.camera.position).normalize().dot(world.clone().normalize()) < -0.15;
      tag.current.style.opacity = facing && diveFade.v > 0.5 ? "1" : "0";
    }
  });
  return (
    <group position={p} quaternion={q}>
      <mesh>
        <sphereGeometry args={[0.018, 16, 12]} />
        <meshBasicMaterial color={new THREE.Color("#ffd877").multiplyScalar(2)} toneMapped={false} />
      </mesh>
      <mesh ref={ring}>
        <ringGeometry args={[0.022, 0.03, 40]} />
        <meshBasicMaterial color="#ffd877" transparent toneMapped={false} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <Html position={[0, 0, 0.02]} center zIndexRange={[5, 0]} style={{ pointerEvents: "none" }}>
        <span
          ref={tag}
          className={`block -translate-y-5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow transition-opacity duration-300 ${brampton ? "bg-gold text-ink" : "bg-ivory/90 text-ink"}`}
        >
          {label}
        </span>
      </Html>
    </group>
  );
}

function Planet({ diving, onDived }: { diving: boolean; onDived: () => void }) {
  const tilt = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const holder = useRef<THREE.Group>(null);
  const map = useTexture("/img/globe.webp", (t) => {
    (Array.isArray(t) ? t : [t]).forEach((x) => {
      x.colorSpace = THREE.SRGBColorSpace;
      x.anisotropy = 8;
    });
  });
  const { camera, size } = useThree();
  const pts = useMemo(() => PLACES.map((p) => toVec(p.lat, p.lon)), []);
  const brampton = pts[2];
  const dive = useRef<{ t: number; from: { ry: number; rx: number; x: number; y: number; s: number; z: number } } | null>(null);
  const done = useRef(false);

  const atmo = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
        fragmentShader: `varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 3.0); gl_FragColor = vec4(vec3(0.55, 0.82, 1.0) * f * 1.2, f * 0.8); }`,
      }),
    [],
  );

  // where the globe sits on screen: to the right on wide screens, at the top on tall ones
  const layout = size.width / size.height > 1.05 ? { x: 1.05, y: 0, s: 0.8 } : { x: 0, y: 0.9, s: 0.52 };

  useEffect(() => {
    if (diving && !dive.current && spin.current && tilt.current && holder.current) {
      dive.current = {
        t: 0,
        from: { ry: spin.current.rotation.y, rx: tilt.current.rotation.x, x: holder.current.position.x, y: holder.current.position.y, s: holder.current.scale.x, z: camera.position.z },
      };
    }
  }, [diving, camera]);

  useFrame((s, dt) => {
    if (!spin.current || !tilt.current || !holder.current) return;
    const d = dive.current;
    if (!d) {
      diveFade.v = 1;
      spin.current.rotation.y += dt * 0.12;
      holder.current.position.set(layout.x, layout.y, 0);
      holder.current.scale.setScalar(layout.s);
      return;
    }
    // advance by capped frame time so a slow frame never skips the flight
    d.t += Math.min(dt, 1 / 30);
    const raw = Math.min(1, d.t / DIVE_TIME);
    const k = ease(raw);
    // turn Brampton to face the camera, then fall towards it
    const target = Math.atan2(-brampton.x, brampton.z);
    let delta = target - (d.from.ry % (Math.PI * 2));
    delta = Math.atan2(Math.sin(delta), Math.cos(delta));
    spin.current.rotation.y = d.from.ry + delta * Math.min(1, k * 1.6);
    tilt.current.rotation.x = THREE.MathUtils.lerp(d.from.rx, THREE.MathUtils.degToRad(PLACES[2].lat), Math.min(1, k * 1.6));
    tilt.current.rotation.z = THREE.MathUtils.lerp(0.12, 0, Math.min(1, k * 1.6));
    holder.current.position.set(THREE.MathUtils.lerp(d.from.x, 0, k), THREE.MathUtils.lerp(d.from.y, 0, k), 0);
    holder.current.scale.setScalar(THREE.MathUtils.lerp(d.from.s, 1, k));
    s.camera.position.z = THREE.MathUtils.lerp(d.from.z, 1.3, Math.pow(k, 1.6));
    diveFade.v = 1 - THREE.MathUtils.smoothstep(raw, 0.55, 0.85);
    if (raw >= 1 && !done.current) {
      done.current = true;
      onDived();
    }
  });

  return (
    <group ref={holder}>
      <group ref={tilt} rotation-x={0.32} rotation-z={0.12}>
        <group ref={spin} rotation-y={2.2}>
          <mesh>
            <sphereGeometry args={[R, 96, 64]} />
            <meshStandardMaterial map={map} roughness={0.85} metalness={0} emissive="#0c2433" emissiveIntensity={0.25} />
          </mesh>
          {PLACES.map((p, i) => (
            <Marker key={p.id} p={pts[i]} label={p.label} brampton={p.id === "brampton"} />
          ))}
          <Arc from={pts[0]} to={pts[1]} offset={0} />
          <Arc from={pts[1]} to={pts[2]} offset={0.5} />
        </group>
      </group>
      <mesh material={atmo} scale={1.08}>
        <sphereGeometry args={[R, 64, 48]} />
      </mesh>
    </group>
  );
}

/** A small spinning globe for the world's title screen. When diving, it flies the camera down into Brampton. */
export default function Globe({ diving, onDived }: { diving: boolean; onDived: () => void }) {
  return (
    <Canvas camera={{ position: [0, 0, 4.2], fov: 35, near: 0.01, far: 50 }} dpr={[1, 1.75]} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[-3, 2, 4]} intensity={2.4} color="#fff1d6" />
      <directionalLight position={[4, -1, -2]} intensity={0.6} color="#7fb8d6" />
      <Planet diving={diving} onDived={onDived} />
    </Canvas>
  );
}
