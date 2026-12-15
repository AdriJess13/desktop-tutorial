import React from "react";
import * as THREE from "three";
import { Box } from "./props3d";

// Stylised Eiffel tower: 4 arched legs, two platforms, lattice (wireframe) sections, spire. `lit` 0..1 warm night lighting.
const Frustum: React.FC<{ y0: number; y1: number; r0: number; r1: number; c: string; lit: number; segs?: number }> = ({ y0, y1, r0, r1, c, lit, segs = 6 }) => (
  <group position={[0, (y0 + y1) / 2, 0]} rotation={[0, Math.PI / 4, 0]}>
    <mesh><cylinderGeometry args={[r1, r0, y1 - y0, 4, segs, true]} /><meshBasicMaterial color={c} wireframe transparent opacity={0.55 + 0.45 * lit} /></mesh>
    <mesh scale={[0.96, 1, 0.96]}><cylinderGeometry args={[r1, r0, y1 - y0, 4, 1, true]} /><meshStandardMaterial color="#1a1410" emissive={c} emissiveIntensity={0.08 + 0.25 * lit} side={THREE.DoubleSide} transparent opacity={0.35} /></mesh>
  </group>
);
export const Eiffel: React.FC<{ p?: [number, number, number]; s?: number; lit?: number; c?: string }> = ({ p = [0, 0, 0], s = 1, lit = 1, c = "#e8a948" }) => (
  <group position={p} scale={s}>
    {[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b], i) => (
      <group key={i} position={[a * 0.95, 0.55, b * 0.95]} rotation={[-b * 0.42, 0, a * 0.42]}>
        <mesh><boxGeometry args={[0.32, 1.25, 0.32, 1, 4, 1]} /><meshBasicMaterial color={c} wireframe transparent opacity={0.6 + 0.4 * lit} /></mesh>
      </group>
    ))}
    {[0, 1, 2, 3].map((i) => (
      <mesh key={i} position={[Math.sin((i * Math.PI) / 2) * 0.9, 0.62, Math.cos((i * Math.PI) / 2) * 0.9]} rotation={[0, (i * Math.PI) / 2, 0]}>
        <torusGeometry args={[0.55, 0.035, 6, 20, Math.PI]} /><meshBasicMaterial color={c} />
      </mesh>
    ))}
    <Box p={[0, 1.15, 0]} s={[1.55, 0.1, 1.55]} c="#3a2a1a" glow={0.4 * lit} />
    <Frustum y0={1.2} y1={2.35} r0={1.0} r1={0.52} c={c} lit={lit} />
    <Box p={[0, 2.38, 0]} s={[0.78, 0.07, 0.78]} c="#3a2a1a" glow={0.4 * lit} />
    <Frustum y0={2.4} y1={4.7} r0={0.5} r1={0.08} c={c} lit={lit} segs={10} />
    <Box p={[0, 4.75, 0]} s={[0.16, 0.12, 0.16]} c="#3a2a1a" glow={0.6 * lit} />
    <mesh position={[0, 5.0, 0]}><cylinderGeometry args={[0.01, 0.03, 0.45, 6]} /><meshBasicMaterial color={c} /></mesh>
    {lit > 0.02 && <pointLight position={[0, 2.2, 1.2]} color={c} intensity={6 * lit} distance={6} />}
  </group>
);
// gendarme's kepi
export const Kepi: React.FC = () => (
  <group position={[0, 0.27, 0]}>
    <mesh><cylinderGeometry args={[0.2, 0.23, 0.2, 20]} /><meshStandardMaterial color="#1c2440" /></mesh>
    <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.2, 0.2, 0.02, 20]} /><meshStandardMaterial color="#b3262e" /></mesh>
    <mesh position={[0, -0.08, 0.2]} rotation={[0.5, 0, 0]}><boxGeometry args={[0.3, 0.02, 0.14]} /><meshStandardMaterial color="#111" /></mesh>
  </group>
);
// chandelier: gold ring of bulbs + warm light
export const Chandelier: React.FC<{ p: [number, number, number]; i?: number }> = ({ p, i = 1 }) => (
  <group position={p}>
    <mesh position={[0, 0.6, 0]}><cylinderGeometry args={[0.01, 0.01, 1.2, 6]} /><meshBasicMaterial color="#111" /></mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.4, 0.025, 8, 32]} /><meshStandardMaterial color="#c9a24a" metalness={0.8} roughness={0.3} /></mesh>
    {Array.from({ length: 8 }, (_, k) => <mesh key={k} position={[Math.cos((k * Math.PI) / 4) * 0.4, 0.06, Math.sin((k * Math.PI) / 4) * 0.4]}><sphereGeometry args={[0.045, 10, 8]} /><meshBasicMaterial color="#fff1c4" /></mesh>)}
    <pointLight position={[0, -0.1, 0]} color="#ffd9a0" intensity={14 * i} distance={9} decay={1.4} castShadow />
  </group>
);
