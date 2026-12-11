"use client";

import { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { Sky, Land, Rivers, Bridge, Decor } from "./Environment";
import { TriveniMandir, Ashram, ShivaMurti } from "./Buildings";
import { SundarkandPavilion, BhajanStage, ChowkiCanopy, Newsstand, NoticeBoard } from "./Stations";
import Player from "./Player";
import { stations, type Station } from "./data";
import { useWorld, worldStore } from "./store";

function Marker({ s }: { s: Station }) {
  const ring = useRef<THREE.Mesh>(null);
  const near = useWorld((st) => st.near === s.id);
  const open = useWorld((st) => st.open);
  useFrame((st) => {
    if (!ring.current) return;
    const k = 1 + Math.sin(st.clock.elapsedTime * 3 + s.pos[0]) * 0.06 + (near ? 0.25 : 0);
    ring.current.scale.setScalar(k);
  });
  return (
    <group position={[s.pos[0], 0.06, s.pos[1]]}>
      <mesh
        ref={ring}
        rotation-x={-Math.PI / 2}
        onClick={(e) => {
          e.stopPropagation();
          worldStore.set({ target: s.pos });
        }}
      >
        <ringGeometry args={[0.85, 1.1, 40]} />
        <meshBasicMaterial color={s.color} toneMapped={false} transparent opacity={near ? 1 : 0.85} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.01}>
        <circleGeometry args={[0.85, 40]} />
        <meshBasicMaterial color={s.color} transparent opacity={near ? 0.35 : 0.15} toneMapped={false} />
      </mesh>
      {!open && (
        <Html position={[0, 2.6, 0]} center distanceFactor={14} zIndexRange={[10, 0]}>
          <button
            type="button"
            onClick={() => worldStore.set({ target: s.pos })}
            className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-bold shadow-lg transition-all ${near ? "scale-110 bg-gold text-ink" : "bg-ivory/95 text-ink"}`}
          >
            {s.label}
          </button>
        </Html>
      )}
    </group>
  );
}

function Ground() {
  return (
    <mesh
      rotation-x={-Math.PI / 2}
      position-y={0.04}
      onClick={(e) => {
        e.stopPropagation();
        worldStore.set({ target: [e.point.x, e.point.z] });
      }}
    >
      <planeGeometry args={[110, 110]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  );
}

export default function World({ lite = false }: { lite?: boolean }) {
  return (
    <Canvas
      shadows={!lite}
      dpr={lite ? [1, 1.3] : [1, 1.75]}
      camera={{ position: [-20, 11, 28], fov: 46, near: 0.5, far: 400 }}
      gl={{ antialias: !lite, powerPreference: "high-performance" }}
      onCreated={({ scene }) => {
        scene.fog = new THREE.Fog("#f6dfa6", 55, 140);
      }}
    >
      <Suspense fallback={null}>
        <Sky />
        <hemisphereLight args={["#cfe8f3", "#7fa83a", 0.9]} />
        <ambientLight intensity={0.35} color="#fff2d6" />
        <directionalLight
          position={[-30, 40, 25]}
          intensity={2}
          color="#ffe1a8"
          castShadow={!lite}
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-55}
          shadow-camera-right={55}
          shadow-camera-top={40}
          shadow-camera-bottom={-40}
          shadow-bias={-0.0004}
        />
        <Land />
        <Rivers />
        <Bridge />
        <Decor lite={lite} />

        <TriveniMandir position={[-20, 0, -6.5]} />
        <SundarkandPavilion position={[-30, 0, 1]} rotation-y={Math.PI / 2} />
        <BhajanStage position={[-10.5, 0, 9]} rotation-y={Math.PI} />
        <ChowkiCanopy position={[-31, 0, -9]} />
        <Newsstand position={[-11.5, 0, -5.5]} />
        <NoticeBoard position={[-26, 0, 14]} rotation-y={Math.PI * 0.92} />
        <Ashram position={[15, 0, -6]} />
        <ShivaMurti position={[25, 0, -6]} rotation-y={-0.35} />

        {stations.map((s) => (
          <Marker key={s.id} s={s} />
        ))}
        <Ground />
        <Player />
      </Suspense>
    </Canvas>
  );
}
