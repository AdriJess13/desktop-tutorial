import React, { useMemo } from "react";
import * as THREE from "three";
import { INK } from "../mariposas/kit";

// 3D props for the stick-figure films.
const inkM = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
export const Box: React.FC<{ p: [number, number, number]; s: [number, number, number]; c: string; glow?: number; outline?: boolean; rough?: number; rot?: [number, number, number] }> = ({ p, s, c, glow = 0, outline = true, rough = 0.6, rot }) => {
  const m = useMemo(() => new THREE.MeshPhysicalMaterial({ color: c, roughness: rough, clearcoat: 0.3, emissive: c, emissiveIntensity: glow }), [c, glow, rough]);
  return (
    <group position={p} rotation={rot}>
      <mesh material={m} scale={s} castShadow receiveShadow><boxGeometry args={[1, 1, 1]} /></mesh>
      {outline && <mesh material={inkM} scale={[s[0] + 0.03, s[1] + 0.03, s[2] + 0.03]}><boxGeometry args={[1, 1, 1]} /></mesh>}
    </group>
  );
};
export const Glow: React.FC<{ p: [number, number, number]; c: string; i?: number; d?: number }> = ({ p, c, i = 3, d = 6 }) => <pointLight position={p} color={c} intensity={i} distance={d} decay={1.5} />;
export const Diamond: React.FC<{ p: [number, number, number]; s?: number; spin?: number; glow?: number }> = ({ p, s = 1, spin = 0, glow = 1 }) => (
  <group position={p} rotation={[0, spin, 0]} scale={s}>
    <mesh castShadow><octahedronGeometry args={[0.32, 0]} /><meshPhysicalMaterial color="#8ff3ff" emissive="#4fd8ff" emissiveIntensity={0.6 * glow} roughness={0.05} metalness={0.1} clearcoat={1} flatShading /></mesh>
    <mesh scale={1.06}><octahedronGeometry args={[0.32, 0]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
    {glow > 0.05 && <pointLight color="#7fe8ff" intensity={4 * glow} distance={5} decay={1.4} />}
  </group>
);
export const Pickaxe: React.FC<{ r?: number }> = ({ r = 0 }) => (
  <group rotation={[r, 0, 0]}>
    <mesh position={[0, 0.25, 0]} castShadow><cylinderGeometry args={[0.025, 0.025, 0.7, 10]} /><meshStandardMaterial color="#8a5a32" roughness={0.8} /></mesh>
    <mesh position={[0, 0.6, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><capsuleGeometry args={[0.035, 0.45, 4, 10]} /><meshStandardMaterial color="#9aa3b8" metalness={0.7} roughness={0.3} /></mesh>
  </group>
);
export const Helmet: React.FC = () => (
  <group position={[0, 0.12, 0]}>
    <mesh castShadow><sphereGeometry args={[0.31, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshPhysicalMaterial color="#ffcf3a" roughness={0.4} clearcoat={0.6} /></mesh>
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.3, 0.38, 32]} /><meshStandardMaterial color="#ffcf3a" side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.12, 0.28]}><cylinderGeometry args={[0.06, 0.06, 0.05, 16]} /><meshBasicMaterial color="#fff6c4" /></mesh>
    <spotLight position={[0, 0.12, 0.3]} target-position={[0, -1, 4]} color="#fff1c4" intensity={6} distance={7} angle={0.6} penumbra={0.6} />
  </group>
);
export const Mic: React.FC<{ p: [number, number, number]; glow?: number }> = ({ p, glow = 0 }) => (
  <group position={p}>
    <mesh position={[0, 0.75, 0]} castShadow><cylinderGeometry args={[0.02, 0.02, 1.5, 8]} /><meshStandardMaterial color="#2a2a32" metalness={0.6} /></mesh>
    <mesh position={[0, 0.01, 0]}><cylinderGeometry args={[0.25, 0.25, 0.03, 20]} /><meshStandardMaterial color="#2a2a32" /></mesh>
    <mesh position={[0, 1.55, 0]} castShadow><capsuleGeometry args={[0.06, 0.12, 6, 12]} /><meshStandardMaterial color="#c0c6d4" metalness={0.8} roughness={0.25} emissive="#ffcf7a" emissiveIntensity={glow} /></mesh>
  </group>
);
export const Door: React.FC<{ p: [number, number, number]; open?: number; glow?: number }> = ({ p, open = 0, glow = 0 }) => (
  <group position={p}>
    <Box p={[0, 1.1, -0.06]} s={[1.2, 2.3, 0.1]} c="#2a2230" />
    <mesh position={[0, 1.1, -0.0]}><planeGeometry args={[1.0, 2.1]} /><meshBasicMaterial color={new THREE.Color("#fff1cf").multiplyScalar(0.2 + glow)} /></mesh>
    <group position={[-0.5, 0, 0.02]} rotation={[0, -open * 1.4, 0]}><Box p={[0.5, 1.1, 0]} s={[1.0, 2.1, 0.08]} c="#7a5236" /></group>
  </group>
);
export const Paper: React.FC<{ p: [number, number, number]; s?: number }> = ({ p, s = 1 }) => (
  <mesh position={p} scale={s} castShadow><icosahedronGeometry args={[0.16, 1]} /><meshStandardMaterial color="#f6f1e6" flatShading roughness={0.9} /></mesh>
);
// a glowing ring on the floor
export const Ring: React.FC<{ r: number; c?: string; i?: number }> = ({ r, c = "#ffcf7a", i = 1 }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}><ringGeometry args={[r - 0.06, r + 0.06, 96]} /><meshBasicMaterial color={c} transparent opacity={0.9 * i} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}><circleGeometry args={[r, 96]} /><meshBasicMaterial color={c} transparent opacity={0.12 * i} /></mesh>
  </group>
);
// floating dust/sparkles
export const Dust: React.FC<{ f: number; n?: number; c?: string; box?: [number, number, number]; center?: [number, number, number] }> = ({ f, n = 60, c = "#fff3d6", box = [8, 4, 6], center = [0, 2, 0] }) => {
  const pts = useMemo(() => Array.from({ length: n }, (_, i) => [Math.sin(i * 12.9898) * 43758.5453 % 1, Math.sin(i * 78.233) * 12345.678 % 1, Math.sin(i * 39.425) * 98765.43 % 1].map(Math.abs)), [n]);
  return (
    <group position={center}>
      {pts.map(([a, b, d], i) => (
        <mesh key={i} position={[(a - 0.5) * box[0], ((b + f * 0.002 * (1 + a)) % 1 - 0.5) * box[1], (d - 0.5) * box[2]]}>
          <sphereGeometry args={[0.015 + a * 0.02, 6, 6]} /><meshBasicMaterial color={c} transparent opacity={0.3 + 0.5 * Math.abs(Math.sin(f * 0.05 + i))} />
        </mesh>
      ))}
    </group>
  );
};
