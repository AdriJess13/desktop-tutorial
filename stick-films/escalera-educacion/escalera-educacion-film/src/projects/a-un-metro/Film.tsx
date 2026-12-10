import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CAPTION_FONT, INK, Sfx } from "../mariposas/kit";
import { blinkAt, Cam, eio, eout, Fig, keys, lerp, ramp } from "../_3d/kit3d";
import { Box, Diamond, Dust, Glow, Helmet, Pickaxe } from "../_3d/props3d";
import { Film3D, Shot3D } from "../_3d/shell";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "A un metro" (9:16, 3D, Spanish): two miners dig toward diamonds in a cut-away mine. Both dig and dig (fronts advance, chips fly).
// The orange miner gives up, drops the pickaxe and walks away — x-ray: the diamond was one metre past his tunnel's end. The teal
// miner keeps going, one more blow, sparks, and the wall breaks into light: a glowing diamond lifted overhead. Wide shot: the one who
// quit sits on the surface; the one who kept going glows deep below. You end holding the diamond out to the viewer.
// Narration: Kokoro em_alex (local), +15 frames. Key frames: "Dos mineros" f23–31 · "Cavan" f89 · "cavan" f123 · "nada" f179 ·
// "Uno se cansa" f201–218 · "Esto no sirve" f244–264 · "se da la vuelta" f306–324 · "Estaba a un metro" f349–373 · "El otro sigue" f396–413 ·
// "Un golpe más" f437–458 · "otro" f485 · "Y entonces" f510–516 · "brilla" f554 · "no fallas" f611–618 · "demasiado pronto" f666–685 ·
// "Entonces" f709 · "tu diamante" f797–803.
export const FILM_FRAMES = VOICE_END + 90;
const TEAL = "#1fae9c", ORANGE = "#ee8a2a";
const LANE_A = 2.3, LANE_B = 0; // tunnel floor heights: orange above, teal below
const STOP_A = 1.2, DIAM_A = 2.2, DIAM_B = 3.0; // orange stops at x=1.2, its diamond sits 1 m further

const SFX: Sfx[] = [
  [89, "sfx_hand", 0.45], [104, "sfx_hand", 0.4], [123, "sfx_hand", 0.45], [140, "sfx_hand", 0.4], [160, "sfx_hand", 0.4],
  [244, "sfx_breath", 0.35], [270, "sfx_phone_down", 0.4], [349, "sfx_reveal_hit", 0.35], [373, "sfx_heart_chime", 0.2],
  [437, "sfx_hand", 0.55], [458, "sfx_hand", 0.5], [485, "sfx_hand", 0.55], [516, "sfx_crumple", 0.45], [554, "sfx_heart_chime", 0.5],
  [560, "sfx_reveal_hit", 0.3], [803, "sfx_heart_chime", 0.3],
];
// pickaxe swing: arm angle up (170) → down (55) on each blow frame
const swing = (f: number, hits: number[]) => {
  for (const h of hits) { if (f >= h - 12 && f < h) return lerp(70, 175, eout((f - (h - 12)) / 12)); if (f >= h && f < h + 6) return lerp(175, 55, (f - h) / 6); }
  return 70;
};
const hitsEvery = (a: number, b: number, step: number) => Array.from({ length: Math.floor((b - a) / step) }, (_, i) => a + 12 + i * step);
const PICK = (r = 1.3) => <group rotation={[0, 0, 0]} position={[0, 0, 0.05]}><group rotation={[r, 0, 0]}><Pickaxe /></group></group>;

// the mine diorama: rock bands with two tunnels; tunnel fronts at xA / xB; x-ray makes the rock past A see-through
const Mine: React.FC<{ f: number; xA: number; xB: number; xray?: number; broken?: number; showA?: boolean }> = ({ f, xA, xB, xray = 0, broken = 0 }) => {
  const rock = "#6b4a34", dark = "#3e2a1e";
  return (
    <group>
      <mesh position={[0, 1.5, -0.9]} receiveShadow><planeGeometry args={[30, 14]} /><meshStandardMaterial color={dark} roughness={1} /></mesh>
      {/* surface */}
      <Box p={[0, 4.6, 0]} s={[30, 0.3, 2]} c="#4f8a5a" outline={false} />
      <Box p={[0, 4.05, 0]} s={[30, 0.8, 1.8]} c={rock} outline={false} rough={1} />
      <Box p={[0, LANE_A - 0.35, 0]} s={[30, 0.7, 1.8]} c={rock} outline={false} rough={1} />
      <Box p={[0, -0.6, 0]} s={[30, 1.2, 1.8]} c={rock} outline={false} rough={1} />
      {/* rock still filling each tunnel past its front */}
      <group><Box p={[xA + 6, LANE_A + 0.8, 0]} s={[12, 1.6, 1.8]} c={rock} outline={false} rough={1} glow={0} /></group>
      {xray > 0 && <mesh position={[xA + 6, LANE_A + 0.8, 0.95]}><planeGeometry args={[12, 1.6]} /><meshBasicMaterial color="#1a1020" transparent opacity={0.75 * xray} /></mesh>}
      {broken < 1 && <Box p={[xB + 6, LANE_B + 0.8, 0]} s={[12, 1.6, 1.8]} c={rock} outline={false} rough={1} />}
      {broken >= 1 && <Box p={[DIAM_B + 0.6 + 6, LANE_B + 0.8, 0]} s={[12, 1.6, 1.8]} c={rock} outline={false} rough={1} />}
      {/* diamonds in the rock (only visible through x-ray / once broken) */}
      <group position={[0, 0, xray > 0 ? 1.0 : 0]}><Diamond p={[DIAM_A, LANE_A + 0.7, 0]} s={0.7} spin={f * 0.05} glow={xray} /></group>
      {broken > 0 && <Diamond p={[DIAM_B, LANE_B + 0.7, 0.3]} s={0.7} spin={f * 0.05} glow={broken} />}
      {/* stones texture */}
      
      <ambientLight intensity={0.35} /><hemisphereLight args={["#ffe2b8", "#1a1020", 0.4]} />
      <directionalLight color="#ffe2b8" intensity={0.8} position={[2, 8, 6]} castShadow />
      <Dust f={f} n={30} c="#d9b08a" box={[10, 5, 1]} center={[0, 2, 0]} />
    </group>
  );
};
const Chips: React.FC<{ f: number; x: number; y: number; hits: number[] }> = ({ f, x, y, hits }) => (
  <group>{hits.filter((h) => f >= h && f < h + 18).map((h) => Array.from({ length: 5 }, (_, i) => {
    const t = (f - h) / 18; return <Box key={h + "-" + i} p={[x - t * (0.3 + i * 0.12), y + 0.9 + t * 0.6 - t * t * 1.5, 0.3 + (i - 2) * 0.1]} s={[0.07, 0.07, 0.07]} c="#8a6a52" outline={false} />;
  }))}</group>
);

const A_HITS = hitsEvery(86, 200, 18), B_HITS = hitsEvery(86, 360, 18);
const frontA = (f: number) => lerp(-1.5, STOP_A, ramp(f, 86, 200));
const frontB = (f: number) => lerp(-1.5, DIAM_B - 1.0, ramp(f, 86, 510));
const SHOTS: Shot3D[] = [
  // 1 · two miners look for diamonds: wide cut-away, both walk in with pickaxes, helmet lamps on
  { from: 0, to: 86, bg: "#0f0b14", render: (f) => (
    <>
      <Cam pos={[lerp(-3.4, -1.8, ramp(f, 0, 86)), 2.2, 7.0]} target={[lerp(-3.4, -1.8, ramp(f, 0, 86)), 2.0, 0]} fov={44} />
      <Mine f={f} xA={frontA(f)} xB={frontB(f)} />
      <Fig x={lerp(-4.6, -2.3, eio(ramp(f, 0, 70)))} y={LANE_A} s={0.8} yaw={Math.PI / 2} coat={ORANGE} hat={<Helmet />} mood="happy" walk={f < 70 ? f * 0.35 : 0} blink={blinkAt(f, 2)} armR={60} elbowR={-20} holdR={PICK()} />
      <Fig x={lerp(-4.6, -2.3, eio(ramp(f, 6, 78)))} y={LANE_B} s={0.8} yaw={Math.PI / 2} coat={TEAL} hat={<Helmet />} mood="happy" walk={f < 78 ? f * 0.35 : 0} blink={blinkAt(f, 1)} armR={60} elbowR={-20} holdR={PICK()} />
    </>
  ) },
  // 2 · they dig, and dig, and find nothing: swings, flying chips, the tunnels lengthen
  { from: 86, to: 198, bg: "#0f0b14", render: (f) => (
    <>
      <Cam pos={[lerp(-0.5, 0.5, ramp(f, 86, 198)), 2.0, 8.5]} target={[0, 1.8, 0]} fov={44} />
      <Mine f={f} xA={frontA(f)} xB={frontB(f)} />
      <Fig x={frontA(f) - 0.75} y={LANE_A} s={0.8} yaw={Math.PI / 2} coat={ORANGE} hat={<Helmet />} mood="worried" blink={blinkAt(f, 2)} armR={swing(f, A_HITS)} elbowR={-10} holdR={PICK()} lean={5} />
      <Fig x={frontB(f) - 0.75} y={LANE_B} s={0.8} yaw={Math.PI / 2} coat={TEAL} hat={<Helmet />} mood="neutral" blink={blinkAt(f, 1)} armR={swing(f, B_HITS)} elbowR={-10} holdR={PICK()} lean={5} />
      <Chips f={f} x={frontA(f)} y={LANE_A} hits={A_HITS} /><Chips f={f} x={frontB(f)} y={LANE_B} hits={B_HITS} />
      <Glow p={[frontA(f) - 0.3, LANE_A + 1, 0.8]} c="#fff1c4" i={2} d={3} /><Glow p={[frontB(f) - 0.3, LANE_B + 1, 0.8]} c="#fff1c4" i={2} d={3} />
    </>
  ) },
  // 3 · one gets tired. "This is useless," he says, and turns around: drops the pickaxe, walks back left
  { from: 198, to: 345, bg: "#0f0b14", render: (f) => {
    const walk = eio(ramp(f, 306, 345));
    const drop = eout(ramp(f, 262, 276));
    return (
      <>
        <Cam pos={[lerp(0.6, -0.2, ramp(f, 198, 345)), LANE_A + 1.0, 5.2]} target={[0.2, LANE_A + 0.6, 0]} fov={42} />
        <Mine f={f} xA={STOP_A} xB={frontB(f)} />
        {drop > 0 && <group position={[STOP_A - 0.45, LANE_A + lerp(0.7, 0.05, drop), 0.3]} rotation={[0, 0, lerp(0, Math.PI / 2, drop)]}><Pickaxe /></group>}
        <Fig x={lerp(STOP_A - 0.75, -3.5, walk)} y={LANE_A} s={0.8} yaw={f > 300 ? -Math.PI / 2 : f > 240 ? Math.PI / 6 : Math.PI / 2} coat={ORANGE} hat={<Helmet />} mood="sad" blink={blinkAt(f, 2)}
          armR={f < 262 ? 60 : 8} elbowR={f < 262 ? -20 : 0} holdR={f < 262 ? PICK() : undefined} walk={walk > 0 && walk < 1 ? f * 0.35 : 0} tilt={f > 230 && f < 300 ? 10 : 0} look={[0, 10]} />
        <Glow p={[STOP_A - 0.6, LANE_A + 1.2, 0.8]} c="#fff1c4" i={1.5} d={3} />
      </>
    );
  } },
  // 4 · he was one metre away: x-ray — the rock past his tunnel turns see-through; the diamond glows a metre beyond; a gold measure line
  { from: 345, to: 395, bg: "#0f0b14", render: (f) => {
    const x = eout(ramp(f, 348, 362));
    return (
      <>
        <Cam pos={[lerp(1.2, 1.7, ramp(f, 345, 395)), LANE_A + 1.0, 5.4]} target={[1.6, LANE_A + 0.7, 0]} fov={40} />
        <Mine f={f} xA={STOP_A} xB={frontB(f)} xray={x} />
        {x > 0.3 && <Box p={[(STOP_A + DIAM_A) / 2, LANE_A + 0.15, 1.0]} s={[(DIAM_A - STOP_A) * x, 0.04, 0.04]} c="#ffcf5a" glow={1} outline={false} />}
        {x > 0.3 && [STOP_A, DIAM_A].map((xx, i) => <Box key={i} p={[xx, LANE_A + 0.15, 1.0]} s={[0.04, 0.25, 0.04]} c="#ffcf5a" glow={1} outline={false} />)}
      </>
    );
  } },
  // 5 · the other keeps going. One more blow, and another: close-up swings, sparks, cracks
  { from: 395, to: 510, bg: "#0f0b14", render: (f) => {
    const hits = [437, 458, 485, 505];
    return (
      <>
        <Cam pos={[lerp(frontB(f) + 0.6, frontB(f) + 0.2, ramp(f, 395, 510)), LANE_B + 1.1, 3.2]} target={[frontB(f) - 0.3, LANE_B + 0.9, 0]} fov={42} />
        <Mine f={f} xA={STOP_A} xB={frontB(f)} />
        <Fig x={frontB(f) - 0.75} y={LANE_B} s={0.8} yaw={Math.PI / 2} coat={TEAL} hat={<Helmet />} mood={f > 480 ? "happy" : "worried"} blink={blinkAt(f, 1)} armR={swing(f, hits)} elbowR={-10} holdR={PICK()} lean={8} />
        <Chips f={f} x={frontB(f)} y={LANE_B} hits={hits} />
        {hits.filter((h) => f >= h && f < h + 8).map((h) => <Glow key={h} p={[frontB(f), LANE_B + 0.9, 0.6]} c="#ffd166" i={6} d={3} />)}
        <Glow p={[frontB(f) - 0.3, LANE_B + 1.1, 0.8]} c="#fff1c4" i={2} d={3} />
      </>
    );
  } },
  // 6 · and then… it shines: the wall breaks into light; you lift the diamond overhead
  { from: 510, to: 582, bg: "#0f0b14", render: (f) => {
    const b = eout(ramp(f, 548, 560));
    const lift = eout(ramp(f, 562, 578));
    return (
      <>
        <Cam pos={[DIAM_B - 1.1, LANE_B + 1.1, lerp(4.8, 4.0, ramp(f, 510, 582))]} target={[DIAM_B - 1.0, LANE_B + 0.9, 0]} fov={42} />
        <Mine f={f} xA={STOP_A} xB={DIAM_B - 1.0} broken={b} />
        <Fig x={DIAM_B - 1.0 - 0.6} y={LANE_B} s={0.8} yaw={lift > 0 ? Math.PI / 4 : Math.PI / 2} coat={TEAL} hat={<Helmet />} mood={b > 0.5 ? "surprised" : "neutral"} blink={blinkAt(f, 1)}
          armR={lift > 0 ? lerp(60, 170, lift) : swing(f, [548])} armL={lerp(8, 170, lift)} elbowR={-10} holdR={lift > 0 ? <Diamond p={[0, 0.25, 0]} s={0.9} spin={f * 0.08} /> : PICK()} />
        {b > 0 && <Glow p={[DIAM_B, LANE_B + 0.8, 1]} c="#7fe8ff" i={4 * b} d={6} />}
      </>
    );
  } },
  // 7 · often you don't fail, you just stop too soon: wide cross-section — the one who quit sits on the surface; you glow deep below
  { from: 582, to: 709, bg: "#0f0b14", render: (f) => {
    const k = eio(ramp(f, 582, 705));
    return (
      <>
        <Cam pos={[0.6, lerp(1.8, 3.2, k), lerp(8, 12, k)]} target={[0.6, lerp(1.6, 2.9, k), 0]} fov={46} />
        <Mine f={f} xA={STOP_A} xB={DIAM_B - 1.0} broken={1} />
        <Fig x={-1.2} y={4.75} s={0.8} yaw={0.3} coat={ORANGE} hat={<Helmet />} mood="sad" blink={blinkAt(f, 2)} look={[0, 14]} tilt={10} />
        <Fig x={DIAM_B - 1.6} y={LANE_B} s={0.8} yaw={0.4} coat={TEAL} hat={<Helmet />} mood="happy" blink={blinkAt(f, 1)} armR={150} elbowR={-10} holdR={<Diamond p={[0, 0.25, 0]} s={0.9} spin={f * 0.08} />} />
      </>
    );
  } },
  // 8 · so… how far are you from your diamond? Close-up: you hold it out to the viewer
  { from: 709, to: 99999, bg: "#0f0b14", render: (f) => {
    const up = eout(ramp(f, 740, 760));
    return (
      <>
        <Cam pos={[0.1, 1.5, lerp(2.4, 2.0, ramp(f, 709, 908))]} target={[0, 1.35, 0]} fov={38} />
        <mesh position={[0, 2, -2]}><planeGeometry args={[12, 8]} /><meshStandardMaterial color="#3e2a1e" /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[12, 12]} /><meshStandardMaterial color="#5a3e2c" /></mesh>
        <ambientLight intensity={0.45} /><directionalLight color="#ffe2b8" intensity={1.4} position={[2, 5, 4]} castShadow />
        <Dust f={f} c="#9fe9ff" />
        <Fig coat={TEAL} hat={<Helmet />} mood={f > 740 ? "happy" : "neutral"} blink={blinkAt(f, 1)} look={[0, 0]} armR={lerp(8, 80, up)} elbowR={lerp(0, 10, up)} spreadR={lerp(8, -10, up)}
          holdR={up > 0.05 ? <Diamond p={[0, 0.15, 0.15]} s={0.6 * up} spin={f * 0.06} /> : undefined} />
      </>
    );
  } },
];

export const AUnMetroFilm: React.FC = () => <Film3D slug="a-un-metro" total={FILM_FRAMES} voiceEnd={VOICE_END} words={WORDS} chunks={CHUNKS} sfx={SFX} shots={SHOTS} />;

// thumbnail: the orange miner walking away; x-ray shows the diamond right behind the wall; "A 1 METRO…"
export const AUnMetroThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0f0b14" }}>
    <ThreeCanvas width={2560} height={1440} shadows camera={{ fov: 40 }}>
      <color attach="background" args={["#0f0b14"]} />
      <Cam pos={[1.0, LANE_A + 1.0, 4.6]} target={[1.4, LANE_A + 0.8, 0]} fov={42} />
      <Mine f={10} xA={STOP_A} xB={-1} xray={1} />
      <Fig x={0} y={LANE_A} s={0.8} yaw={-Math.PI / 3} coat={ORANGE} hat={<Helmet />} mood="sad" look={[0, 10]} tilt={10} />
      <group position={[STOP_A - 0.4, LANE_A + 0.05, 0.3]} rotation={[0, 0, Math.PI / 2]}><Pickaxe /></group>
      <Box p={[(STOP_A + DIAM_A) / 2, LANE_A + 0.15, 1.0]} s={[DIAM_A - STOP_A, 0.05, 0.05]} c="#ffcf5a" glow={1} outline={false} />
    </ThreeCanvas>
    <div style={{ position: "absolute", left: 0, top: 70, width: 2560, textAlign: "center", fontFamily: CAPTION_FONT, fontWeight: 800, fontSize: 240, color: "#ffcf5a", WebkitTextStroke: `24px ${INK}`, paintOrder: "stroke fill", transform: "rotate(-2deg)" }}>¡A 1 METRO!</div>
  </AbsoluteFill>
);
