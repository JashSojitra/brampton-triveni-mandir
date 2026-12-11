"use client";

import { useMemo, useRef } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import * as THREE from "three";
import { Crenellation, Flag, M, Mural, Shikhara } from "./parts";

/** Text drawn onto a canvas, for signs that read in 3D without loading a font. */
export function useSign(text: string, opts: { bg?: string; fg?: string; w?: number; h?: number; size?: number } = {}) {
  const { bg = "#3b2a22", fg = "#f3dc8c", w = 1024, h = 256, size = 110 } = opts;
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d")!;
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#e6bc2e";
    g.lineWidth = 10;
    g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = fg;
    g.font = `800 ${size}px Georgia, serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, w / 2, h / 2 + 6);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, [text, bg, fg, w, h, size]);
}

/* Brampton Triveni Mandir, after the real building: a white crenellated block,
   three shikharas, a lower wing with two small ones, and the murals on its walls. */
export function TriveniMandir(props: ThreeElements["group"]) {
  return (
    <group {...props}>
      <group scale={1.55}>
        {/* garden plinth and front steps */}
        <mesh position-y={0.05} receiveShadow material={M.stone}>
          <boxGeometry args={[7.6, 0.1, 5.2]} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} material={M.stone} position={[0.3, 0.08 + i * 0.06, 2.75 - i * 0.2]} receiveShadow>
            <boxGeometry args={[2.2 - i * 0.2, 0.08, 0.3]} />
          </mesh>
        ))}
        <mesh material={M.ivory} position-y={1.22} castShadow receiveShadow>
          <boxGeometry args={[5, 2.2, 3.6]} />
        </mesh>
        <mesh material={M.ivory} position-y={2.36}>
          <boxGeometry args={[5.1, 0.08, 3.7]} />
        </mesh>
        <Crenellation w={5.1} d={3.7} y={2.47} />
        <Mural src="/img/approach/mural-lakshmi.webp" w={0.95} h={1.1} position={[0.3, 1.5, 1.81]} />
        <Mural src="/img/approach/mural-ganesh.webp" w={0.42} h={0.78} position={[-1.45, 1.5, 1.81]} />
        <Mural src="/img/approach/mural-sign.webp" w={0.9} h={0.24} position={[0.3, 0.7, 1.81]} />
        <Mural src="/img/approach/mural-hanuman.webp" w={0.3} h={0.86} position={[2.51, 1.5, 0.6]} rotation={[0, Math.PI / 2, 0]} />
        <mesh position={[-2.1, 0.55, 1.81]}>
          <planeGeometry args={[0.32, 0.62]} />
          <meshBasicMaterial color="#f3dc8c" toneMapped={false} />
        </mesh>
        <Shikhara h={2.6} r={0.75} position={[0.3, 2.4, -0.1]} />
        <Shikhara h={1.9} r={0.56} position={[-1.3, 2.4, -0.1]} />
        <Shikhara h={1.9} r={0.56} position={[1.9, 2.4, -0.1]} />
        <Flag position={[0.42, 5.4, -0.1]} />
        <Flag position={[-1.2, 4.5, -0.1]} />
        <Flag position={[2.0, 4.5, -0.1]} />
        <group position={[-3.2, 0, 0.3]}>
          <mesh material={M.ivory} position-y={0.86} castShadow>
            <boxGeometry args={[1.4, 1.6, 3]} />
          </mesh>
          <Crenellation w={1.4} d={3} y={1.72} />
          <Shikhara h={0.9} r={0.28} position={[0.2, 1.66, 1.05]} />
          <Shikhara h={0.9} r={0.28} position={[-0.3, 1.66, 1.05]} />
        </group>
      </group>
    </group>
  );
}

/* Badrinaath Ashram, Spring Garden, Guyana. A placeholder until real photos arrive:
   a raised Caribbean-Hindu mandir with a verandah of arches, a saffron band and one tall shikhara. */
export function Ashram(props: ThreeElements["group"]) {
  const sign = useSign("BADRINAATH ASHRAM", { size: 92 });
  return (
    <group {...props}>
      <group scale={1.45}>
        <mesh material={M.terra} position-y={0.3} castShadow receiveShadow>
          <boxGeometry args={[5.4, 0.6, 4.4]} />
        </mesh>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} material={M.terra} position={[0, 0.07 + i * 0.15, 2.65 - i * 0.22]}>
            <boxGeometry args={[1.8, 0.14, 0.3]} />
          </mesh>
        ))}
        <mesh material={M.ivory} position={[0, 1.55, -0.4]} castShadow>
          <boxGeometry args={[4.4, 1.9, 2.8]} />
        </mesh>
        <mesh material={M.saffron} position={[0, 2.38, -0.4]}>
          <boxGeometry args={[4.5, 0.24, 2.9]} />
        </mesh>
        {/* verandah with arches */}
        <mesh material={M.ivory} position={[0, 2.25, 1.55]}>
          <boxGeometry args={[4.6, 0.22, 1.3]} />
        </mesh>
        {[-1.9, -0.95, 0, 0.95, 1.9].map((x) => (
          <group key={x} position={[x, 0, 2.1]}>
            <mesh material={M.ivory} position-y={1.4}>
              <cylinderGeometry args={[0.09, 0.11, 1.6, 10]} />
            </mesh>
            <mesh material={M.gold} position-y={0.62}>
              <cylinderGeometry args={[0.14, 0.14, 0.08, 10]} />
            </mesh>
          </group>
        ))}
        {[-1.425, -0.475, 0.475, 1.425].map((x) => (
          <mesh key={x} material={M.saffron} position={[x, 2.02, 2.1]} rotation-z={Math.PI}>
            <torusGeometry args={[0.47, 0.05, 6, 20, Math.PI]} />
          </mesh>
        ))}
        <mesh position={[0, 2.62, 2.22]}>
          <planeGeometry args={[2.6, 0.65]} />
          <meshBasicMaterial map={sign} toneMapped={false} />
        </mesh>
        <mesh position={[0, 1.2, 1.01]}>
          <planeGeometry args={[0.6, 1]} />
          <meshBasicMaterial color="#f3dc8c" toneMapped={false} />
        </mesh>
        <Shikhara h={3} r={0.85} position={[0, 2.5, -0.6]} mat={M.ivory} />
        <Flag position={[0.1, 6.1, -0.6]} color="#c2332b" scale={1.4} />
        {/* two corner chhatris */}
        {[-1.9, 1.9].map((x) => (
          <group key={x} position={[x, 2.5, -1.5]}>
            {[0, 1, 2, 3].map((k) => (
              <mesh key={k} material={M.ivory} position={[Math.cos((k * Math.PI) / 2 + 0.78) * 0.25, 0.3, Math.sin((k * Math.PI) / 2 + 0.78) * 0.25]}>
                <cylinderGeometry args={[0.035, 0.035, 0.6, 6]} />
              </mesh>
            ))}
            <mesh material={M.saffron} position-y={0.7}>
              <sphereGeometry args={[0.35, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            </mesh>
            <mesh material={M.gold} position-y={1.1}>
              <coneGeometry args={[0.06, 0.25, 8]} />
            </mesh>
          </group>
        ))}
        {/* jhandi flags: the bamboo prayer flags of Guyanese mandirs */}
        {[
          [-2.6, 2.2, "#c2332b"],
          [-2.8, 1.6, "#e6bc2e"],
          [2.7, 2.1, "#e8812e"],
          [2.9, 1.4, "#fdfaf1"],
          [-2.4, 0.9, "#3e94b8"],
        ].map(([x, z, c], i) => (
          <group key={i} position={[x as number, 0, z as number]}>
            <mesh material={M.wood} position-y={1.6}>
              <cylinderGeometry args={[0.03, 0.04, 3.2, 6]} />
            </mesh>
            <JhandiFlag color={c as string} />
          </group>
        ))}
      </group>
    </group>
  );
}

function JhandiFlag({ color }: { color: string }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((s) => {
    if (ref.current) ref.current.rotation.y = Math.sin(s.clock.elapsedTime * 2 + color.length) * 0.4;
  });
  return (
    <mesh ref={ref} position={[0.0, 2.85, 0]}>
      <planeGeometry args={[0.5, 0.5]} />
      <meshStandardMaterial color={color} side={THREE.DoubleSide} />
    </mesh>
  );
}

/* The 50 ft Bhagwan Shiva murti, as in the photos: blue form, tiger-skin robe,
   right hand raised in blessing, the trishul with damaru beside him, crescent moon in his jata. */
export function ShivaMurti(props: ThreeElements["group"]) {
  const blue = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3f7fd6", roughness: 0.45, metalness: 0.1 }), []);
  const robe = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d9822b", roughness: 0.75 }), []);
  const hair = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2a2633", roughness: 0.8 }), []);
  const snake = useMemo(() => new THREE.MeshStandardMaterial({ color: "#4f7a3a", roughness: 0.6 }), []);
  const rudraksha = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6b3a22", roughness: 0.7 }), []);
  const halo = useRef<THREE.Mesh>(null);
  useFrame((s) => {
    if (halo.current) (halo.current.material as THREE.MeshBasicMaterial).opacity = 0.3 + Math.sin(s.clock.elapsedTime * 1.5) * 0.1;
  });

  return (
    <group {...props}>
      {/* octagonal pedestal */}
      <mesh material={M.terra} position-y={0.7} castShadow receiveShadow>
        <cylinderGeometry args={[3, 3.3, 1.4, 8]} />
      </mesh>
      <mesh material={M.gold} position-y={1.42}>
        <cylinderGeometry args={[3.05, 3.05, 0.08, 8]} />
      </mesh>
      <mesh material={M.ivory} position-y={1.75}>
        <cylinderGeometry args={[2.2, 2.4, 0.6, 8]} />
      </mesh>

      <group position-y={2}>
        {/* feet and legs under the robe */}
        {[-0.45, 0.45].map((x) => (
          <mesh key={x} material={blue} position={[x, 0.18, 0.25]}>
            <boxGeometry args={[0.45, 0.36, 0.8]} />
          </mesh>
        ))}
        <mesh material={blue} position={[0, 1.4, 0]}>
          <cylinderGeometry args={[0.75, 0.85, 2.4, 14]} />
        </mesh>
        {/* tiger-skin robe */}
        <mesh material={robe} position={[0, 3.3, 0]} castShadow>
          <cylinderGeometry args={[1.05, 1.45, 3.6, 16]} />
        </mesh>
        <mesh material={M.ink} position={[0, 5.1, 0]}>
          <torusGeometry args={[1.07, 0.09, 8, 28]} />
        </mesh>
        {/* torso */}
        <mesh material={blue} position={[0, 6.6, 0]} castShadow>
          <cylinderGeometry args={[1.35, 1.05, 3, 16]} />
        </mesh>
        <mesh material={blue} position={[0, 8.2, 0]}>
          <sphereGeometry args={[1.38, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        {/* rudraksha mala and serpent */}
        <mesh material={rudraksha} position={[0, 7.4, 0.2]} rotation-x={1.25}>
          <torusGeometry args={[0.95, 0.09, 8, 28]} />
        </mesh>
        <mesh material={snake} position={[0, 8.45, 0.05]} rotation-x={1.45}>
          <torusGeometry args={[0.72, 0.13, 8, 24]} />
        </mesh>
        {/* neck and head */}
        <mesh material={blue} position={[0, 8.75, 0]}>
          <cylinderGeometry args={[0.38, 0.45, 0.6, 12]} />
        </mesh>
        <mesh material={blue} position={[0, 9.55, 0]} scale={[1, 1.15, 1]}>
          <sphereGeometry args={[0.72, 20, 16]} />
        </mesh>
        <mesh material={M.ink} position={[0, 9.55, 0.66]}>
          <boxGeometry args={[0.36, 0.05, 0.05]} />
        </mesh>
        <mesh material={M.red} position={[0, 9.8, 0.7]}>
          <boxGeometry args={[0.06, 0.18, 0.04]} />
        </mesh>
        {/* jata bun with crescent moon */}
        <mesh material={hair} position={[0, 10.45, -0.05]}>
          <coneGeometry args={[0.5, 1.1, 12]} />
        </mesh>
        <mesh material={hair} position={[0, 10.05, -0.1]}>
          <sphereGeometry args={[0.66, 16, 10]} />
        </mesh>
        <mesh material={M.ivory} position={[0.28, 10.6, 0.3]} rotation={[0, 0, 0.6]}>
          <torusGeometry args={[0.2, 0.05, 6, 16, Math.PI]} />
        </mesh>
        <mesh ref={halo} position={[0, 9.7, -0.9]}>
          <circleGeometry args={[1.8, 40]} />
          <meshBasicMaterial color="#f3dc8c" transparent opacity={0.35} toneMapped={false} />
        </mesh>
        {/* right arm raised in blessing */}
        <group position={[1.4, 7.6, 0]}>
          <mesh material={blue} position={[0.35, -0.4, 0]} rotation-z={0.6}>
            <cylinderGeometry args={[0.32, 0.36, 1.6, 10]} />
          </mesh>
          <mesh material={blue} position={[1.0, 0.45, 0.25]} rotation-x={-0.3}>
            <cylinderGeometry args={[0.26, 0.3, 1.6, 10]} />
          </mesh>
          <mesh material={blue} position={[1.05, 1.45, 0.45]} rotation-x={-0.3}>
            <boxGeometry args={[0.55, 0.7, 0.18]} />
          </mesh>
        </group>
        {/* left arm down, holding the trishul */}
        <group position={[-1.45, 7.6, 0]}>
          <mesh material={blue} position={[-0.25, -0.8, 0]} rotation-z={-0.18}>
            <cylinderGeometry args={[0.32, 0.36, 1.8, 10]} />
          </mesh>
          <mesh material={blue} position={[-0.55, -2.2, 0.3]} rotation-x={0.5}>
            <cylinderGeometry args={[0.26, 0.3, 1.5, 10]} />
          </mesh>
        </group>
        {/* trishul with damaru */}
        <group position={[-2.3, 0, 0.8]}>
          <mesh material={M.gold} position-y={6.4} castShadow>
            <cylinderGeometry args={[0.1, 0.1, 12.8, 10]} />
          </mesh>
          <mesh material={M.gold} position-y={12.95}>
            <coneGeometry args={[0.2, 1.1, 8]} />
          </mesh>
          {[-1, 1].map((d) => (
            <group key={d} position={[d * 0.55, 12.2, 0]}>
              <mesh material={M.gold} position-y={0.5}>
                <coneGeometry args={[0.16, 0.9, 8]} />
              </mesh>
              <mesh material={M.gold} position={[-d * 0.28, -0.08, 0]} rotation-z={(d * Math.PI) / 2}>
                <cylinderGeometry args={[0.08, 0.08, 0.6, 8]} />
              </mesh>
            </group>
          ))}
          <group position-y={11.2}>
            <mesh material={M.terraDeep} position-y={0.22}>
              <coneGeometry args={[0.35, 0.45, 12]} />
            </mesh>
            <mesh material={M.terraDeep} position-y={-0.22} rotation-x={Math.PI}>
              <coneGeometry args={[0.35, 0.45, 12]} />
            </mesh>
            <mesh material={M.red} position-y={0.7}>
              <boxGeometry args={[0.5, 0.25, 0.04]} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
