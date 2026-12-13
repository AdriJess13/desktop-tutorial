import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CAPTION_FONT, INK, Sfx } from "../mariposas/kit";
import { blinkAt, Cam, eio, eout, Fig, FigProps, lerp, ramp } from "../_3d/kit3d";
import { Box, Glow } from "../_3d/props3d";
import { Film3D, Shot3D } from "../_3d/shell";
import { Bars, Car, City, Fedora, MoneyStack, PizzaBox, Rain, Sirens, Street, StreetLamp, SUIT, RED, GOLD } from "../_3d/mafia";
import { CHUNKS, VOICE_END, WORDS } from "./words";
import { WORDS as OLD_WORDS } from "./words_old";

// "Dinero fácil" (9:16, 3D noir, Spanish): an original street parable. Two brothers, same block, same need, under one street lamp.
// One joins the gang: a dark suit and hat, a shiny car, cash in hand, goons nodding. The other delivers pizzas in the rain while the
// gang laughs from the car. A year later: sirens, red-blue light — the first ends up behind bars. The second opens his own little
// pizzeria, warm light, customers walking in. Easy money comes dear, always. You end at a fork: a dark alley with a black car, or a
// warm lit street. Which way do you choose? Narration: Kokoro em_alex (local, 0.92x), +15 frames.
// Key frames: "Dos hermanos" f23–32 · "Mismo barrio" f63 · "Misma necesidad" f105 · "se unió a la banda" f163–189 · "dinero rápido" f201 ·
// "coches" f227 · "respetaban" f258 · "repartía pizzas" f305–322 · "lluvia" f351 · "se reían de él" f381–409 · "Un año después" f427–442 ·
// "sirenas" f457 · "acabó en una celda" f530–556 · "abrió su propia pizzería" f601–633 · "Pequeña" f662 · "Pero suya" f696–710 ·
// "El dinero fácil sale caro" f735–782 · "Siempre" f805 · "Qué camino eliges tú" f835–872.
export const FILM_FRAMES = VOICE_END + 90;
const A_COAT = "#5a5aa0", B_COAT = "#e8a23a";

const SFX: Sfx[] = [
  [23, "sfx_whoosh", 0.12], [163, "sfx_reveal_hit", 0.25], [201, "sfx_cash", 0.4], [227, "sfx_whoosh", 0.2], [305, "sfx_page", 0.0],
  [381, "sfx_giggle", 0.35], [457, "sfx_clock_fast", 0.3], [530, "sfx_phone_down", 0.45], [556, "sfx_reveal_hit", 0.35], [601, "sfx_unfold", 0.3],
  [633, "sfx_heart_chime", 0.35], [710, "sfx_heart_chime", 0.3], [782, "sfx_reveal_hit", 0.3], [872, "sfx_heart_chime", 0.3],
].filter((s) => (s[2] as number) > 0) as Sfx[];
const Cap: React.FC = () => (
  <group position={[0, 0.2, 0]}>
    <mesh><sphereGeometry args={[0.3, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#c8323a" /></mesh>
    <mesh position={[0, 0.01, 0.3]} rotation={[-0.2, 0, 0]}><boxGeometry args={[0.32, 0.02, 0.22]} /><meshStandardMaterial color="#c8323a" /></mesh>
  </group>
);
const A: React.FC<Omit<FigProps, "coat"> & { gang?: boolean }> = ({ gang, ...p }) => gang ? <Fig {...p} coat={SUIT} tie={RED} hat={<Fedora band={GOLD} />} /> : <Fig {...p} coat={A_COAT} />;
const B: React.FC<Omit<FigProps, "coat"> & { cap?: boolean }> = ({ cap, ...p }) => <Fig {...p} coat={B_COAT} hat={cap ? <Cap /> : undefined} />;
const Goon: React.FC<Omit<FigProps, "coat"> & { k: number }> = ({ k, ...p }) => <Fig {...p} coat={k ? "#2e2e38" : "#3a2e2e"} tie="#111" hat={<Fedora c="#141418" />} />;
const Noir: React.FC<{ amb?: number }> = ({ amb = 0.3 }) => <><ambientLight intensity={amb + 0.2} /><hemisphereLight args={["#7a8aba", "#0a0810", 0.55]} /><directionalLight color="#9fb0e0" intensity={0.5} position={[3, 5, 6]} /></>;
const Pizzeria: React.FC<{ p: [number, number, number]; lit?: number }> = ({ p, lit = 1 }) => (
  <group position={p}>
    <Box p={[0, 1.6, 0]} s={[4.2, 3.2, 0.4]} c="#7a4a3a" />
    {Array.from({ length: 8 }, (_, i) => <Box key={i} p={[-1.85 + i * 0.53, 2.75, 0.5]} s={[0.53, 0.12, 0.7]} c={i % 2 ? "#f2efe6" : "#c8323a"} outline={false} rot={[0.35, 0, 0]} />)}
    <mesh position={[-1.0, 1.0, 0.21]}><planeGeometry args={[1.0, 1.8]} /><meshBasicMaterial color={lit > 0.5 ? "#ffd99a" : "#3a2a20"} /></mesh>
    <mesh position={[0.9, 1.3, 0.21]}><planeGeometry args={[1.6, 1.0]} /><meshBasicMaterial color={lit > 0.5 ? "#ffcf7a" : "#3a2a20"} /></mesh>
    <mesh position={[0.9, 1.3, 0.22]}><circleGeometry args={[0.3, 24]} /><meshBasicMaterial color="#e8a23a" /></mesh>
    {lit > 0 && <Glow p={[0, 1.4, 1.6]} c="#ffcf7a" i={5 * lit} d={6} />}
  </group>
);

const SHOTS: Shot3D[] = [
  // 1 · two brothers, same block, same need: side by side under one street lamp, rain, the city behind; they look at each other
  { from: 0, to: 150, bg: "#07060c", render: (f) => (
    <>
      <Cam pos={[0.3, 1.8, lerp(6.5, 5.0, eio(ramp(f, 0, 150)))]} target={[0, 1.3, 0]} fov={42} />
      <Noir /><fog attach="fog" args={["#07060c", 8, 24]} /><Street /><City z={-9} seed={3} /><StreetLamp p={[0, 0, -1.0]} />
      <A x={-0.45} yaw={f > 100 ? 0.6 : 0} blink={blinkAt(f, 1)} mood="worried" look={[f > 100 ? 10 : 0, 0]} />
      <B x={0.45} yaw={f > 100 ? -0.6 : 0} blink={blinkAt(f, 2)} mood="worried" look={[f > 100 ? -10 : 0, 0]} />
      <Rain f={f} />
    </>
  ) },
  // 2 · one joined the gang: fast money, cars, everyone respected him — suit and hat, a shiny car, cash in hand, goons nodding; low angle
  { from: 150, to: 288, bg: "#07060c", render: (f) => {
    const k = ramp(f, 150, 288);
    return (
      <>
        <Cam pos={[lerp(1.6, 0.8, k), 0.7, 4.6]} target={[0.2, 1.6, 0]} fov={46} />
        <Noir /><fog attach="fog" args={["#07060c", 9, 26]} /><Street /><City z={-9} seed={5} /><StreetLamp p={[-2.2, 0, -1.4]} />
        <Car p={[1.6, 0, -1.6]} yaw={0} c="#101016" lights={0.8} />
        <A gang blink={blinkAt(f, 1)} mood="sly" look={[0, -4]} armR={f > 201 ? 75 : 10} elbowR={-10} holdR={f > 201 ? <group position={[0, -0.05, 0.12]} scale={0.6}><MoneyStack p={[0, 0, 0]} n={3} /></group> : undefined} />
        {[[-1.0, 0.5], [1.0, -0.5]].map(([x, y], i) => <Goon key={i} k={i} x={x} z={-0.4} yaw={y} blink={blinkAt(f, 4 + i)} mood="sly" look={[0, 6]} tilt={f > 240 ? Math.sin(f * 0.3) * 6 : 0} />)}
        <Glow p={[0.3, 1.2, 0.8]} c={GOLD} i={f > 201 ? 3 : 0} d={2.5} />
      </>
    );
  } },
  // 3 · the other delivered pizzas in the rain, and they laughed at him: he walks past wet with a pizza stack; the gang laughs from the car
  { from: 288, to: 425, bg: "#07060c", render: (f) => {
    const w = ramp(f, 288, 425);
    return (
      <>
        <Cam pos={[lerp(-1.2, 1.2, w), 1.6, 5.8]} target={[lerp(-1.2, 1.2, w), 1.2, -0.8]} fov={44} />
        <Noir amb={0.2} /><fog attach="fog" args={["#07060c", 8, 22]} /><Street /><City z={-9} seed={7} /><StreetLamp p={[0.5, 0, -1.6]} />
        <Car p={[1.8, 0, -1.9]} yaw={Math.PI} c="#101016" lights={0} />
        <A gang x={1.0} z={-1.0} yaw={-0.4} blink={blinkAt(f, 1)} mood="happy" look={[-10, 0]} bob={f > 376 ? Math.abs(Math.sin(f * 0.4)) * 0.04 : 0} armR={f > 376 ? 120 : 10} />
        <Goon k={0} x={2.3} z={-1.0} yaw={-0.6} blink={blinkAt(f, 4)} mood="happy" look={[-10, 0]} bob={f > 376 ? Math.abs(Math.sin(f * 0.4 + 1)) * 0.04 : 0} />
        <B cap x={lerp(-2.6, 2.6, w)} z={-0.1} yaw={Math.PI / 2} walk={f * 0.33} blink={blinkAt(f, 2)} mood={f > 376 ? "sad" : "neutral"} look={[0, 6]} armR={70} elbowR={-20} armL={70} elbowL={-20} holdR={<PizzaBox n={3} />} />
        <Rain f={f} n={300} box={[12, 7, 6]} />
      </>
    );
  } },
  // 4 · a year later, sirens at the door; the first ended up in a cell: red-blue light washes over him, then bars close in front
  { from: 425, to: 577, bg: "#07060c", render: (f) => {
    const cell = f > 518;
    return cell ? (
      <>
        <Cam pos={[0.2, 1.5, lerp(3.4, 3.0, ramp(f, 518, 577))]} target={[0, 1.3, 0]} fov={42} />
        <ambientLight intensity={0.25} /><pointLight position={[0.6, 2.6, 1]} color="#c8d4ff" intensity={4} distance={6} castShadow />
        <mesh position={[0, 2, -1.2]}><planeGeometry args={[6, 5]} /><meshStandardMaterial color="#3a3e48" /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[8, 8]} /><meshStandardMaterial color="#2a2c34" /></mesh>
        <A x={0} z={-0.3} blink={blinkAt(f, 1)} mood="sad" look={[0, 12]} tilt={8} />
        <group position={[0, 0, lerp(0.9, 0.7, eout(ramp(f, 518, 530)))]}><Bars p={[0, 0, 0]} w={2.8} /></group>
      </>
    ) : (
      <>
        <Cam pos={[0.4, 1.6, 4.2]} target={[0, 1.3, 0]} fov={42} />
        <Noir amb={0.15} /><Street /><City z={-9} seed={2} />
        <Sirens f={f} p={[0, 1.6, 1.4]} i={3 * ramp(f, 455, 470)} />
        <A gang blink={blinkAt(f, 1)} mood={f > 470 ? "surprised" : "sly"} look={[0, 0]} armL={f > 480 ? 160 : 10} armR={f > 480 ? 160 : 10} />
      </>
    );
  } },
  // 5 · the second opened his own pizzeria. Small. But his: warm shop front, he stands proud in the doorway, customers walk in
  { from: 577, to: 733, bg: "#0d0a10", render: (f) => {
    const lit = eout(ramp(f, 600, 620));
    return (
      <>
        <Cam pos={[0.6, 1.8, lerp(6.4, 5.4, ramp(f, 577, 733))]} target={[0, 1.4, -1]} fov={44} />
        <Noir amb={0.3} /><Street /><City z={-10} seed={9} />
        <Pizzeria p={[0, 0, -2.2]} lit={lit} />
        <B cap x={-1.0} z={-1.6} blink={blinkAt(f, 2)} mood="happy" look={[0, 0]} armR={f > 690 ? 150 : 10} armL={f > 660 ? 40 : 10} />
        {[0, 1].map((i) => { const k = ramp(f, 640 + i * 25, 720 + i * 25); return k > 0 && k < 1 && <Fig key={i} x={lerp(3, -0.9, k)} z={lerp(0.8, -1.8, k)} yaw={-Math.PI / 2 - 0.4} walk={f * 0.35} coat={i ? "#6f8fb5" : "#9a6b8a"} mood="happy" blink={blinkAt(f, 5 + i)} look={[0, 0]} />; })}
      </>
    );
  } },
  // 6 · easy money comes dear. Always: back in the cell, alone, a single cold light; push in
  { from: 733, to: 830, bg: "#07060c", render: (f) => (
    <>
      <Cam pos={[0, 1.55, lerp(3.0, 2.3, ramp(f, 733, 830))]} target={[0, 1.45, 0]} fov={40} />
      <ambientLight intensity={0.2} /><spotLight position={[0, 4, 1]} target-position={[0, 0, -0.3]} color="#c8d4ff" intensity={14} distance={8} angle={0.4} penumbra={0.6} castShadow />
      <mesh position={[0, 2, -1.2]}><planeGeometry args={[6, 5]} /><meshStandardMaterial color="#30343e" /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[8, 8]} /><meshStandardMaterial color="#24262e" /></mesh>
      <A x={0} z={-0.3} blink={blinkAt(f, 1)} mood="sad" look={[0, 14]} tilt={10} />
      <Bars p={[0, 0, 0.7]} w={2.8} />
    </>
  ) },
  // 7 · which way do you choose? A fork: a dark alley with a black car on the left, a warm lit street on the right; you stand between
  { from: 830, to: 99999, bg: "#07060c", render: (f) => (
    <>
      <Cam pos={[0, 2.7, lerp(5.6, 5.0, ramp(f, 830, 970))]} target={[0, 0.9, -3]} fov={46} />
      <Noir amb={0.15} /><Street />
      <group position={[-1.9, 0, -3.6]}><Car p={[0, 0, 0]} yaw={0.4} c="#0c0c10" lights={0} /><pointLight position={[0.5, 2.2, 1.5]} color="#ff3a3a" intensity={9} distance={6} /></group>
      <group position={[2.1, 0, -4.2]} rotation={[0, -0.35, 0]}><Pizzeria p={[0, 0, 0]} lit={1} /></group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.2, 0.01, -2]}><planeGeometry args={[1.4, 4]} /><meshBasicMaterial color="#3a1a1e" transparent opacity={0.6} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.3, 0.01, -2]}><planeGeometry args={[1.4, 4]} /><meshBasicMaterial color="#ffcf7a" transparent opacity={0.35} /></mesh>
      <Fig x={0} z={0.4} yaw={Math.PI} coat="#1fae9c" blink={1} mood="neutral" look={[0, 0]} />
      <Rain f={f} n={120} />
    </>
  ) },
];

export const DineroFacilFilm: React.FC = () => <Film3D slug="dinero-facil" total={FILM_FRAMES} voiceEnd={VOICE_END} words={WORDS} chunks={CHUNKS} sfx={SFX} shots={SHOTS} oldWords={OLD_WORDS} music="music_noir" amb="amb_city_night" />;

export const DineroFacilThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#07060c" }}>
    <ThreeCanvas width={2560} height={1440} shadows camera={{ fov: 40 }}>
      <color attach="background" args={["#07060c"]} />
      <Cam pos={[0, 1.7, 6.2]} target={[0, 1.4, 0]} fov={40} />
      <Noir amb={0.25} /><Street />
      <group position={[-1.6, 0, 0]}><Sirens f={0} p={[0, 1.5, 1.5]} /><A gang mood="surprised" look={[0, 0]} armL={160} armR={160} /><Bars p={[0, 0, 0.6]} w={1.8} /></group>
      <group position={[1.8, 0, -0.6]}><Pizzeria p={[0, 0, -1.4]} lit={1} /><B cap mood="happy" look={[-6, 0]} armR={150} /></group>
    </ThreeCanvas>
    <div style={{ position: "absolute", left: 0, top: 40, width: 2560, textAlign: "center", fontFamily: CAPTION_FONT, fontWeight: 800, fontSize: 200, color: GOLD, WebkitTextStroke: `20px ${INK}`, paintOrder: "stroke fill", transform: "rotate(-2deg)" }}>DINERO FÁCIL…</div>
  </AbsoluteFill>
);
