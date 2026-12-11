"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { M } from "./parts";
import { colliders, REACH, START, stations, WORLD_RADIUS } from "./data";
import { inWater, onBridge, standHeight } from "./landform";
import { live, worldStore } from "./store";

const SPEED = 7;
const keys: Record<string, boolean> = {};

function walkable(x: number, z: number) {
  return onBridge(x, z) || !inWater(x, z);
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
  if (!walkable(next.x, next.z)) {
    // slide along the bank instead of stopping dead
    if (walkable(next.x, prev.z)) next.z = prev.z;
    else if (walkable(prev.x, next.z)) next.x = prev.x;
    else next.copy(prev);
  }
  return next;
}

/** The visitor is a floating clay diya: it lights the way and tilts as it travels. */
function diyaGeometry() {
  const pts: THREE.Vector2[] = [];
  const prof: [number, number][] = [
    [0.001, 0], [0.16, 0], [0.2, 0.03], [0.3, 0.1], [0.38, 0.2], [0.4, 0.26], [0.37, 0.28], [0.3, 0.22], [0.12, 0.17], [0.001, 0.17],
  ];
  for (const [x, y] of prof) pts.push(new THREE.Vector2(x, y));
  const g = new THREE.LatheGeometry(pts, 48);
  // pinch a spout at the front, where the wick sits
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const a = Math.atan2(x, z);
    const pull = Math.pow(Math.max(0, Math.cos(a)), 8) * 0.22 * (p.getY(i) / 0.28);
    if (Math.hypot(x, z) > 0.01) {
      p.setX(i, x * (1 - pull * 1.5));
      p.setZ(i, z + pull);
    }
  }
  g.computeVertexNormals();
  return g;
}

const flameVert = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const flameFrag = /* glsl */ `
  uniform float uTime; varying vec2 vUv;
  void main() {
    vec2 p = vUv - vec2(0.5, 0.2);
    p.x += sin(vUv.y * 6.0 + uTime * 9.0) * 0.04 * vUv.y;
    float w = mix(0.28, 0.0, smoothstep(0.0, 0.85, vUv.y));
    float d = abs(p.x) / max(w, 0.001);
    float body = (1.0 - smoothstep(0.55, 1.0, d)) * smoothstep(-0.2, 0.05, p.y) * (1.0 - smoothstep(0.6, 0.8, vUv.y));
    vec3 core = vec3(1.0, 0.97, 0.85);
    vec3 edge = vec3(1.0, 0.55, 0.12);
    vec3 col = mix(core, edge, smoothstep(0.0, 0.9, d + vUv.y * 0.6));
    gl_FragColor = vec4(col * 3.0, body);
  }
`;

export default function Player() {
  const body = useRef<THREE.Group>(null);
  const tilt = useRef<THREE.Group>(null);
  const flame = useRef<THREE.Mesh>(null);
  const light = useRef<THREE.PointLight>(null);
  const shadow = useRef<THREE.Mesh>(null);
  const marker = useRef<THREE.Mesh>(null);
  const posRef = useRef(new THREE.Vector3(START[0], 0, START[1]));
  const camRef = useRef(new THREE.Vector3());
  const vel = useRef(new THREE.Vector3());
  const { camera, size } = useThree();
  const camPull = useRef(0);
  const heading = useRef(Math.PI);
  // when the visitor arrives from the globe, the camera drops in from high above
  const arrival = useRef(-1);

  const diya = useMemo(() => diyaGeometry(), []);
  const clay = useMemo(() => new THREE.MeshStandardMaterial({ color: "#b5623d", roughness: 0.55 }), []);
  const flameMat = useMemo(
    () => new THREE.ShaderMaterial({ vertexShader: flameVert, fragmentShader: flameFrag, uniforms: { uTime: { value: 0 } }, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }),
    [],
  );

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
    const clear = () => Object.keys(keys).forEach((k) => (keys[k] = false));
    const jump = (e: Event) => {
      const [x, z] = (e as CustomEvent<[number, number]>).detail;
      posRef.current.set(x, standHeight(x, z), z);
      worldStore.set({ target: null });
    };
    window.addEventListener("world:jump", jump);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    posRef.current.y = standHeight(START[0], START[1]);
    camera.position.set(START[0], 12, START[1] + 16);
    return () => {
      window.removeEventListener("world:jump", jump);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
  }, [camera]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const t = state.clock.elapsedTime;
    const pos = posRef.current;
    const camTarget = camRef.current;
    const { open, target } = worldStore.get();
    const move = new THREE.Vector3();
    if (!open && worldStore.get().phase === "play") {
      const f = (keys["w"] || keys["arrowup"] ? 1 : 0) - (keys["s"] || keys["arrowdown"] ? 1 : 0);
      const r = (keys["d"] || keys["arrowright"] ? 1 : 0) - (keys["a"] || keys["arrowleft"] ? 1 : 0);
      if (f || r) {
        move.set(r, 0, -f).normalize();
        if (target) worldStore.set({ target: null });
      } else if (target) {
        move.set(target[0] - pos.x, 0, target[1] - pos.z);
        const d = move.length();
        if (d < 0.35) {
          worldStore.set({ target: null });
          move.set(0, 0, 0);
        } else move.normalize().multiplyScalar(Math.min(1, d / 1.2 + 0.35));
      }
    }

    // ease velocity so starts and stops feel soft
    vel.current.lerp(move.multiplyScalar(SPEED), Math.min(1, dt * 8));
    const speed = vel.current.length();
    if (speed > 0.05) {
      const prev = pos.clone();
      const step = vel.current.clone().multiplyScalar(dt);
      let next = resolve(prev, pos.clone().add(step));
      // walking straight into something: try sliding round it to either side
      if (next.distanceTo(prev) < step.length() * 0.3) {
        for (const ang of [0.9, -0.9, 1.5, -1.5]) {
          const side = step.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), ang);
          const tryNext = resolve(prev, prev.clone().add(side));
          if (tryNext.distanceTo(prev) > step.length() * 0.5) {
            next = tryNext;
            break;
          }
        }
      }
      pos.x = next.x;
      pos.z = next.z;
      const want = Math.atan2(vel.current.x, vel.current.z);
      let d = want - heading.current;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      heading.current += d * Math.min(1, dt * 10);
    }
    live.x = pos.x;
    live.z = pos.z;
    live.heading = heading.current;
    const ground = standHeight(pos.x, pos.z);
    pos.y = THREE.MathUtils.lerp(pos.y, ground, Math.min(1, dt * 12));
    const hover = 0.55 + Math.sin(t * 2.2) * 0.07;

    if (body.current) {
      body.current.position.set(pos.x, pos.y + hover, pos.z);
      body.current.rotation.y = heading.current;
    }
    if (tilt.current) tilt.current.rotation.x = THREE.MathUtils.lerp(tilt.current.rotation.x, (speed / SPEED) * 0.28, Math.min(1, dt * 6));
    if (flame.current) {
      (flame.current.material as THREE.ShaderMaterial).uniforms.uTime.value = t;
      flame.current.quaternion.copy(camera.quaternion);
      const k = 1 + Math.sin(t * 13) * 0.05 + Math.sin(t * 7.3) * 0.04;
      flame.current.scale.set(1, k + (speed / SPEED) * 0.25, 1);
    }
    if (light.current) light.current.intensity = 6 + Math.sin(t * 11) * 0.8;
    if (shadow.current) {
      shadow.current.position.set(pos.x, ground + 0.03, pos.z);
      (shadow.current.material as THREE.MeshBasicMaterial).opacity = 0.2 - (hover - 0.5) * 0.4;
    }
    if (marker.current) {
      marker.current.visible = !!target;
      if (target) marker.current.position.set(target[0], standHeight(target[0], target[1]) + 0.05, target[1]);
      marker.current.rotation.z += dt * 2;
    }

    // camera follows from behind and above, softly
    camTarget.set(pos.x, pos.y + 1.2, pos.z);
    // pull the camera back near the tall murti so all 50 ft of it fits in view
    const nearShiva = Math.hypot(pos.x - 26, pos.z + 4) < 14;
    camPull.current = THREE.MathUtils.lerp(camPull.current, nearShiva ? 1 : 0, Math.min(1, dt * 1.5));
    // portrait screens see less sideways, so stand the camera further back
    const back = THREE.MathUtils.clamp(1.6 - (size.width / size.height) * 0.6, 1, 1.45);
    const desired = new THREE.Vector3(pos.x, pos.y + (9 + camPull.current * 11) * back, pos.z + (13 + camPull.current * 13) * back);
    camTarget.y += camPull.current * 7.5;
    const phase = worldStore.get().phase;
    if (phase !== "play") {
      camera.position.set(pos.x - 6, 70, pos.z + 40);
      arrival.current = -1;
    } else if (arrival.current < 0) arrival.current = t;
    const since = arrival.current < 0 ? 0 : t - arrival.current;
    // slower follow for the first seconds so the drop from the sky is a smooth glide
    const follow = since < 3 ? 0.6 + since * 0.8 : 3;
    camera.position.lerp(desired, Math.min(1, dt * follow));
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
    const cur = worldStore.get();
    if (cur.near !== near || cur.zone !== zone) worldStore.set({ near, zone });
  });

  return (
    <>
      <group ref={body}>
        <group ref={tilt}>
          <mesh geometry={diya} material={clay} castShadow />
          <mesh material={M.gold} position-y={0.265} rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.385, 0.022, 10, 48]} />
          </mesh>
          {/* ghee and wick */}
          <mesh position-y={0.2} rotation-x={-Math.PI / 2}>
            <circleGeometry args={[0.3, 32]} />
            <meshStandardMaterial color="#f2c14e" roughness={0.2} metalness={0.2} emissive="#a86a10" emissiveIntensity={0.6} />
          </mesh>
          <mesh material={M.ivory} position={[0, 0.26, 0.42]} rotation-x={0.5}>
            <cylinderGeometry args={[0.018, 0.022, 0.12, 8]} />
          </mesh>
          <mesh ref={flame} material={flameMat} position={[0, 0.5, 0.44]}>
            <planeGeometry args={[0.42, 0.7]} />
          </mesh>
          <mesh material={M.glow} position={[0, 0.38, 0.44]}>
            <sphereGeometry args={[0.05, 12, 10]} />
          </mesh>
          <pointLight ref={light} position={[0, 0.7, 0.44]} color="#ffb04a" distance={7} decay={2} intensity={6} />
        </group>
      </group>
      <mesh ref={shadow} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.3, 32]} />
        <meshBasicMaterial color="#2a1a10" transparent opacity={0.2} depthWrite={false} />
      </mesh>
      <mesh ref={marker} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.35, 0.5, 32, 1, 0, Math.PI * 1.6]} />
        <meshBasicMaterial color={new THREE.Color("#ffd877").multiplyScalar(1.5)} toneMapped={false} />
      </mesh>
    </>
  );
}
