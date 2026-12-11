"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { AdaptiveDpr, Environment, Html, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { Bloom, EffectComposer, N8AO, SMAA, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import * as THREE from "three";
import { Sky, Decor } from "./Environment";
import { Bridge, Currents, Ground, Plaza, Water } from "./Terrain";
import { TriveniMandir, Ashram, ShivaMurti } from "./Buildings";
import { SundarkandPavilion, BhajanStage, ChowkiCanopy, Newsstand, NoticeBoard } from "./Stations";
import Player from "./Player";
import { stations, type Station } from "./data";
import { standHeight } from "./landform";
import { live, useWorld, worldStore } from "./store";

const LABEL_NEAR = 15;
const LABEL_FAR = 26;

/** A glowing ring on the ground and a slowly turning gem above each place you can visit. */
function Marker({ s }: { s: Station }) {
  const ring = useRef<THREE.Mesh>(null);
  const gem = useRef<THREE.Mesh>(null);
  const label = useRef<HTMLButtonElement>(null);
  const near = useWorld((st) => st.near === s.id);
  const open = useWorld((st) => st.open);
  const y = standHeight(s.pos[0], s.pos[1]);
  const color = new THREE.Color(s.color);
  useFrame((st) => {
    const t = st.clock.elapsedTime;
    if (ring.current) ring.current.scale.setScalar(1 + Math.sin(t * 3 + s.pos[0]) * 0.05 + (near ? 0.2 : 0));
    if (gem.current) {
      gem.current.rotation.y = t * 1.2;
      gem.current.position.y = 3.1 + Math.sin(t * 2 + s.pos[0]) * 0.12;
      gem.current.visible = !near;
    }
    if (label.current) {
      // labels fade with distance so the screen never fills with overlapping names
      const d = st.camera.position.distanceTo(new THREE.Vector3(s.pos[0], y, s.pos[1]));
      const o = near ? 1 : THREE.MathUtils.clamp((LABEL_FAR - d) / (LABEL_FAR - LABEL_NEAR), 0, 1);
      label.current.style.opacity = String(o);
      label.current.style.pointerEvents = o > 0.3 ? "auto" : "none";
    }
  });
  const go = () => worldStore.set({ target: s.pos });
  return (
    <group position={[s.pos[0], y + 0.04, s.pos[1]]}>
      <mesh
        ref={ring}
        rotation-x={-Math.PI / 2}
        onClick={(e) => {
          e.stopPropagation();
          go();
        }}
      >
        <ringGeometry args={[0.9, 1.08, 64]} />
        <meshBasicMaterial color={color.clone().multiplyScalar(near ? 2 : 1.3)} toneMapped={false} transparent opacity={0.95} depthWrite={false} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.01}>
        <circleGeometry args={[0.9, 64]} />
        <meshBasicMaterial color={s.color} transparent opacity={near ? 0.3 : 0.12} depthWrite={false} />
      </mesh>
      <mesh ref={gem} onClick={(e) => (e.stopPropagation(), go())}>
        <octahedronGeometry args={[0.26, 0]} />
        <meshStandardMaterial color={s.color} emissive={s.color} emissiveIntensity={1.4} metalness={0.3} roughness={0.2} toneMapped={false} />
      </mesh>
      {!open && (
        <Html position={[0, near ? 2.4 : 3.75, 0]} center zIndexRange={[20, 0]}>
          <button
            ref={label}
            type="button"
            onClick={go}
            className={`whitespace-nowrap rounded-full px-3 py-1 text-[12.5px] font-bold shadow-[0_6px_20px_-6px_rgba(59,42,34,.45)] transition-[background,transform] duration-300 ${near ? "scale-105 bg-gold text-ink" : "bg-ivory/95 text-ink hover:bg-gold"}`}
            style={{ opacity: 0 }}
          >
            {s.label}
          </button>
        </Html>
      )}
    </group>
  );
}

function Effects({ high }: { high: boolean }) {
  const bloom = <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.2} intensity={0.9} radius={0.7} />;
  const finish = [<ToneMapping key="t" mode={ToneMappingMode.ACES_FILMIC} />, <Vignette key="v" offset={0.32} darkness={0.42} />, <SMAA key="s" />];
  return high ? (
    <EffectComposer multisampling={0} key="high">
      <N8AO aoRadius={1.4} intensity={1.6} distanceFalloff={0.6} quality="performance" halfRes />
      {bloom}
      {finish}
    </EffectComposer>
  ) : (
    <EffectComposer multisampling={0} key="low">
      {bloom}
      {finish}
    </EffectComposer>
  );
}

/** The sun: its shadow box travels with the visitor so shadows stay crisp everywhere. */
function Sun({ lite }: { lite: boolean }) {
  const ref = useRef<THREE.DirectionalLight>(null);
  useEffect(() => {
    const l = ref.current;
    if (!l) return;
    const c = l.shadow.camera;
    c.left = -26;
    c.right = 26;
    c.top = 26;
    c.bottom = -26;
    c.near = 1;
    c.far = 140;
    c.updateProjectionMatrix();
    l.shadow.bias = -0.0004;
    l.shadow.normalBias = 0.04;
    l.shadow.mapSize.set(lite ? 1024 : 2048, lite ? 1024 : 2048);
  }, [lite]);
  useFrame(() => {
    const l = ref.current;
    if (!l) return;
    // snap to a coarse grid so shadow edges don't shimmer while moving
    const x = Math.round(live.x / 2) * 2;
    const z = Math.round(live.z / 2) * 2;
    l.position.set(x - 42, 30, z - 6);
    l.target.position.set(x, 0, z);
    l.target.updateMatrixWorld();
  });
  return <directionalLight ref={ref} intensity={2.6} color="#ffe2b0" castShadow={!lite} />;
}

/** Compile every shader and upload textures while the title screen is up, then report ready. */
function Warmup() {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let alive = true;
    gl.compileAsync(scene, camera)
      .catch(() => undefined)
      .then(() => {
        if (!alive) return;
        gl.render(scene, camera);
        worldStore.set({ warm: true });
      });
    return () => {
      alive = false;
    };
  }, [gl, scene, camera]);
  return null;
}

function Scene({ lite, high }: { lite: boolean; high: boolean }) {
  return (
    <>
      <Sky />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.2} color="#fff1d6" position={[-6, 8, 4]} scale={[12, 6, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#9fd0e6" position={[6, 6, -6]} scale={[10, 4, 1]} />
        <Lightformer form="ring" intensity={3} color="#ffd38a" position={[-10, 4, -12]} scale={4} />
        <Lightformer form="rect" intensity={0.6} color="#7fa83a" position={[0, -4, 0]} rotation-x={Math.PI / 2} scale={[20, 20, 1]} />
      </Environment>
      <hemisphereLight args={["#d6ecf5", "#6f8f3a", 0.65]} />
      <Sun lite={lite} />

      <group
        onClick={(e) => {
          e.stopPropagation();
          worldStore.set({ target: [e.point.x, e.point.z] });
        }}
      >
        <Ground lite={lite} />
      </group>
      <Water />
      <Currents />
      <Plaza />
      <Bridge />
      <Decor lite={lite} />

      <TriveniMandir position={[-20, 0.3, -6.8]} />
      <SundarkandPavilion position={[-30, 0.3, 0.6]} rotation-y={Math.PI / 2} />
      <BhajanStage position={[-10.5, 0.3, 9.2]} rotation-y={Math.PI} />
      <ChowkiCanopy position={[-31, 0.3, -9.2]} />
      <Newsstand position={[-11.5, 0.3, -5.6]} />
      <NoticeBoard position={[-25.6, 0.3, 13]} rotation-y={Math.PI * 0.5} />
      <Ashram position={[16, 0.35, -6.6]} />
      <ShivaMurti position={[26, 0.35, -6]} rotation-y={-0.3} />

      {stations.map((s) => (
        <Marker key={s.id} s={s} />
      ))}
      <Player />
      {!lite && <Effects high={high} />}
    </>
  );
}

export type Quality = "low" | "medium" | "high";

export default function World({ quality = "high", adaptive = true, paused = false }: { quality?: Quality; adaptive?: boolean; paused?: boolean }) {
  // step the effects down automatically if the device can't keep up
  const [q, setQ] = useState<Quality>(quality);
  const lite = q === "low";
  return (
    <Canvas
      frameloop={paused ? "never" : "always"}
      shadows={lite ? false : "soft"}
      dpr={lite ? [1, 1.25] : q === "medium" ? [1, 1.5] : [1, 1.75]}
      camera={{ position: [-20, 12, 32], fov: 45, near: 0.3, far: 420 }}
      gl={{ antialias: lite, powerPreference: "high-performance", stencil: false }}
      onCreated={({ scene, gl }) => {
        scene.fog = new THREE.Fog("#f3dcaa", 60, 160);
        gl.toneMapping = THREE.ACESFilmicToneMapping;
      }}
    >
      {adaptive && <PerformanceMonitor onDecline={() => setQ((v) => (v === "high" ? "medium" : "low"))} flipflops={2} />}
      <AdaptiveDpr pixelated={false} />
      <Suspense fallback={null}>
        <Scene lite={lite} high={q === "high"} />
        <Warmup />
      </Suspense>
    </Canvas>
  );
}
