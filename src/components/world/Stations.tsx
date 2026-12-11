"use client";

import { useMemo, useRef } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { RoundedBox, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { Flag, M } from "./parts";
import { Pillar, useSign } from "./Buildings";

type G = ThreeElements["group"];

const lathe = (pts: [number, number][], segs = 32) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), segs);

function Picture({ src, w, h, ...rest }: { src: string; w: number; h: number } & G) {
  const tex = useTexture(src, (t) => {
    (Array.isArray(t) ? t : [t]).forEach((x) => {
      x.colorSpace = THREE.SRGBColorSpace;
      x.anisotropy = 8;
    });
  });
  return (
    <group {...rest}>
      <RoundedBox args={[w + 0.1, h + 0.1, 0.04]} radius={0.018} smoothness={2} material={M.gold} position-z={-0.025} />
      <mesh>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** A cloth pennant that ripples along its length. */
function Pennant({ color, y, len = 1.1 }: { color: string; y: number; len?: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const { geo, base } = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.35);
    s.lineTo(len, 0);
    s.lineTo(0, -0.35);
    s.closePath();
    const g = new THREE.ShapeGeometry(s, 1);
    // subdivide along x so it can wave
    const fine = new THREE.PlaneGeometry(len, 0.7, 16, 4).translate(len / 2, 0, 0);
    const p = fine.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      p.setY(i, p.getY(i) * (1 - x / len));
    }
    g.dispose();
    return { geo: fine, base: Float32Array.from(p.array) };
  }, [len]);
  useFrame((st) => {
    if (!ref.current) return;
    const p = ref.current.geometry.attributes.position as THREE.BufferAttribute;
    const t = st.clock.elapsedTime * 3;
    for (let i = 0; i < p.count; i++) {
      const x = base[i * 3];
      p.setZ(i, Math.sin(x * 4 - t) * 0.12 * (x / len));
    }
    p.needsUpdate = true;
  });
  return (
    <mesh ref={ref} geometry={geo} position-y={y}>
      <meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={0.8} />
    </mesh>
  );
}

/** Sundarkand Path pavilion: an open octagonal mandap under a bell-shaped saffron dome, Hanuman Ji's flag beside it. */
export function SundarkandPavilion(props: G) {
  const geos = useMemo(
    () => ({
      plinth: lathe([[0.001, 0], [2.15, 0], [2.15, 0.12], [2.0, 0.16], [2.0, 0.3], [0.001, 0.3]], 8),
      dome: lathe([[0.001, 0], [2.25, 0], [2.3, 0.08], [2.0, 0.16], [1.85, 0.5], [1.55, 0.95], [1.05, 1.3], [0.45, 1.5], [0.12, 1.62], [0.001, 1.64]], 8),
      eave: lathe([[2.0, 0], [2.4, -0.18], [2.42, -0.12], [2.05, 0.06]], 8),
    }),
    [],
  );
  return (
    <group {...props}>
      <mesh geometry={geos.plinth} material={M.stone} receiveShadow castShadow />
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
        return <Pillar key={i} h={2.2} r={0.075} position={[Math.cos(a) * 1.7, 0.3, Math.sin(a) * 1.7]} />;
      })}
      <group position-y={2.5}>
        <mesh geometry={geos.eave} material={M.ivory} rotation-y={Math.PI / 8} castShadow />
        <mesh geometry={geos.dome} material={M.saffron} rotation-y={Math.PI / 8} castShadow />
        <mesh material={M.gold} position-y={1.75}>
          <sphereGeometry args={[0.18, 24, 16]} />
        </mesh>
        <mesh material={M.gold} position-y={2.05}>
          <coneGeometry args={[0.06, 0.4, 16]} />
        </mesh>
      </group>
      {/* a low vyasa peetha with the Hanuman picture */}
      <RoundedBox args={[1.1, 0.4, 0.6]} radius={0.05} smoothness={2} position={[0, 0.5, -0.9]} material={M.red} castShadow />
      <Picture src="/img/sundarkand-hanuman.webp" w={0.85} h={0.85} position={[0, 1.25, -1.05]} rotation-x={-0.08} />
      {[-0.35, 0.35].map((x) => (
        <mesh key={x} material={M.glow} position={[x, 0.76, -0.75]}>
          <sphereGeometry args={[0.04, 10, 8]} />
        </mesh>
      ))}
      {/* the tall Hanuman dhvaja */}
      <group position={[2.2, 0, 1.6]}>
        <mesh material={M.wood} position-y={2.4}>
          <cylinderGeometry args={[0.035, 0.055, 4.8, 10]} />
        </mesh>
        <mesh material={M.gold} position-y={4.85}>
          <sphereGeometry args={[0.07, 12, 10]} />
        </mesh>
        <Pennant color="#e8692e" y={4.4} />
      </group>
    </group>
  );
}

/** Bhajan jamming stage: a wooden platform with harmonium, tabla and dholak, and glowing notes rising. */
export function BhajanStage(props: G) {
  const notes = useRef<THREE.Group>(null);
  useFrame((s) => {
    notes.current?.children.forEach((c, i) => {
      const t = (s.clock.elapsedTime * 0.3 + i * 0.2) % 1;
      c.position.set(-1 + i * 0.4 + Math.sin(t * 6 + i) * 0.2, 1.3 + t * 2.6, Math.cos(t * 4 + i) * 0.2);
      c.scale.setScalar(Math.sin(t * Math.PI));
    });
  });
  const geos = useMemo(() => {
    const arch = new THREE.Shape();
    arch.moveTo(-1.55, 0);
    arch.lineTo(-1.55, 1.6);
    arch.quadraticCurveTo(-1.55, 2.65, 0, 2.95);
    arch.quadraticCurveTo(1.55, 2.65, 1.55, 1.6);
    arch.lineTo(1.55, 0);
    arch.closePath();
    const inner = new THREE.Path();
    inner.moveTo(-1.32, 0);
    inner.lineTo(-1.32, 1.6);
    inner.quadraticCurveTo(-1.32, 2.45, 0, 2.7);
    inner.quadraticCurveTo(1.32, 2.45, 1.32, 1.6);
    inner.lineTo(1.32, 0);
    inner.closePath();
    const frame = arch.clone();
    frame.holes.push(inner);
    return {
      frame: new THREE.ExtrudeGeometry(frame, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 24 }),
      back: new THREE.ShapeGeometry(arch, 24),
      tabla: lathe([[0.001, 0], [0.15, 0], [0.19, 0.18], [0.17, 0.36], [0.15, 0.4], [0.001, 0.4]], 24),
      bayan: lathe([[0.001, 0], [0.12, 0], [0.24, 0.12], [0.25, 0.22], [0.2, 0.32], [0.001, 0.32]], 24),
      dholak: lathe([[0.001, -0.32], [0.16, -0.32], [0.2, -0.1], [0.2, 0.1], [0.16, 0.32], [0.001, 0.32]], 24),
    };
  }, []);
  return (
    <group {...props}>
      <RoundedBox args={[4.2, 0.6, 2.8]} radius={0.06} smoothness={3} position-y={0.3} material={M.wood} castShadow receiveShadow />
      {[0, 1].map((i) => (
        <RoundedBox key={i} args={[1.4, 0.2, 0.3]} radius={0.04} smoothness={2} position={[0, 0.1 + i * 0.2, 1.55 - i * 0.25]} material={M.wood} castShadow />
      ))}
      <RoundedBox args={[3.4, 0.03, 2.1]} radius={0.01} smoothness={2} position={[0, 0.61, 0.1]} material={M.red} receiveShadow />
      {/* gold arch backdrop */}
      <group position={[0, 0.6, -1.25]}>
        <mesh geometry={geos.back} material={M.blue} position-z={-0.01} />
        <mesh geometry={geos.frame} material={M.gold} castShadow />
      </group>
      {/* harmonium */}
      <group position={[-0.75, 0.62, 0.05]}>
        <RoundedBox args={[0.8, 0.32, 0.46]} radius={0.04} smoothness={2} position-y={0.16} material={M.terraDeep} castShadow />
        <RoundedBox args={[0.7, 0.03, 0.16]} radius={0.01} smoothness={1} position={[0, 0.34, 0.12]} material={M.ivory} />
        <RoundedBox args={[0.72, 0.18, 0.04]} radius={0.015} smoothness={1} position={[0, 0.24, -0.25]} material={M.ink} />
      </group>
      {/* tabla pair */}
      <mesh geometry={geos.tabla} material={M.terraDeep} position={[0.35, 0.62, 0.1]} castShadow />
      <mesh geometry={geos.bayan} material={M.ink} position={[0.78, 0.62, 0.12]} castShadow />
      {/* dholak */}
      <mesh geometry={geos.dholak} material={M.saffron} position={[1.3, 0.83, -0.35]} rotation-z={Math.PI / 2} castShadow />
      <group ref={notes}>
        {Array.from({ length: 6 }).map((_, i) => (
          <mesh key={i} material={M.glow}>
            <sphereGeometry args={[0.07, 12, 10]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** Mata Ji Chowki: a red canopy with gold fringe over a small shrine with diyas. */
export function ChowkiCanopy(props: G) {
  const geos = useMemo(
    () => ({
      roof: lathe([[0.001, 1.25], [0.2, 1.15], [0.8, 0.75], [1.5, 0.35], [2.1, 0.08], [2.3, 0], [2.25, -0.04], [0.001, 0.05]], 4),
    }),
    [],
  );
  return (
    <group {...props}>
      <RoundedBox args={[3.6, 0.26, 3.2]} radius={0.06} smoothness={3} position-y={0.13} material={M.stone} receiveShadow castShadow />
      {[
        [-1.5, -1.3],
        [1.5, -1.3],
        [-1.5, 1.3],
        [1.5, 1.3],
      ].map(([x, z]) => (
        <Pillar key={`${x}${z}`} h={2.2} r={0.06} position={[x, 0.26, z]} mat={M.gold} />
      ))}
      <group position-y={2.5}>
        <mesh geometry={geos.roof} material={M.red} rotation-y={Math.PI / 4} castShadow />
        {/* scalloped gold fringe */}
        {Array.from({ length: 28 }).map((_, i) => {
          const side = Math.floor(i / 7);
          const t = ((i % 7) + 0.5) / 7 - 0.5;
          const e = 1.6;
          const pos: [number, number, number] = side === 0 ? [t * e * 2, -0.1, e] : side === 1 ? [e, -0.1, -t * e * 2] : side === 2 ? [-t * e * 2, -0.1, -e] : [-e, -0.1, t * e * 2];
          return (
            <mesh key={i} material={M.gold} position={pos}>
              <sphereGeometry args={[0.07, 10, 8]} />
            </mesh>
          );
        })}
        <mesh material={M.gold} position-y={1.32}>
          <sphereGeometry args={[0.12, 16, 12]} />
        </mesh>
      </group>
      {/* shrine */}
      <RoundedBox args={[1.4, 0.7, 0.8]} radius={0.05} smoothness={2} position={[0, 0.61, -0.7]} material={M.red} castShadow />
      <RoundedBox args={[0.95, 0.6, 0.06]} radius={0.03} smoothness={2} position={[0, 1.27, -0.92]} material={M.gold} />
      <mesh position={[0, 1.27, -0.885]}>
        <planeGeometry args={[0.78, 0.46]} />
        <meshStandardMaterial color="#7a1a16" emissive="#ff7a2e" emissiveIntensity={0.35} />
      </mesh>
      {Array.from({ length: 7 }).map((_, i) => (
        <mesh key={i} material={M.glow} position={[-0.6 + i * 0.2, 1.0, -0.26]}>
          <sphereGeometry args={[0.04, 10, 8]} />
        </mesh>
      ))}
      <Flag position={[0, 3.9, 0]} color="#c2332b" scale={1.3} />
    </group>
  );
}

/** Newsstand: a kiosk with a rounded striped awning, a sign and racks of newsletters. */
export function Newsstand(props: G) {
  const sign = useSign("NEWSLETTER", { size: 108, bg: "#3b2a22" });
  const stripes = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 16;
    const g = c.getContext("2d")!;
    for (let i = 0; i < 12; i++) {
      g.fillStyle = i % 2 ? "#fdfaf1" : "#3e94b8";
      g.fillRect(i * (512 / 12), 0, 512 / 12, 16);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  return (
    <group {...props}>
      <RoundedBox args={[2.1, 1.7, 1.2]} radius={0.08} smoothness={3} position-y={0.85} material={M.leafDark} castShadow receiveShadow />
      <RoundedBox args={[2.2, 0.1, 1.3]} radius={0.04} smoothness={2} position-y={1.75} material={M.ivory} castShadow />
      {/* slanted rack with three issues */}
      <RoundedBox args={[1.8, 0.9, 0.05]} radius={0.02} smoothness={2} position={[0, 1.05, 0.63]} rotation-x={-0.18} material={M.ivory} />
      {[-0.58, 0, 0.58].map((x, i) => (
        <RoundedBox key={x} args={[0.44, 0.6, 0.03]} radius={0.01} smoothness={1} position={[x, 1.05, 0.68]} rotation-x={-0.18}>
          <meshStandardMaterial color={["#e6bc2e", "#3e94b8", "#e8812e"][i]} roughness={0.6} />
        </RoundedBox>
      ))}
      {/* curved awning */}
      <mesh position={[0, 2.05, 0.55]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.55, 0.55, 2.4, 32, 1, true, 0, Math.PI / 2]} />
        <meshStandardMaterial map={stripes} side={THREE.DoubleSide} roughness={0.8} />
      </mesh>
      <mesh position={[0, 2.62, 0.05]}>
        <planeGeometry args={[1.7, 0.42]} />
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
      {[-1.45, 1.45].map((x) => (
        <RoundedBox key={x} args={[0.14, 2.6, 0.14]} radius={0.04} smoothness={2} position={[x, 1.3, 0]} material={M.wood} castShadow />
      ))}
      <RoundedBox args={[2.8, 1.6, 0.08]} radius={0.03} smoothness={2} position={[0, 1.45, -0.04]} material={M.terraDeep} castShadow />
      <RoundedBox args={[3.3, 0.08, 0.7]} radius={0.03} smoothness={2} position={[0, 2.62, 0.05]} rotation-x={0.25} material={M.wood} castShadow />
      <mesh position={[0, 2.38, 0.02]}>
        <planeGeometry args={[1.8, 0.34]} />
        <meshBasicMaterial map={sign} toneMapped={false} />
      </mesh>
      {FLYERS.map((src, i) => (
        <Picture key={src} src={src} w={i === 4 ? 0.42 : 0.38} h={i === 4 ? 0.42 : 0.55} position={[-1.05 + i * 0.52, 1.42 + (i % 2) * 0.06, 0.02]} rotation={[0, 0, (i % 2 ? 1 : -1) * 0.04]} />
      ))}
    </group>
  );
}
