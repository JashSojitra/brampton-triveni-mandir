"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { seeded } from "@/lib/rand";

const vert = /* glsl */ `
  uniform float uTime;
  uniform float uPixel;
  attribute float aSeed;
  attribute float aSize;
  varying float vSeed;
  varying float vSpin;
  void main() {
    vec3 p = position;
    float life = fract(uTime * (0.025 + aSeed * 0.03) + aSeed);
    p.y = mix(1.3, -1.3, life);
    p.x += sin(uTime * (0.5 + aSeed) + aSeed * 20.0) * 0.18 + life * 0.25;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixel * (2.0 / -mv.z);
    vSeed = aSeed;
    vSpin = uTime * (1.0 + aSeed * 2.0) + aSeed * 30.0;
  }
`;

const frag = /* glsl */ `
  varying float vSeed;
  varying float vSpin;
  void main() {
    vec2 q = gl_PointCoord - 0.5;
    float c = cos(vSpin), s = sin(vSpin);
    q = mat2(c, -s, s, c) * q;
    q.x *= 1.0 + 0.8 * abs(sin(vSpin * 0.7));   // tumbling: the petal flattens as it turns
    float d = length(q * vec2(1.0, 1.7));
    float a = smoothstep(0.42, 0.30, d);
    vec3 marigold = mix(vec3(0.91, 0.45, 0.10), vec3(0.98, 0.72, 0.16), vSeed);
    vec3 col = marigold * (0.75 + 0.35 * (0.5 - q.y));
    gl_FragColor = vec4(col, a * 0.95);
  }
`;

function Field({ count }: { count: number }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    const size = new Float32Array(count);
    const rnd = seeded(108);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rnd() * 2 - 1) * 2.2;
      pos[i * 3 + 2] = -0.2 - rnd() * 2.2;
      seed[i] = rnd();
      size[i] = 10 + rnd() * 16;
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    return g;
  }, [count]);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uPixel: { value: 1 } }), []);
  useFrame((st) => {
    if (!mat.current) return;
    mat.current.uniforms.uTime.value = st.clock.elapsedTime;
    mat.current.uniforms.uPixel.value = st.viewport.dpr;
  });
  return (
    <points geometry={geo}>
      <shaderMaterial ref={mat} vertexShader={vert} fragmentShader={frag} uniforms={uniforms} transparent depthWrite={false} />
    </points>
  );
}

/** Marigold petals drifting down in front of the mandir. Pauses off screen. */
export default function Petals() {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [count, setCount] = useState(70);
  useEffect(() => {
    setCount(window.innerWidth < 768 ? 28 : 70);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    if (wrap.current) io.observe(wrap.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={wrap} className="pointer-events-none absolute inset-0">
      <Canvas frameloop={visible ? "always" : "never"} dpr={[1, 1.75]} camera={{ position: [0, 0, 2], fov: 60 }} gl={{ alpha: true, antialias: false, powerPreference: "low-power" }}>
        <Field count={count} />
      </Canvas>
    </div>
  );
}
