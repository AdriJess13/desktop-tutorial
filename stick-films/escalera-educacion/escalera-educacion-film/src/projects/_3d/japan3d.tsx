import React from "react";
import * as THREE from "three";
import { Box } from "./props3d";

// Japanese props for 3D stick films: topknot, kasa hat, katana, tea set, tatami room, shoji, torii, sakura, lanterns, dawn road.
export const RED = "#9a2a2a", INDIGO = "#2a3552", SAFFRON = "#c98a3a", PINK = "#f2b4c6";

// head-local accessories (head radius ~0.3, head centre at origin)
export const Topknot: React.FC<{ c?: string }> = ({ c = "#16161d" }) => (
  <group>
    <mesh position={[0, 0.2, -0.04]} scale={[1.02, 0.55, 1.02]}><sphereGeometry args={[0.3, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={c} roughness={0.6} /></mesh>
    <mesh position={[0, 0.36, -0.08]} rotation={[0.5, 0, 0]}><capsuleGeometry args={[0.05, 0.14, 6, 10]} /><meshStandardMaterial color={c} /></mesh>
  </group>
);
export const Bald: React.FC = () => null;
export const Kasa: React.FC<{ c?: string }> = ({ c = "#d9b86a" }) => (
  <group position={[0, 0.2, 0]}>
    <mesh castShadow><coneGeometry args={[0.6, 0.28, 32, 1, true]} /><meshStandardMaterial color={c} side={THREE.DoubleSide} roughness={0.9} /></mesh>
  </group>
);
// katana in hand-local space: grip in the hand, blade along +y (rotate the group to aim it); sheathed = only the scabbard
export const Katana: React.FC<{ rot?: [number, number, number]; out?: number; glint?: number }> = ({ rot = [0, 0, 0], out = 1, glint = 0 }) => (
  <group rotation={rot}>
    <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.025, 0.025, 0.26, 10]} /><meshStandardMaterial color="#1a1418" /></mesh>
    <mesh position={[0, 0.16, 0]}><cylinderGeometry args={[0.07, 0.07, 0.02, 20]} /><meshStandardMaterial color="#c9a24a" metalness={0.8} roughness={0.3} /></mesh>
    {out > 0.01 && <mesh position={[0, 0.17 + 0.45 * out, 0]} scale={[1, out, 1]} castShadow><boxGeometry args={[0.035, 0.9, 0.008]} /><meshStandardMaterial color="#dfe6ee" metalness={0.95} roughness={0.12} emissive="#ffffff" emissiveIntensity={0.08 + glint} /></mesh>}
  </group>
);
// scabbard worn at the left hip (figure-local, figure faces +z)
export const Saya: React.FC = () => (
  <group position={[-0.24, 0.92, 0.05]} rotation={[0.25, 0, 1.25]}>
    <mesh><cylinderGeometry args={[0.03, 0.03, 0.95, 10]} /><meshStandardMaterial color="#2a1414" roughness={0.4} /></mesh>
    <mesh position={[0, 0.58, 0]}><cylinderGeometry args={[0.026, 0.026, 0.24, 10]} /><meshStandardMaterial color="#e8e0cc" /></mesh>
  </group>
);
// tea things
export const TeaBowl: React.FC<{ p?: [number, number, number]; s?: number; tea?: number; steam?: number; f?: number }> = ({ p = [0, 0, 0], s = 1, tea = 1, steam = 0, f = 0 }) => (
  <group position={p} scale={s}>
    <mesh castShadow><cylinderGeometry args={[0.11, 0.07, 0.09, 24, 1, true]} /><meshStandardMaterial color="#3e2a22" side={THREE.DoubleSide} roughness={0.5} /></mesh>
    <mesh position={[0, -0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.07, 24]} /><meshStandardMaterial color="#3e2a22" /></mesh>
    {tea > 0.01 && <mesh position={[0, -0.04 + 0.075 * tea, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.07 + 0.035 * tea, 24]} /><meshStandardMaterial color="#7aa84a" roughness={0.3} /></mesh>}
    {steam > 0.01 && [0, 1, 2].map((i) => <mesh key={i} position={[Math.sin(f * 0.1 + i * 2) * 0.03, 0.12 + ((f * 0.01 + i * 0.12) % 0.36), 0]}><sphereGeometry args={[0.025 + i * 0.008, 8, 6]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.25 * steam} /></mesh>)}
  </group>
);
export const Kettle: React.FC<{ p?: [number, number, number]; tip?: number }> = ({ p = [0, 0, 0], tip = 0 }) => (
  <group position={p} rotation={[0, 0, tip]}>
    <mesh castShadow><sphereGeometry args={[0.15, 20, 14]} /><meshStandardMaterial color="#2a2a30" metalness={0.6} roughness={0.4} /></mesh>
    <mesh position={[0.16, 0.04, 0]} rotation={[0, 0, -1.0]}><cylinderGeometry args={[0.02, 0.03, 0.14, 8]} /><meshStandardMaterial color="#2a2a30" /></mesh>
    <mesh position={[0, 0.18, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.12, 0.012, 6, 20, Math.PI]} /><meshStandardMaterial color="#1a1a1e" /></mesh>
  </group>
);
// tea room: tatami floor, shoji walls with warm paper glow, a low table, one hanging scroll
export const TeaRoom: React.FC<{ glow?: number; w?: number; d?: number }> = ({ glow = 1, w = 8, d = 8 }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[w, d]} /><meshStandardMaterial color="#b8a06a" roughness={0.95} /></mesh>
    {Array.from({ length: 4 }, (_, i) => <Box key={i} p={[-w / 2 + (i + 0.5) * (w / 4), 0.004, 0]} s={[0.03, 0.006, d]} c="#6a5a32" outline={false} />)}
    <group position={[0, 0, -d / 2]}>
      <mesh position={[0, 1.6, 0]}><planeGeometry args={[w, 3.2]} /><meshStandardMaterial color="#f0e6c8" emissive="#ffd9a0" emissiveIntensity={0.18 * glow} roughness={1} /></mesh>
      {Array.from({ length: 9 }, (_, i) => <Box key={i} p={[-w / 2 + i * (w / 8), 1.6, 0.02]} s={[0.05, 3.2, 0.03]} c="#3a2a1a" outline={false} />)}
      {Array.from({ length: 5 }, (_, i) => <Box key={i} p={[0, 0.2 + i * 0.7, 0.02]} s={[w, 0.04, 0.03]} c="#3a2a1a" outline={false} />)}
      <Box p={[0, 3.25, 0.05]} s={[w, 0.12, 0.08]} c="#2a1e12" outline={false} />
    </group>
    <group position={[1.8, 1.4, -d / 2 + 0.06]}>
      <mesh><planeGeometry args={[0.55, 1.3]} /><meshStandardMaterial color="#efe6cf" /></mesh>
      <mesh position={[0, 0.1, 0.005]}><circleGeometry args={[0.16, 24]} /><meshBasicMaterial color="#9a2a2a" /></mesh>
    </group>
  </group>
);
export const LowTable: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <group position={p}>
    <Box p={[0, 0.3, 0]} s={[1.0, 0.05, 0.7]} c="#3e2618" />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Box key={i} p={[a * 0.42, 0.14, b * 0.28]} s={[0.05, 0.28, 0.05]} c="#2a1810" outline={false} />)}
  </group>
);
export const Lantern: React.FC<{ p: [number, number, number]; i?: number }> = ({ p, i = 1 }) => (
  <group position={p}>
    <mesh><cylinderGeometry args={[0.16, 0.16, 0.36, 16]} /><meshStandardMaterial color="#f2dca0" emissive="#ffb860" emissiveIntensity={0.9 * i} /></mesh>
    <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.1, 0.16, 0.05, 16]} /><meshStandardMaterial color="#2a1a12" /></mesh>
    <pointLight color="#ffb860" intensity={6 * i} distance={6} decay={1.6} castShadow />
  </group>
);
export const Torii: React.FC<{ p: [number, number, number]; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    {[-1, 1].map((d) => <mesh key={d} position={[d * 1.1, 1.5, 0]} castShadow><cylinderGeometry args={[0.1, 0.12, 3, 14]} /><meshStandardMaterial color="#b3262e" /></mesh>)}
    <Box p={[0, 3.05, 0]} s={[3.2, 0.18, 0.24]} c="#1a1214" outline={false} />
    <Box p={[0, 2.85, 0]} s={[2.9, 0.14, 0.18]} c="#b3262e" outline={false} />
    <Box p={[0, 2.45, 0]} s={[2.5, 0.12, 0.14]} c="#b3262e" outline={false} />
  </group>
);
export const Sakura: React.FC<{ p: [number, number, number]; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.9, 0]} rotation={[0, 0, 0.08]} castShadow><cylinderGeometry args={[0.08, 0.14, 1.8, 10]} /><meshStandardMaterial color="#3e2a22" /></mesh>
    {[[0, 2.0, 0, 0.8], [-0.6, 1.8, 0.2, 0.6], [0.6, 1.85, -0.1, 0.65], [0.1, 2.4, -0.2, 0.55], [-0.3, 2.2, -0.4, 0.5]].map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]} castShadow><icosahedronGeometry args={[r, 1]} /><meshStandardMaterial color={i % 2 ? "#e89ab0" : PINK} roughness={0.8} flatShading /></mesh>
    ))}
  </group>
);
// petals drifting in a box around a centre
export const Petals3D: React.FC<{ f: number; n?: number; c?: [number, number, number]; box?: [number, number, number] }> = ({ f, n = 60, c = [0, 2, 0], box = [8, 4, 6] }) => (
  <group>{Array.from({ length: n }, (_, i) => {
    const sp = 0.6 + (i % 5) * 0.15;
    const x = c[0] + (((i * 0.731 + f * 0.004 * sp) % 1) - 0.5) * box[0];
    const y = c[1] + (0.5 - ((i * 0.377 + f * 0.003 * sp) % 1)) * box[1];
    const z = c[2] + (((i * 0.519) % 1) - 0.5) * box[2];
    return <mesh key={i} position={[x, y, z]} rotation={[f * 0.05 + i, f * 0.03 + i * 2, 0]}><planeGeometry args={[0.06, 0.04]} /><meshBasicMaterial color={PINK} side={THREE.DoubleSide} /></mesh>;
  })}</group>
);
// dirt road with grass verges and distant hills; `dawn` 0..1 shifts the light
export const Road: React.FC<{ dawn?: number }> = ({ dawn = 0 }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 60]} /><meshStandardMaterial color={dawn > 0.5 ? "#4a5a3a" : "#3a4a32"} roughness={1} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} receiveShadow><planeGeometry args={[2.4, 60]} /><meshStandardMaterial color="#8a7458" roughness={1} /></mesh>
    {[[-14, -22, 9], [0, -26, 12], [15, -22, 8]].map(([x, z, r], i) => <mesh key={i} position={[x, -r * 0.55, z]}><sphereGeometry args={[r, 24, 16]} /><meshStandardMaterial color={dawn > 0.5 ? "#6a6a8a" : "#3a3a5a"} roughness={1} /></mesh>)}
  </group>
);
