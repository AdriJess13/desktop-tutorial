import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CAPTION_FONT, INK, Sfx } from "../mariposas/kit";
import { blinkAt, Cam, eio, eout, Fig, keys, lerp, Lights, pop, ramp, Room } from "../_3d/kit3d";
import { Box, Dust, Glow } from "../_3d/props3d";
import { Film3D, H9, Shot3D, W9 } from "../_3d/shell";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "El 1%" (9:16, 3D, Spanish): improving 1% a day, acted out with glowing cubes. You (teal) hold a tiny glowing cube — it looks like
// nothing. A page today, another tomorrow: you step onto one small cube, then another, while two passers-by don't notice. Then a year
// in time-lapse: the staircase races upward and the camera pulls back. "Thirty-seven times better": a towering gold column, you on top
// (1.01^365 ≈ 37.8). Getting 1% worse each day: an orange figure sinks step by step into the dark and shrinks (0.99^365 ≈ 0.03). The
// difference is in all the small days: a long path of cubes lights up one by one. You end holding a glowing cube out to the viewer.
// Narration: Kokoro em_alex (local), +15 frames. Key frames: "Parece nada" f94–109 · "Hoy" f132 · "Mañana" f177 · "Nadie" f222 ·
// "Pero si mejoras" f307–321 · "un año" f396–402 · "no eres un poco mejor" f426–461 · "Eres treinta y siete veces mejor" f485–539 ·
// "Y si empeoras" f563–572 · "casi desapareces" f648–660 · "La diferencia" f698 · "todos los pequeños" f796–815 · "Entonces" f843 · "hoy" f941.
export const FILM_FRAMES = VOICE_END + 90;
const TEAL = "#1fae9c", ORANGE = "#ee8a2a", GOLD = "#ffcf5a";

const SFX: Sfx[] = [
  [60, "sfx_reveal_hit", 0.2], [132, "sfx_hand", 0.35], [177, "sfx_hand", 0.35], [307, "sfx_whoosh", 0.2], [340, "sfx_clock_fast", 0.35],
  [485, "sfx_reveal_hit", 0.35], [511, "sfx_heart_chime", 0.35], [563, "sfx_whoosh", 0.2], [648, "sfx_reveal_hit", 0.2], [698, "sfx_page", 0.3],
  [760, "sfx_coin", 0.25], [815, "sfx_heart_chime", 0.3], [941, "sfx_heart_chime", 0.3],
];
const Cube: React.FC<{ p: [number, number, number]; s?: number; glow?: number; c?: string }> = ({ p, s = 0.22, glow = 0.6, c = GOLD }) => <Box p={p} s={[s, s, s]} c={c} glow={glow} rough={0.3} />;
const holdCube = (k: number) => <group position={[0, -0.02, 0.1]} scale={k}><Cube p={[0, 0, 0]} s={0.16} glow={0.9} /><Glow p={[0, 0, 0.2]} c={GOLD} i={2} d={2} /></group>;

const SHOTS: Shot3D[] = [
  // 1 · improving 1% a day: you look at a tiny glowing cube in your hand. It seems like nothing.
  { from: 0, to: 128, bg: "#241d30", render: (f) => (
    <>
      <Cam pos={[lerp(1.2, 0.5, eio(ramp(f, 0, 128))), 1.75, lerp(3.4, 2.4, eio(ramp(f, 0, 128)))]} target={[0, 1.45, 0]} fov={38} />
      <Lights amb={0.35} /><Room night={0.8} /><Dust f={f} />
      <Fig coat={TEAL} mood={f < 90 ? "neutral" : "sly"} blink={blinkAt(f, 1)} look={[6, 16]} armR={keys(f, [[30, 8], [55, 70]])} elbowR={keys(f, [[30, 0], [55, 60]])} holdR={f > 55 ? holdCube(pop(f, 55, 10)) : undefined} tilt={f > 94 ? 8 : 0} />
    </>
  ) },
  // 2 · a page today, another tomorrow: you step up onto one small cube, then a second; two passers-by walk past without noticing
  { from: 128, to: 305, bg: "#241d30", render: (f) => {
    const u1 = eout(ramp(f, 132, 150)), u2 = eout(ramp(f, 177, 195));
    const h = u1 * 0.12 + u2 * 0.12;
    return (
      <>
        <Cam pos={[lerp(3.2, 2.6, ramp(f, 128, 305)), 1.4, 4.2]} target={[0.4, 1.0, 0]} fov={40} />
        <Lights amb={0.4} /><Room night={0.6} /><Dust f={f} />
        <Box p={[0.35, 0.06, 0]} s={[0.7, 0.12, 0.7]} c={GOLD} glow={0.35 * u1} rough={0.3} />
        {u2 > 0 && <Box p={[0.75, 0.18, 0]} s={[0.7, 0.12, 0.7]} c={GOLD} glow={0.35 * u2} rough={0.3} />}
        <Fig x={lerp(-0.3, lerp(0.35, 0.75, u2), u1)} y={h} coat={TEAL} mood="happy" blink={blinkAt(f, 1)} yaw={Math.PI / 2 * 0.6} walk={(f > 132 && f < 150) || (f > 177 && f < 195) ? f * 0.4 : 0} look={[0, 6]} />
        {[0, 1].map((i) => { const k = ramp(f, 215 + i * 20, 300 + i * 20); return k > 0 && k < 1 && <Fig key={i} x={lerp(-4, 4, k)} z={-1.4 - i * 0.6} coat={i ? "#6f8fb5" : "#9a6b8a"} yaw={Math.PI / 2} walk={f * 0.35} mood="neutral" blink={blinkAt(f, 3 + i)} look={[0, 0]} />; })}
      </>
    );
  } },
  // 3 · but 1% every day for a year: time-lapse — light cycles, the staircase races upward, the camera pulls back and rises
  { from: 305, to: 482, bg: "#1b1828", render: (f) => {
    const k = eio(ramp(f, 315, 470));
    const n = Math.floor(2 + k * 28);
    const day = Math.sin(f * 0.35) * 0.5 + 0.5;
    const top = n * 0.12;
    return (
      <>
        <Cam pos={[0.35 + (n - 1) * 0.16 + lerp(2.5, 5, k), top + lerp(1.2, 2.5, k), lerp(4.5, 8, k)]} target={[0.35 + (n - 1) * 0.16 - lerp(0, 1.5, k), top + 0.6, 0]} fov={42} />
        <Lights amb={0.3 + day * 0.25} keyI={1.4 + day * 1.4} /><Room night={1 - day} w={30} d={20} h={14} window={false} />
        {Array.from({ length: n }, (_, i) => <Box key={i} p={[0.35 + i * 0.16, 0.06 + i * 0.12, 0]} s={[0.7, 0.12 + i * 0.0, 0.7]} c={GOLD} glow={0.25} rough={0.3} />)}
        <Fig x={0.35 + (n - 1) * 0.16} y={top} coat={TEAL} mood="happy" blink={blinkAt(f, 1)} yaw={Math.PI / 2 * 0.5} walk={f * 0.4} look={[0, 0]} />
        <Dust f={f * 3} n={40} box={[14, 8, 8]} center={[2, 3, 0]} />
      </>
    );
  } },
  // 4 · thirty-seven times better: a towering gold column, you on top, arms up; low dramatic angle
  { from: 482, to: 560, bg: "#120f1c", render: (f) => {
    const g = eout(ramp(f, 485, 530));
    const H = lerp(1.5, 6.5, g);
    return (
      <>
        <Cam pos={[lerp(2.2, 3.2, ramp(f, 482, 560)), 0.6, 5.5]} target={[0, H * 0.75, 0]} fov={50} />
        <Lights amb={0.3} keyI={1.6} rim="#ffcf5a" /><Room night={1} w={30} d={20} h={20} window={false} />
        <Box p={[0, H / 2, 0]} s={[1.2, H, 1.2]} c={GOLD} glow={0.5} rough={0.25} />
        {Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[0, H * (i / 12), 0]}><boxGeometry args={[1.23, 0.012, 1.23]} /><meshBasicMaterial color="#c8962a" /></mesh>)}
        <Glow p={[0, H + 1.5, 1]} c={GOLD} i={6} d={10} />
        <Fig y={H} coat={TEAL} mood="happy" blink={blinkAt(f, 1)} armL={170} armR={170} spreadL={20} spreadR={20} bob={Math.abs(Math.sin(f * 0.25)) * 0.05} look={[0, -10]} />
        <Dust f={f * 2} n={80} c={GOLD} box={[6, 10, 6]} center={[0, H, 0]} />
      </>
    );
  } },
  // 5 · and if you get 1% worse each day… you almost disappear: an orange figure sinks down dark steps, shrinking, red light
  { from: 560, to: 695, bg: "#0d0a12", render: (f) => {
    const k = eio(ramp(f, 565, 685));
    const s = lerp(1, 0.18, k);
    return (
      <>
        <Cam pos={[2.6, lerp(1.6, 0.9, k), 4.2]} target={[lerp(0, 1.4, k), lerp(1, -0.6, k), lerp(0, -1.5, k)]} fov={40} />
        <ambientLight intensity={0.6} /><directionalLight color="#ff6a5a" intensity={2.6} position={[-3, 5, 3]} castShadow /><pointLight color="#ff8a6a" intensity={4} distance={4} position={[k * 2.4 + 0.5, -k * 2.0 + 1.2, -k * 2.4 + 1]} />
        <fog attach="fog" args={["#0d0a12", 4, 12]} />
        {Array.from({ length: 10 }, (_, i) => <Box key={i} p={[i * 0.3, -i * 0.25, -i * 0.3]} s={[1.2, 0.2, 1.2]} c="#4a4252" />)}
        <Fig x={k * 2.4} y={-k * 2.0 + 0.1} z={-k * 2.4} s={s} coat={ORANGE} mood="sad" blink={blinkAt(f, 2)} yaw={Math.PI * 0.75} walk={k > 0 && k < 1 ? f * 0.3 : 0} look={[0, 10]} />
      </>
    );
  } },
  // 6 · the difference isn't one big day, it's all the small ones: a long path of cubes lights up one by one as you walk along it
  { from: 695, to: 840, bg: "#1b1828", render: (f) => {
    const w = ramp(f, 700, 835);
    const lit = Math.floor(w * 40);
    return (
      <>
        <Cam pos={[lerp(-1, 4, w) + 1.8, 1.8, 4.6]} target={[lerp(-1, 4, w), 1.0, -0.2]} fov={44} />
        <Lights amb={0.35} keyI={1.8} /><Room night={0.7} w={30} d={12} window={false} />
        {Array.from({ length: 40 }, (_, i) => <Cube key={i} p={[-3 + i * 0.25, 0.11, 0.6]} s={0.18} glow={i < lit ? 0.9 : 0.02} c={i < lit ? GOLD : "#5a5262"} />)}
        <Fig x={lerp(-1, 4, w)} z={0} coat={TEAL} mood="happy" blink={blinkAt(f, 1)} yaw={Math.PI / 2} walk={f * 0.35} look={[0, 6]} />
        <Glow p={[lerp(-1, 4, w), 0.6, 1]} c={GOLD} i={2.5} d={3} />
      </>
    );
  } },
  // 7 · so… what 1% will you add today? Close-up: you hold a glowing cube out to the viewer
  { from: 840, to: 99999, bg: "#241d30", render: (f) => {
    const up = eout(ramp(f, 870, 890));
    return (
      <>
        <Cam pos={[0.15, 1.55, lerp(2.3, 1.9, ramp(f, 840, 1030))]} target={[0, 1.4, 0]} fov={38} />
        <Lights amb={0.4} /><Room night={0.8} /><Dust f={f} c={GOLD} />
        <Fig coat={TEAL} mood={f > 870 ? "happy" : "neutral"} blink={blinkAt(f, 1)} look={[0, 0]} armR={lerp(8, 80, up)} elbowR={lerp(0, 10, up)} spreadR={lerp(8, -10, up)} holdR={up > 0.05 ? holdCube(up * 0.9) : undefined} />
      </>
    );
  } },
];

export const UnoPorCientoFilm: React.FC = () => <Film3D slug="uno-por-ciento" total={FILM_FRAMES} voiceEnd={VOICE_END} words={WORDS} chunks={CHUNKS} sfx={SFX} shots={SHOTS} />;

// YouTube thumbnail (16:9): you on top of the glowing gold column, a tiny orange figure at the bottom, "1% AL DÍA = x37"
export const UnoPorCientoThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#120f1c" }}>
    <ThreeCanvas width={2560} height={1440} shadows camera={{ fov: 40 }}>
      <color attach="background" args={["#120f1c"]} />
      <Cam pos={[4.5, 4.2, 12]} target={[1.0, 3.6, 0]} fov={42} />
      <Lights amb={0.35} keyI={1.8} rim="#ffcf5a" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 40]} /><meshStandardMaterial color="#1e1828" /></mesh>
      <Box p={[2.6, 2.6, 0]} s={[1.3, 5.2, 1.3]} c={GOLD} glow={0.5} rough={0.25} />
      <Glow p={[2.6, 7, 1.5]} c={GOLD} i={8} d={10} />
      <Fig x={2.6} y={5.2} s={1.3} coat={TEAL} mood="happy" armL={170} armR={170} spreadL={20} spreadR={20} look={[0, -6]} />
      <Fig x={4.6} y={0} s={0.8} coat={ORANGE} mood="sad" look={[8, -12]} yaw={0.5} />
    </ThreeCanvas>
    <div style={{ position: "absolute", left: 60, top: 120, width: 1300, fontFamily: CAPTION_FONT, fontWeight: 800, fontSize: 230, lineHeight: 1, color: GOLD, WebkitTextStroke: `22px ${INK}`, paintOrder: "stroke fill", transform: "rotate(-3deg)" }}>1% AL DÍA</div>
    <div style={{ position: "absolute", left: 120, top: 400, fontFamily: CAPTION_FONT, fontWeight: 800, fontSize: 300, color: "#ffffff", WebkitTextStroke: `26px ${INK}`, paintOrder: "stroke fill", transform: "rotate(-3deg)" }}>= ×37</div>
  </AbsoluteFill>
);
