"use client";

import { useMemo, useRef } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { Flag, M } from "./parts";
import { useSign } from "./Buildings";

type G = ThreeElements["group"];

function Pillars({ n, r, h, mat = M.ivory }: { n: number; r: number; h: number; mat?: THREE.Material }) {
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const a = (i / n) * Math.PI * 2 + Math.PI / n;
        return (
          <mesh key={i} material={mat} position={[Math.cos(a) * r, h / 2 + 0.2, Math.sin(a) * r]} castShadow>
            <cylinderGeometry args={[0.07, 0.09, h, 8]} />
          </mesh>
        );
      })}
    </>
  );
}

function Picture({ src, w, h, ...rest }: { src: string; w: number; h: number } & G) {
  const tex = useTexture(src, (t) => {
    (Array.isArray(t) ? t : [t]).forEach((x) => (x.colorSpace = THREE.SRGBColorSpace));
  });
  return (
    <group {...rest}>
      <mesh material={M.gold} position-z={-0.02}>
        <boxGeometry args={[w + 0.12, h + 0.12, 0.04]} />
      </mesh>
      <mesh>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** Sundarkand Path pavilion: an open octagonal mandap with Hanuman Ji's saffron flag. */
export function SundarkandPavilion(props: G) {
  return (
    <group {...props}>
      <mesh material={M.stone} position-y={0.1} receiveShadow>
        <cylinderGeometry args={[1.9, 2, 0.2, 8]} />
      </mesh>
      <Pillars n={8} r={1.6} h={2.2} />
      <mesh material={M.saffron} position-y={2.65} castShadow>
        <coneGeometry args={[2.1, 1.1, 8]} />
      </mesh>
      <mesh material={M.gold} position-y={3.3}>
        <sphereGeometry args={[0.16, 12, 12]} />
      </mesh>
      <Picture src="/img/sundarkand-hanuman.webp" w={0.9} h={0.9} position={[0, 1.1, -0.9]} />
      {/* the tall Hanuman dhvaja */}
      <group position={[1.9, 0, 1.4]}>
        <mesh material={M.wood} position-y={2.2}>
          <cylinderGeometry args={[0.04, 0.06, 4.4, 6]} />
        </mesh>
        <BigPennant color="#e8692e" y={4.1} />
      </group>
    </group>
  );
}

function BigPennant({ color, y }: { color: string; y: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.35);
    s.lineTo(1.1, 0);
    s.lineTo(0, -0.35);
    s.closePath();
    return new THREE.ShapeGeometry(s);
  }, []);
  useFrame((st) => {
    if (ref.current) ref.current.rotation.y = Math.sin(st.clock.elapsedTime * 1.8) * 0.35;
  });
  return (
    <mesh ref={ref} geometry={geo} position-y={y}>
      <meshStandardMaterial color={color} side={THREE.DoubleSide} />
    </mesh>
  );
}

/** Bhajan jamming stage: a wooden platform with harmonium, tabla and dholak, and notes rising. */
export function BhajanStage(props: G) {
  const notes = useRef<THREE.Group>(null);
  useFrame((s) => {
    notes.current?.children.forEach((c, i) => {
      const t = (s.clock.elapsedTime * 0.35 + i * 0.27) % 1;
      c.position.y = 1.2 + t * 2.4;
      c.position.x = -0.8 + i * 0.4 + Math.sin(t * 6 + i) * 0.2;
      (c as THREE.Mesh).scale.setScalar(Math.sin(t * Math.PI) * 1.1);
    });
  });
  return (
    <group {...props}>
      <mesh material={M.wood} position-y={0.3} castShadow receiveShadow>
        <boxGeometry args={[4, 0.6, 2.6]} />
      </mesh>
      <mesh material={M.red} position={[0, 0.61, 0.1]}>
        <boxGeometry args={[3.2, 0.02, 2]} />
      </mesh>
      {/* gold arch backdrop */}
      <mesh material={M.gold} position={[0, 1.9, -1.15]}>
        <torusGeometry args={[1.4, 0.12, 8, 30, Math.PI]} />
      </mesh>
      <mesh material={M.blue} position={[0, 1.6, -1.22]}>
        <circleGeometry args={[1.32, 30, 0, Math.PI]} />
      </mesh>
      <mesh material={M.blue} position={[0, 1.05, -1.22]}>
        <planeGeometry args={[2.64, 1.1]} />
      </mesh>
      {/* harmonium */}
      <group position={[-0.7, 0.62, 0]}>
        <mesh material={M.terraDeep} position-y={0.17}>
          <boxGeometry args={[0.8, 0.34, 0.45]} />
        </mesh>
        <mesh material={M.ivory} position={[0, 0.35, 0.12]}>
          <boxGeometry args={[0.7, 0.03, 0.16]} />
        </mesh>
      </group>
      {/* tabla pair */}
      {[0.35, 0.72].map((x, i) => (
        <mesh key={x} material={i ? M.ink : M.terraDeep} position={[x, 0.82, 0.1]}>
          <cylinderGeometry args={[0.16, 0.2, 0.42, 14]} />
        </mesh>
      ))}
      {/* dholak */}
      <mesh material={M.saffron} position={[1.2, 0.8, -0.3]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.18, 0.18, 0.6, 14]} />
      </mesh>
      {/* speakers */}
      {[-1.75, 1.75].map((x) => (
        <mesh key={x} material={M.ink} position={[x, 1.15, -0.8]}>
          <boxGeometry args={[0.45, 1.1, 0.4]} />
        </mesh>
      ))}
      <group ref={notes}>
        {Array.from({ length: 5 }).map((_, i) => (
          <mesh key={i} material={M.glow}>
            <sphereGeometry args={[0.08, 8, 8]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** Mata Ji Chowki: a red and gold canopy over a small shrine with diyas and marigolds. */
export function ChowkiCanopy(props: G) {
  return (
    <group {...props}>
      <mesh material={M.stone} position-y={0.12} receiveShadow>
        <boxGeometry args={[3.4, 0.24, 3]} />
      </mesh>
      {[
        [-1.5, -1.3],
        [1.5, -1.3],
        [-1.5, 1.3],
        [1.5, 1.3],
      ].map(([x, z]) => (
        <mesh key={`${x}${z}`} material={M.gold} position={[x, 1.35, z]}>
          <cylinderGeometry args={[0.06, 0.07, 2.3, 8]} />
        </mesh>
      ))}
      <mesh material={M.red} position-y={2.8} rotation-y={Math.PI / 4} castShadow>
        <coneGeometry args={[2.45, 1.2, 4]} />
      </mesh>
      <mesh material={M.gold} position-y={2.22} rotation-y={Math.PI / 4}>
        <cylinderGeometry args={[2.3, 2.3, 0.1, 4, 1, true]} />
      </mesh>
      {/* shrine */}
      <mesh material={M.red} position={[0, 0.6, -0.7]}>
        <boxGeometry args={[1.4, 0.7, 0.8]} />
      </mesh>
      <mesh material={M.gold} position={[0, 1.15, -0.8]}>
        <boxGeometry args={[0.9, 0.5, 0.06]} />
      </mesh>
      {Array.from({ length: 7 }).map((_, i) => (
        <mesh key={i} material={M.glow} position={[-0.6 + i * 0.2, 1.02, -0.25]}>
          <sphereGeometry args={[0.045, 8, 8]} />
        </mesh>
      ))}
      <Flag position={[0, 3.35, 0]} color="#c2332b" scale={1.3} />
    </group>
  );
}

/** Newsstand: a kiosk with a striped awning, a sign and stacks of newsletters. */
export function Newsstand(props: G) {
  const sign = useSign("NEWS", { size: 150, bg: "#3b2a22" });
  const stripes = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 16;
    const g = c.getContext("2d")!;
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? "#fdfaf1" : "#8ca43e";
      g.fillRect(i * 32, 0, 32, 16);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  return (
    <group {...props}>
      <mesh material={M.leafDark} position-y={0.85} castShadow>
        <boxGeometry args={[2, 1.7, 1.2]} />
      </mesh>
      <mesh material={M.ivory} position={[0, 1.05, 0.61]}>
        <planeGeometry args={[1.7, 0.8]} />
      </mesh>
      {/* newsletter stacks */}
      {[-0.55, 0, 0.55].map((x, i) => (
        <mesh key={x} position={[x, 0.95 + i * 0.02, 0.66]} rotation-x={-0.3}>
          <boxGeometry args={[0.42, 0.55, 0.04]} />
          <meshStandardMaterial color={["#e6bc2e", "#3e94b8", "#e8812e"][i]} />
        </mesh>
      ))}
      <mesh position={[0, 2.05, 0.75]} rotation-x={-0.5}>
        <boxGeometry args={[2.3, 0.04, 0.9]} />
        <meshStandardMaterial map={stripes} />
      </mesh>
      <mesh position={[0, 2.5, 0.2]}>
        <planeGeometry args={[1.5, 0.38]} />
        <meshBasicMaterial map={sign} toneMapped={false} />
      </mesh>
    </group>
  );
}

const FLYERS = ["/img/flyers/tirupati-balaji.webp", "/img/flyers/kathak.webp", "/img/flyers/ask-a-question.webp", "/img/flyers/guitar.webp", "/img/flyers/english.webp"];

/** Notice board: a roofed wooden board pinned with the real flyers. */
export function NoticeBoard(props: G) {
  const sign = useSign("NOTICE BOARD", { size: 104 });
  return (
    <group {...props}>
      {[-1.4, 1.4].map((x) => (
        <mesh key={x} material={M.wood} position={[x, 1.2, 0]}>
          <boxGeometry args={[0.14, 2.4, 0.14]} />
        </mesh>
      ))}
      <mesh material={M.terraDeep} position={[0, 1.45, -0.04]} castShadow>
        <boxGeometry args={[2.8, 1.6, 0.08]} />
      </mesh>
      <mesh material={M.wood} position={[0, 2.5, 0.05]} rotation-x={0.25}>
        <boxGeometry args={[3.2, 0.06, 0.6]} />
      </mesh>
      <mesh position={[0, 2.35, 0.02]}>
        <planeGeometry args={[1.8, 0.34]} />
        <meshBasicMaterial map={sign} toneMapped={false} />
      </mesh>
      {FLYERS.map((src, i) => (
        <Picture key={src} src={src} w={i === 4 ? 0.42 : 0.38} h={i === 4 ? 0.42 : 0.55} position={[-1.05 + i * 0.52, 1.42 + (i % 2) * 0.06, 0.02]} rotation={[0, 0, (i % 2 ? 1 : -1) * 0.04]} />
      ))}
    </group>
  );
}
