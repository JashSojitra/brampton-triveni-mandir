"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { M } from "./parts";
import { colliders, inWater, REACH, START, stations, WORLD_RADIUS } from "./data";
import { worldStore } from "./store";

const SPEED = 7;
const legGeo = new THREE.CylinderGeometry(0.09, 0.08, 0.6, 8).translate(0, -0.25, 0);
const armGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.55, 8).translate(0, -0.25, 0);
const keys: Record<string, boolean> = {};

function bridgeHeight(x: number, z: number) {
  if (z > 3.2 && z < 8.8 && Math.abs(x) < 6.5) return Math.sin(((x + 6.5) / 13) * Math.PI) * 0.7 + 0.1;
  return 0;
}

/** Push a point out of any round obstacle and keep it inside the world and out of the water. */
function resolve(prev: THREE.Vector3, next: THREE.Vector3) {
  for (const [cx, cz, r] of colliders) {
    const dx = next.x - cx;
    const dz = next.z - cz;
    const d = Math.hypot(dx, dz);
    const min = r + 0.45;
    if (d < min) {
      next.x = cx + (dx / (d || 1)) * min;
      next.z = cz + (dz / (d || 1)) * min;
    }
  }
  const dist = Math.hypot(next.x, next.z);
  if (dist > WORLD_RADIUS) next.multiplyScalar(WORLD_RADIUS / dist);
  if (inWater(next.x, next.z)) {
    // slide along the bank instead of stopping dead
    if (!inWater(next.x, prev.z)) next.z = prev.z;
    else if (!inWater(prev.x, next.z)) next.x = prev.x;
    else next.copy(prev);
  }
  return next;
}

export default function Player() {
  const body = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Mesh>(null);
  const legR = useRef<THREE.Mesh>(null);
  const armL = useRef<THREE.Mesh>(null);
  const armR = useRef<THREE.Mesh>(null);
  const marker = useRef<THREE.Mesh>(null);
  const posRef = useRef(new THREE.Vector3(START[0], 0, START[1]));
  const camRef = useRef(new THREE.Vector3());
  const { camera } = useThree();
  const phase = useRef(0);
  const camPull = useRef(0);
  const heading = useRef(Math.PI);

  const skin = useMemo(() => new THREE.MeshStandardMaterial({ color: "#b07650", roughness: 0.7 }), []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest("input,textarea,select")) return;
      keys[e.key.toLowerCase()] = true;
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(e.key.toLowerCase())) e.preventDefault();
      if (e.key.toLowerCase() === "e" || e.key === "Enter") {
        const { near, open } = worldStore.get();
        if (near && !open) worldStore.set({ open: near });
      }
      if (e.key === "Escape") worldStore.set({ open: null });
    };
    const up = (e: KeyboardEvent) => (keys[e.key.toLowerCase()] = false);
    const jump = (e: Event) => {
      const [x, z] = (e as CustomEvent<[number, number]>).detail;
      posRef.current.set(x, 0, z);
      worldStore.set({ target: null });
    };
    window.addEventListener("world:jump", jump);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    camera.position.set(START[0], 11, START[1] + 14);
    return () => {
      window.removeEventListener("world:jump", jump);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [camera]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const pos = posRef.current;
    const camTarget = camRef.current;
    const { open, target } = worldStore.get();
    const move = new THREE.Vector3();
    if (!open) {
      const f = (keys["w"] || keys["arrowup"] ? 1 : 0) - (keys["s"] || keys["arrowdown"] ? 1 : 0);
      const r = (keys["d"] || keys["arrowright"] ? 1 : 0) - (keys["a"] || keys["arrowleft"] ? 1 : 0);
      if (f || r) {
        move.set(r, 0, -f).normalize();
        if (target) worldStore.set({ target: null });
      } else if (target) {
        move.set(target[0] - pos.x, 0, target[1] - pos.z);
        if (move.length() < 0.35) {
          worldStore.set({ target: null });
          move.set(0, 0, 0);
        } else move.normalize();
      }
    }

    const moving = move.lengthSq() > 0;
    if (moving) {
      const prev = pos.clone();
      const step = SPEED * dt;
      let next = resolve(prev, pos.clone().addScaledVector(move, step));
      // walking straight into something: try sliding round it to either side
      if (next.distanceTo(prev) < step * 0.3) {
        for (const ang of [0.9, -0.9, 1.5, -1.5]) {
          const side = move.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), ang);
          const tryNext = resolve(prev, prev.clone().addScaledVector(side, step));
          if (tryNext.distanceTo(prev) > step * 0.5) {
            next = tryNext;
            break;
          }
        }
      }
      pos.copy(next);
      const want = Math.atan2(move.x, move.z);
      let d = want - heading.current;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      heading.current += d * Math.min(1, dt * 12);
    }
    pos.y = THREE.MathUtils.lerp(pos.y, bridgeHeight(pos.x, pos.z), Math.min(1, dt * 10));

    // walking cycle
    phase.current += dt * (moving ? 11 : 0);
    const swing = moving ? Math.sin(phase.current) * 0.6 : THREE.MathUtils.lerp(legL.current?.rotation.x ?? 0, 0, 0.2);
    if (legL.current && legR.current && armL.current && armR.current) {
      legL.current.rotation.x = swing;
      legR.current.rotation.x = -swing;
      armL.current.rotation.x = -swing * 0.8;
      armR.current.rotation.x = swing * 0.8;
    }
    if (body.current) {
      body.current.position.set(pos.x, pos.y + (moving ? Math.abs(Math.sin(phase.current)) * 0.08 : Math.sin(state.clock.elapsedTime * 2) * 0.02), pos.z);
      body.current.rotation.y = heading.current;
    }
    if (marker.current) {
      marker.current.visible = !!target;
      if (target) marker.current.position.set(target[0], 0.06, target[1]);
      marker.current.rotation.z += dt * 2;
    }

    // camera follows from behind and above, softly
    camTarget.set(pos.x, pos.y + 1.4, pos.z);
    // pull the camera back near the tall murti so all 50 ft of it fits in view
    const nearShiva = Math.hypot(pos.x - 25, pos.z + 6) < 14;
    camPull.current = THREE.MathUtils.lerp(camPull.current, nearShiva ? 1 : 0, Math.min(1, dt * 1.5));
    const desired = new THREE.Vector3(pos.x, pos.y + 12 + camPull.current * 9, pos.z + 15 + camPull.current * 9);
    camTarget.y += camPull.current * 5;
    camera.position.lerp(desired, Math.min(1, dt * 2.6));
    camera.lookAt(camTarget);

    // which station is within reach, and which area we're in
    let near: string | null = null;
    let best = REACH;
    for (const s of stations) {
      const d = Math.hypot(s.pos[0] - pos.x, s.pos[1] - pos.z);
      if (d < best) {
        best = d;
        near = s.id;
      }
    }
    const zone = pos.x < -4 ? "Brampton" : pos.x > 4 ? "Guyana" : "The sangam";
    worldStore.set({ near, zone });
  });

  return (
    <>
      <group ref={body}>
        {/* legs */}
        <mesh ref={legL} material={M.ivory} position={[-0.13, 0.5, 0]} geometry={legGeo} castShadow />
        <mesh ref={legR} material={M.ivory} position={[0.13, 0.5, 0]} geometry={legGeo} castShadow />
        {/* saffron kurta */}
        <mesh material={M.saffron} position-y={0.92} castShadow>
          <cylinderGeometry args={[0.24, 0.34, 0.85, 12]} />
        </mesh>
        <mesh material={M.gold} position-y={1.32}>
          <torusGeometry args={[0.16, 0.035, 6, 16]} />
        </mesh>
        {/* arms */}
        <mesh ref={armL} material={M.saffron} position={[-0.32, 1.25, 0]} geometry={armGeo} />
        <mesh ref={armR} material={M.saffron} position={[0.32, 1.25, 0]} geometry={armGeo} />
        {/* head */}
        <mesh material={skin} position-y={1.58} castShadow>
          <sphereGeometry args={[0.22, 16, 14]} />
        </mesh>
        <mesh material={M.ink} position={[0, 1.66, -0.03]}>
          <sphereGeometry args={[0.215, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2.1]} />
        </mesh>
        <mesh material={M.red} position={[0, 1.62, 0.21]}>
          <boxGeometry args={[0.03, 0.06, 0.02]} />
        </mesh>
        {/* soft shadow disc */}
        <mesh rotation-x={-Math.PI / 2} position-y={0.03}>
          <circleGeometry args={[0.45, 20]} />
          <meshBasicMaterial color="#000" transparent opacity={0.18} />
        </mesh>
      </group>
      <mesh ref={marker} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.35, 0.5, 24, 1, 0, Math.PI * 1.6]} />
        <meshBasicMaterial color="#e6bc2e" toneMapped={false} />
      </mesh>
    </>
  );
}
