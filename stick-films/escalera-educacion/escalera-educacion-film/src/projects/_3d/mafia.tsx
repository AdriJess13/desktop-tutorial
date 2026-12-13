import React, { useMemo } from "react";
import * as THREE from "three";
import { INK } from "../mariposas/kit";
import { Box, Glow } from "./props3d";

// Noir / mafia-story props for the 3D stick-figure films: fedora, suitcase (with money or paper), money stacks, hanging lamp,
// long table + chairs, vintage car, street lamp, rain, building backdrop with lit windows, prison bars, siren lights, pizza box, cake.
export const SUIT = "#23232b", SUIT2 = "#4a4a56", RED = "#b3262e", GOLD = "#ffcf5a", MONEY = "#5f9a5a";

export const Fedora: React.FC<{ c?: string; band?: string }> = ({ c = "#1a1a20", band = "#8a2a2a" }) => (
  <group position={[0, 0.2, 0]} rotation={[-0.08, 0, 0]}>
    <mesh castShadow><cylinderGeometry args={[0.46, 0.46, 0.03, 32]} /><meshStandardMaterial color={c} roughness={0.7} /></mesh>
    <mesh position={[0, 0.14, 0]} castShadow><cylinderGeometry args={[0.24, 0.28, 0.26, 32]} /><meshStandardMaterial color={c} roughness={0.7} /></mesh>
    <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.285, 0.285, 0.06, 32]} /><meshStandardMaterial color={band} /></mesh>
    <mesh position={[0, 0.27, 0]} rotation={[0, 0, Math.PI / 2]}><boxGeometry args={[0.02, 0.3, 0.06]} /><meshStandardMaterial color="#0d0d10" /></mesh>
  </group>
);
// suitcase; open 0..1 lifts the lid; fill "money" | "paper" | "none"
export const Suitcase: React.FC<{ p?: [number, number, number]; s?: number; open?: number; fill?: "money" | "paper" | "none"; rot?: [number, number, number] }> = ({ p = [0, 0, 0], s = 1, open = 0, fill = "none", rot }) => (
  <group position={p} scale={s} rotation={rot}>
    <Box p={[0, 0.09, 0]} s={[0.7, 0.18, 0.48]} c="#5a3a22" rough={0.5} />
    {[-0.25, 0.25].map((x, i) => <Box key={i} p={[x, 0.18, 0.245]} s={[0.06, 0.04, 0.02]} c={GOLD} outline={false} rough={0.2} />)}
    {open > 0.01 && fill !== "none" && Array.from({ length: 12 }, (_, i) => (
      <Box key={i} p={[-0.24 + (i % 4) * 0.16, 0.19, -0.14 + Math.floor(i / 4) * 0.14]} s={[0.14, 0.05, 0.1]} c={fill === "money" ? MONEY : "#e9e4d6"} outline={false} rough={0.9} />
    ))}
    <group position={[0, 0.18, -0.24]} rotation={[-open * 1.9, 0, 0]}>
      <Box p={[0, 0.03, 0.24]} s={[0.7, 0.06, 0.48]} c="#5a3a22" rough={0.5} />
    </group>
    <mesh position={[0, 0.2 + (open > 0.5 ? -1 : 0), 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.07, 0.015, 8, 16, Math.PI]} /><meshStandardMaterial color="#2a1a10" /></mesh>
  </group>
);
export const MoneyStack: React.FC<{ p: [number, number, number]; n?: number }> = ({ p, n = 4 }) => (
  <group position={p}>{Array.from({ length: n }, (_, i) => <Box key={i} p={[0, 0.03 + i * 0.06, 0]} s={[0.3, 0.05, 0.14]} c={MONEY} rough={0.9} outline={i === n - 1} />)}</group>
);
export const HangLamp: React.FC<{ p: [number, number, number]; i?: number; swing?: number }> = ({ p, i = 1, swing = 0 }) => (
  <group position={p} rotation={[0, 0, swing]}>
    <mesh position={[0, 0.8, 0]}><cylinderGeometry args={[0.01, 0.01, 1.6, 6]} /><meshBasicMaterial color={INK} /></mesh>
    <mesh><coneGeometry args={[0.35, 0.3, 24, 1, true]} /><meshStandardMaterial color="#2f4a3e" side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, -0.12, 0]}><sphereGeometry args={[0.08, 12, 10]} /><meshBasicMaterial color="#fff1c4" /></mesh>
    <spotLight position={[0, -0.1, 0]} target-position={[p[0], -10, p[2]]} color="#ffd9a0" intensity={26 * i} distance={10} angle={0.75} penumbra={0.5} castShadow />
  </group>
);
export const Table: React.FC<{ p: [number, number, number]; w?: number; d?: number; cloth?: string }> = ({ p, w = 2.2, d = 1.0, cloth }) => (
  <group position={p}>
    <Box p={[0, 0.78, 0]} s={[w, 0.06, d]} c={cloth ?? "#4a2e1c"} rough={0.6} />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Box key={i} p={[a * (w / 2 - 0.08), 0.38, b * (d / 2 - 0.08)]} s={[0.06, 0.76, 0.06]} c="#2e1c12" outline={false} />)}
  </group>
);
export const Chair: React.FC<{ p: [number, number, number]; yaw?: number; c?: string }> = ({ p, yaw = 0, c = "#5a2a2a" }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <Box p={[0, 0.48, 0]} s={[0.45, 0.06, 0.45]} c={c} />
    <Box p={[0, 0.85, -0.21]} s={[0.45, 0.75, 0.05]} c={c} />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Box key={i} p={[a * 0.19, 0.23, b * 0.19]} s={[0.04, 0.46, 0.04]} c="#2e1c12" outline={false} />)}
  </group>
);
export const Car: React.FC<{ p: [number, number, number]; yaw?: number; c?: string; lights?: number }> = ({ p, yaw = 0, c = "#1c1c24", lights = 1 }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <Box p={[0, 0.55, 0]} s={[3.6, 0.6, 1.6]} c={c} rough={0.25} />
    <Box p={[-0.2, 1.08, 0]} s={[1.9, 0.5, 1.4]} c={c} rough={0.25} />
    <mesh position={[-0.2, 1.08, 0.71]}><planeGeometry args={[1.7, 0.36]} /><meshStandardMaterial color="#2a3550" metalness={0.6} roughness={0.1} /></mesh>
    {[-1.2, 1.2].map((x, i) => [-0.8, 0.8].map((z, j) => <mesh key={i + "" + j} position={[x, 0.3, z]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.3, 0.3, 0.22, 20]} /><meshStandardMaterial color="#111" /></mesh>))}
    {[-0.5, 0.5].map((z, i) => <group key={i}><mesh position={[1.81, 0.6, z]}><sphereGeometry args={[0.1, 12, 10]} /><meshBasicMaterial color="#fff6c4" /></mesh></group>)}
    {lights > 0 && <spotLight position={[1.9, 0.6, 0]} target-position={[p[0] + 8 * Math.cos(yaw), 0, p[2] - 8 * Math.sin(yaw)]} color="#fff1c4" intensity={10 * lights} distance={12} angle={0.5} penumbra={0.5} />}
  </group>
);
export const StreetLamp: React.FC<{ p: [number, number, number]; i?: number }> = ({ p, i = 1 }) => (
  <group position={p}>
    <mesh position={[0, 1.8, 0]} castShadow><cylinderGeometry args={[0.05, 0.07, 3.6, 10]} /><meshStandardMaterial color="#1a1a20" /></mesh>
    <mesh position={[0, 3.65, 0]}><sphereGeometry args={[0.18, 16, 12]} /><meshBasicMaterial color="#ffd18a" /></mesh>
    <pointLight position={[0, 3.4, 0.2]} color="#ffb860" intensity={10 * i} distance={9} decay={1.4} castShadow />
  </group>
);
export const Rain: React.FC<{ f: number; n?: number; box?: [number, number, number]; center?: [number, number, number] }> = ({ f, n = 220, box = [10, 7, 6], center = [0, 3, 0] }) => {
  const pts = useMemo(() => Array.from({ length: n }, (_, i) => [Math.abs(Math.sin(i * 12.9898) * 43758.5453 % 1), Math.abs(Math.sin(i * 78.233) * 1234.5 % 1), Math.abs(Math.sin(i * 39.425) * 9876.5 % 1)]), [n]);
  return (
    <group position={center}>
      {pts.map(([a, b, d], i) => (
        <mesh key={i} position={[(a - 0.5) * box[0], (((b - f * 0.045 * (1 + a * 0.4)) % 1 + 1) % 1 - 0.5) * box[1], (d - 0.5) * box[2]]} rotation={[0, 0, 0.15]}>
          <boxGeometry args={[0.008, 0.28, 0.008]} /><meshBasicMaterial color="#a8c0e0" transparent opacity={0.45} />
        </mesh>
      ))}
    </group>
  );
};
// a row of building facades with lit windows, far back
export const City: React.FC<{ z?: number; seed?: number }> = ({ z = -8, seed = 1 }) => (
  <group position={[0, 0, z]}>
    {Array.from({ length: 9 }, (_, i) => {
      const w = 2.2 + ((i * 7 + seed) % 3) * 0.6, h = 5 + ((i * 5 + seed) % 4) * 2, x = -12 + i * 3;
      return (
        <group key={i}>
          <mesh position={[x, h / 2, 0]}><boxGeometry args={[w, h, 1]} /><meshStandardMaterial color={i % 2 ? "#1c1a26" : "#231f2e"} roughness={1} /></mesh>
          {Array.from({ length: Math.floor(h / 0.9) * 3 }, (_, k) => {
            const lit = ((k * 13 + i * 7 + seed) % 5) === 0;
            return lit && <mesh key={k} position={[x - w / 3 + (k % 3) * (w / 3), 0.8 + Math.floor(k / 3) * 0.9, 0.51]}><planeGeometry args={[0.35, 0.45]} /><meshBasicMaterial color="#ffcf7a" /></mesh>;
          })}
        </group>
      );
    })}
  </group>
);
// wet street: dark reflective floor + sidewalk strip
export const Street: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 40]} /><meshStandardMaterial color="#14131a" roughness={0.25} metalness={0.4} /></mesh>
    <Box p={[0, 0.06, -2.6]} s={[60, 0.12, 2]} c="#2a2833" outline={false} rough={0.8} />
  </group>
);
export const Bars: React.FC<{ p: [number, number, number]; w?: number }> = ({ p, w = 2.6 }) => (
  <group position={p}>
    {Array.from({ length: Math.round(w / 0.22) }, (_, i) => <mesh key={i} position={[-w / 2 + i * 0.22, 1.4, 0]} castShadow><cylinderGeometry args={[0.025, 0.025, 2.8, 8]} /><meshStandardMaterial color="#6a6f7a" metalness={0.8} roughness={0.3} /></mesh>)}
    {[0.1, 2.75].map((y, i) => <Box key={i} p={[0, y, 0]} s={[w, 0.08, 0.08]} c="#4a4f5a" outline={false} />)}
  </group>
);
export const Sirens: React.FC<{ f: number; p: [number, number, number]; i?: number }> = ({ f, p, i = 1 }) => {
  const on = Math.floor(f / 6) % 2;
  return <group position={p}>
    <pointLight color="#ff2a2a" intensity={(on ? 8 : 0.5) * i} distance={10} position={[-0.5, 0, 0]} />
    <pointLight color="#2a5aff" intensity={(on ? 0.5 : 8) * i} distance={10} position={[0.5, 0, 0]} />
  </group>;
};
export const PizzaBox: React.FC<{ n?: number }> = ({ n = 1 }) => (
  <group position={[0, -0.02, 0.18]}>{Array.from({ length: n }, (_, i) => <Box key={i} p={[0, i * 0.07, 0]} s={[0.4, 0.06, 0.4]} c="#d9b98a" rough={0.9} />)}</group>
);
export const Cake: React.FC<{ p: [number, number, number]; f: number; lit?: number }> = ({ p, f, lit = 1 }) => (
  <group position={p}>
    <mesh position={[0, 0.12, 0]} castShadow><cylinderGeometry args={[0.28, 0.28, 0.24, 32]} /><meshStandardMaterial color="#f2d6e0" /></mesh>
    <mesh position={[0, 0.26, 0]}><cylinderGeometry args={[0.2, 0.2, 0.08, 32]} /><meshStandardMaterial color="#e8a0b8" /></mesh>
    {[-0.08, 0, 0.08].map((x, i) => <group key={i} position={[x, 0.38, 0]}><mesh><cylinderGeometry args={[0.012, 0.012, 0.14, 8]} /><meshStandardMaterial color="#fff" /></mesh>
      {lit > 0.05 && <mesh position={[0, 0.09, 0]} scale={[1, 1 + 0.2 * Math.sin(f * 0.5 + i), 1]}><sphereGeometry args={[0.022, 8, 8]} /><meshBasicMaterial color="#ffcf5a" /></mesh>}</group>)}
    {lit > 0.05 && <Glow p={[0, 0.6, 0.2]} c="#ffcf7a" i={1.5 * lit} d={2.5} />}
  </group>
);
// back wall of a warehouse / dining hall
export const Hall: React.FC<{ wall?: string; floor?: string; w?: number; d?: number }> = ({ wall = "#2a2230", floor = "#1d1820", w = 16, d = 12 }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[w, d]} /><meshStandardMaterial color={floor} roughness={0.5} metalness={0.2} /></mesh>
    <mesh position={[0, 4, -d / 2]} receiveShadow><planeGeometry args={[w, 8]} /><meshStandardMaterial color={wall} roughness={1} /></mesh>
    {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[-w / 2 + 1 + i * 2, 4, -d / 2 + 0.01]}><planeGeometry args={[0.08, 8]} /><meshStandardMaterial color="#1a1520" /></mesh>)}
  </group>
);
