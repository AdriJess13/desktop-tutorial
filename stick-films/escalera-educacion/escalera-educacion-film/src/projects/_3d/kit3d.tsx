import React, { useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { CAPTION_FONT, INK } from "../mariposas/kit";

// 3D stick-figure kit (Three.js via @remotion/three). Toy/clay look: glossy white head with an ink outline (inverted hull),
// coloured coat capsule, thin black limbs, white hands and shoes, expressive face meshes, soft shadows and coloured lights.
// Units: metres-ish. A figure stands ~1.75 tall with feet at y=0, facing +z when yaw=0.

export type Mood = "neutral" | "happy" | "sad" | "worried" | "surprised" | "sly";
export const deg = (d: number) => (d * Math.PI) / 180;
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const ramp = (f: number, a: number, b: number) => clamp01((f - a) / (b - a));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const eio = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const eout = (t: number) => 1 - Math.pow(1 - t, 3);
export const eback = (t: number) => { const c1 = 1.7, c3 = c1 + 1; return t >= 1 ? 1 : 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
export const pop = (f: number, at: number, dur = 10) => Math.max(0.0001, eback(ramp(f, at, at + dur)));
export const keys = (f: number, K: [number, number][]) => {
  if (f <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (f <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return lerp(va, vb, eio((f - a) / (b - a))); }
  return K[K.length - 1][1];
};
export const blinkAt = (f: number, seed = 0) => { const q = (f + seed * 41) % 104; return q < 4 ? Math.abs(Math.cos((q / 4) * Math.PI)) * 0.9 + 0.1 : 1; };

const ink = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
const inkFront = new THREE.MeshStandardMaterial({ color: "#16161d", roughness: 0.5 });
const white = new THREE.MeshPhysicalMaterial({ color: "#fbfaf6", roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.3, emissive: "#ffffff", emissiveIntensity: 0.16 });

// a mesh plus its ink outline (slightly larger back-face copy)
const Outlined: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; w?: number; position?: [number, number, number]; rotation?: [number, number, number]; scale?: [number, number, number] }> = ({ geo, mat, w = 0.035, position, rotation, scale }) => {
  const s = scale ?? [1, 1, 1];
  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={geo} material={mat} scale={s} castShadow receiveShadow />
      <mesh geometry={geo} material={ink} scale={[s[0] * (1 + w), s[1] * (1 + w), s[2] * (1 + w)]} />
    </group>
  );
};

const G = {
  head: new THREE.SphereGeometry(0.3, 48, 32),
  coat: new THREE.CapsuleGeometry(0.22, 0.38, 8, 24),
  limb: new THREE.CapsuleGeometry(0.035, 0.32, 4, 10),
  hand: new THREE.SphereGeometry(0.06, 20, 14),
  shoe: new THREE.SphereGeometry(0.08, 20, 14),
  eye: new THREE.SphereGeometry(0.035, 16, 12),
  tuft: new THREE.TorusGeometry(0.06, 0.018, 8, 20, Math.PI * 1.3),
  smile: new THREE.TorusGeometry(0.08, 0.016, 8, 24, Math.PI),
  brow: new THREE.CapsuleGeometry(0.012, 0.07, 4, 8),
  ring: new THREE.TorusGeometry(0.045, 0.016, 8, 24),
};

export type FigProps = {
  x?: number; z?: number; y?: number; yaw?: number; s?: number;
  coat: string; mood?: Mood; blink?: number; look?: [number, number];
  armL?: number; armR?: number; elbowL?: number; elbowR?: number; spreadL?: number; spreadR?: number;
  walk?: number; bob?: number; tilt?: number; lean?: number;
  holdR?: React.ReactNode; hair?: string; hat?: React.ReactNode; sit?: boolean; tie?: string;
};
// one arm or leg: upper segment from the joint, lower segment from the elbow/knee; angles in degrees, + = forward
const Limb: React.FC<{ a: number; b: number; spread?: number; len?: number; end: React.ReactNode; side: 1 | -1 }> = ({ a, b, spread = 0, len = 0.34, end, side }) => (
  <group rotation={[deg(-a), 0, deg(spread * side)]}>
    <mesh geometry={G.limb} material={inkFront} position={[0, -len / 2, 0]} castShadow />
    <group position={[0, -len, 0]} rotation={[deg(-b), 0, 0]}>
      <mesh geometry={G.limb} material={inkFront} position={[0, -len / 2, 0]} castShadow />
      <group position={[0, -len, 0]}>{end}</group>
    </group>
  </group>
);
export const Fig: React.FC<FigProps> = ({ x = 0, z = 0, y = 0, yaw = 0, s = 1, coat, mood = "neutral", blink = 1, look = [0, 0],
  armL = 8, armR = 8, elbowL = 0, elbowR = 0, spreadL = 8, spreadR = 8, walk = 0, bob = 0, tilt = 0, lean = 0, holdR, hair = "#16161d", hat, sit = false, tie }) => {
  const coatMat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: coat, roughness: 0.55, clearcoat: 0.25 }), [coat]);
  const sw = walk ? Math.sin(walk) : 0;
  const legA = sit ? 85 : sw * 32, legB = sit ? 85 : -sw * 32;
  const kneeA = sit ? 85 : Math.max(0, -Math.cos(walk)) * 30 * (walk ? 1 : 0), kneeB = sit ? 85 : Math.max(0, Math.cos(walk)) * 30 * (walk ? 1 : 0);
  const step = walk ? Math.abs(Math.cos(walk)) * 0.03 : 0;
  const [lx, ly] = look;
  const eyeY = 0.04 - ly * 0.002, eyeX = lx * 0.0025;
  const ey = blink * (mood === "surprised" ? 1.25 : 1);
  return (
    <group position={[x, y + bob + step, z]} rotation={[0, yaw, 0]} scale={s}>
      <group rotation={[deg(lean), 0, 0]}>
        {/* legs from hips */}
        {([[-0.1, legA, kneeA], [0.1, legB, kneeB]] as const).map(([hx, a, k], i) => (
          <group key={i} position={[hx, 0.78, 0]}>
            <Limb a={a} b={-k} len={0.37} side={i ? 1 : -1} spread={0} end={<Outlined geo={G.shoe} mat={white} scale={[1, 0.6, 1.5]} position={[0, -0.02, 0.04]} />} />
          </group>
        ))}
        {/* coat */}
        <Outlined geo={G.coat} mat={coatMat} position={[0, 1.08, 0]} scale={[1, 1, 0.78]} w={0.04} />
        {tie ? <group><mesh position={[0, 1.2, 0.18]}><boxGeometry args={[0.16, 0.28, 0.01]} /><meshStandardMaterial color="#f2efe6" /></mesh><mesh position={[0, 1.17, 0.19]} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[0.06, 0.06, 0.012]} /><meshStandardMaterial color={tie} /></mesh><mesh position={[0, 1.08, 0.19]}><boxGeometry args={[0.05, 0.18, 0.012]} /><meshStandardMaterial color={tie} /></mesh></group> : <mesh position={[0, 1.08, 0.175]}><boxGeometry args={[0.012, 0.5, 0.01]} /><meshBasicMaterial color={INK} /></mesh>}
        {/* arms from shoulders */}
        <group position={[-0.25, 1.34, 0]}><Limb a={armL} b={elbowL} spread={spreadL} len={0.3} side={-1} end={<Outlined geo={G.hand} mat={white} />} /></group>
        <group position={[0.25, 1.34, 0]}><Limb a={armR} b={elbowR} spread={spreadR} len={0.3} side={1} end={<group><Outlined geo={G.hand} mat={white} />{holdR}</group>} /></group>
        {/* head */}
        <group position={[0, 1.72, 0]} rotation={[0, 0, deg(tilt)]}>
          <Outlined geo={G.head} mat={white} w={0.05} />
          {hat}
          <mesh geometry={G.tuft} material={inkFront} position={[0.02, 0.31, 0]} rotation={[0, deg(90), deg(-30)]} />
          {/* face on the front (+z) */}
          <group position={[0, 0, 0.27]}>
            {[-1, 1].map((d) => <mesh key={d} geometry={G.eye} material={inkFront} position={[d * 0.1 + eyeX, eyeY, 0.02]} scale={[0.9, Math.max(0.08, ey), 0.5]} />)}
            {[-1, 1].map((d) => {
              const r = mood === "worried" || mood === "sad" ? d * 20 : mood === "sly" ? d * -15 : mood === "surprised" ? 0 : d * -5;
              return <mesh key={d} geometry={G.brow} material={inkFront} position={[d * 0.1 + eyeX, 0.13 + (mood === "surprised" ? 0.03 : 0), 0.0]} rotation={[0, 0, deg(90 + r)]} />;
            })}
            {mood === "happy" && <mesh geometry={G.smile} material={inkFront} position={[0, -0.07, 0.0]} rotation={[0, 0, Math.PI]} />}
            {mood === "sly" && <mesh geometry={G.smile} material={inkFront} position={[0.03, -0.09, 0.0]} rotation={[0, 0, Math.PI + 0.3]} scale={[0.7, 0.5, 1]} />}
            {(mood === "sad" || mood === "worried") && <mesh geometry={G.smile} material={inkFront} position={[0, -0.13, 0.0]} scale={[0.7, 0.6, 1]} />}
            {mood === "surprised" && <mesh geometry={G.ring} material={inkFront} position={[0, -0.1, 0.0]} />}
            {mood === "neutral" && <mesh position={[0, -0.1, 0]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.012, 0.09, 4, 8]} /><meshStandardMaterial color={INK} /></mesh>}
          </group>
        </group>
      </group>
      {/* contact shadow blob */}
      {!sit && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}><circleGeometry args={[0.38, 32]} /><meshBasicMaterial color="#000" transparent opacity={0.28} /></mesh>}
    </group>
  );
};

// camera rig: position + target, updated every frame
export const Cam: React.FC<{ pos: [number, number, number]; target: [number, number, number]; fov?: number }> = ({ pos, target, fov = 40 }) => {
  const { camera } = useThree();
  camera.position.set(...pos);
  (camera as THREE.PerspectiveCamera).fov = fov;
  camera.lookAt(...target);
  camera.updateProjectionMatrix();
  return null;
};

// a simple room: floor, back + side walls with stripes, optional window glow; lit warm or cold
export const Room: React.FC<{ wall?: string; floor?: string; w?: number; d?: number; h?: number; window?: boolean; night?: number }> = ({ wall = "#3d3350", floor = "#2a2233", w = 12, d = 10, h = 6, window: win = true, night = 0.3 }) => {
  const wallMat = useMemo(() => new THREE.MeshStandardMaterial({ color: wall, roughness: 0.9 }), [wall]);
  const floorMat = useMemo(() => new THREE.MeshStandardMaterial({ color: floor, roughness: 0.8 }), [floor]);
  const sky = new THREE.Color("#9ec3ea").lerp(new THREE.Color("#141a3a"), night);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={floorMat}><planeGeometry args={[w, d]} /></mesh>
      <mesh position={[0, h / 2, -d / 2]} receiveShadow material={wallMat}><planeGeometry args={[w, h]} /></mesh>
      <mesh position={[-w / 2, h / 2, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow material={wallMat}><planeGeometry args={[d, h]} /></mesh>
      {Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[-w / 2 + 0.5 + i, h / 2, -d / 2 + 0.01]}><planeGeometry args={[0.05, h]} /><meshStandardMaterial color={new THREE.Color(wall).multiplyScalar(0.8)} /></mesh>)}
      {win && <group position={[-2.6, 2.6, -d / 2 + 0.02]}>
        <mesh><planeGeometry args={[1.8, 1.5]} /><meshBasicMaterial color={sky} /></mesh>
        <mesh position={[0, 0, 0.01]}><planeGeometry args={[0.07, 1.5]} /><meshBasicMaterial color={INK} /></mesh>
        <mesh position={[0, 0, 0.01]}><planeGeometry args={[1.8, 0.07]} /><meshBasicMaterial color={INK} /></mesh>
        <mesh position={[0, 0, -0.005]}><planeGeometry args={[1.95, 1.65]} /><meshBasicMaterial color={INK} /></mesh>
      </group>}
    </group>
  );
};

// standard lighting: soft ambient, a warm key with shadows, a coloured rim from behind
export const Lights: React.FC<{ key_?: string; rim?: string; amb?: number; keyI?: number; keyPos?: [number, number, number] }> = ({ key_ = "#ffe2b8", rim = "#7fb6ff", amb = 0.45, keyI = 2.2, keyPos = [3, 6, 4] }) => (
  <>
    <ambientLight intensity={amb} />
    <hemisphereLight args={["#bcd0ff", "#2a2233", 0.5]} />
    <directionalLight color={key_} intensity={keyI} position={keyPos} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-bias={-0.0005} />
    <directionalLight color={rim} intensity={1.6} position={[-4, 4, -5]} />
  </>
);

// big vertical-format captions (HTML overlay)
export const Captions9x16: React.FC<{ f: number; words: [number, number, string][]; chunks: [number, number][]; y?: number }> = ({ f, words, chunks, y = 1330 }) => {
  const ci = chunks.findIndex(([a, b]) => f >= words[a][0] - 2 && f <= (chunks[chunks.indexOf(chunks.find((c) => c[0] === a)!) + 1] ? words[chunks[chunks.findIndex((c) => c[0] === a) + 1][0]][0] - 1 : words[b][1] + 20));
  if (ci < 0) return null;
  const [a, b] = chunks[ci];
  return (
    <div style={{ position: "absolute", top: y, width: "100%", padding: "0 60px", boxSizing: "border-box", textAlign: "center" }}>
      <span style={{ fontFamily: CAPTION_FONT, fontWeight: 800, fontSize: 82, lineHeight: 1.1, color: "#ffffff", WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill", letterSpacing: -1 }}>
        {words.slice(a, b + 1).map(([s, , w], i) => <span key={i} style={{ color: f >= s ? "#ffcf5a" : "#ffffff" }}>{w}{i < b - a ? " " : ""}</span>)}
      </span>
    </div>
  );
};
