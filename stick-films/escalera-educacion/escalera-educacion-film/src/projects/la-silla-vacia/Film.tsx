import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CAPTION_FONT, INK, Sfx } from "../mariposas/kit";
import { blinkAt, Cam, eio, eout, Fig, FigProps, lerp, pop, ramp } from "../_3d/kit3d";
import { Box, Glow } from "../_3d/props3d";
import { Cake, Car, Chair, City, Fedora, Hall, Rain, Street, Table, GOLD } from "../_3d/mafia";
import { Film3D, Shot3D } from "../_3d/shell";
import { CHUNKS, VOICE_END, WORDS } from "./words";
import { WORDS as OLD_WORDS } from "./words_old";

// "La silla vacía" (9:16, 3D noir, Spanish): an original parable about fear vs respect. The most powerful man in the city (white suit,
// gold hatband) looks over the skyline from his rooftop. Cars, suits, a mansion with a hundred lit windows. Everyone fears him; his men
// bow their heads as he passes. For his birthday he lays a huge table, a cake, candles — and waits: the clock turns one hour, two. The
// chairs stay empty. He had everything money could buy, except someone who'd stay; the candles go out. Fear gives you power; only
// respect gives you people: through a rainy window he watches a small family table full of laughter. You end on one empty chair.
// Narration: Kokoro em_alex (local, 0.92x), +15 frames. Key frames: "poderoso" f54 · "ciudad" f80 · "Coches" f103 · "trajes" f117 ·
// "mansión" f138 · "cien habitaciones" f162–172 · "Todos le temían" f207–227 · "Nadie le llevaba la contraria" f253–291 ·
// "cumpleaños" f346 · "mesa enorme" f389–398 · "Esperó" f422 · "Una hora" f454–465 · "Dos" f489 · "sillas seguían vacías" f523–553 ·
// "dinero podía comprar" f618–642 · "alguien que se quedara" f687–714 · "El miedo te da poder" f739–771 · "respeto te da gente" f820–847 ·
// "A quién tienes tú en tu mesa" f870–917.
export const FILM_FRAMES = VOICE_END + 90;
const WHITE_SUIT = "#e8e4da";

const SFX: Sfx[] = [
  [23, "sfx_whoosh", 0.15], [103, "sfx_reveal_hit", 0.2], [117, "sfx_unfold", 0.3], [138, "sfx_reveal_hit", 0.25], [207, "sfx_breath", 0.3],
  [346, "sfx_heart_chime", 0.25], [389, "sfx_reveal_hit", 0.2], [422, "sfx_clock_tick", 0.45], [454, "sfx_clock_fast", 0.35], [489, "sfx_clock_fast", 0.35],
  [523, "sfx_whoosh", 0.12], [700, "sfx_breath", 0.35], [820, "sfx_giggle", 0.35], [917, "sfx_reveal_hit", 0.25],
];
const Don: React.FC<Omit<FigProps, "coat">> = (p) => <Fig s={1.1} {...p} coat={WHITE_SUIT} tie="#111" hat={<Fedora c="#f2efe6" band={GOLD} />} />;
const Goon: React.FC<Omit<FigProps, "coat"> & { k: number }> = ({ k, ...p }) => <Fig {...p} coat={k ? "#2e2e38" : "#3a2e2e"} tie="#111" hat={<Fedora c="#141418" />} />;
const Noir: React.FC<{ amb?: number }> = ({ amb = 0.3 }) => <><ambientLight intensity={amb + 0.2} /><hemisphereLight args={["#7a8aba", "#0a0810", 0.55]} /><directionalLight color="#9fb0e0" intensity={0.5} position={[3, 5, 6]} /></>;
const Clock3: React.FC<{ p: [number, number, number]; t: number; s?: number }> = ({ p, t, s = 1 }) => (
  <group position={p} scale={s}>
    <mesh><circleGeometry args={[0.6, 48]} /><meshStandardMaterial color="#f2efe6" /></mesh>
    <mesh position={[0, 0, -0.01]}><circleGeometry args={[0.66, 48]} /><meshStandardMaterial color="#3a2a1a" /></mesh>
    {Array.from({ length: 12 }, (_, k) => <mesh key={k} position={[Math.sin(k * Math.PI / 6) * 0.5, Math.cos(k * Math.PI / 6) * 0.5, 0.01]}><boxGeometry args={[0.03, 0.08, 0.01]} /><meshBasicMaterial color={INK} /></mesh>)}
    <group rotation={[0, 0, -t * Math.PI / 6]}><mesh position={[0, 0.15, 0.02]}><boxGeometry args={[0.05, 0.3, 0.01]} /><meshBasicMaterial color={INK} /></mesh></group>
    <group rotation={[0, 0, -t * Math.PI * 2]}><mesh position={[0, 0.22, 0.03]}><boxGeometry args={[0.03, 0.44, 0.01]} /><meshBasicMaterial color={INK} /></mesh></group>
  </group>
);
const Mansion: React.FC<{ p: [number, number, number]; lit?: number }> = ({ p, lit = 1 }) => (
  <group position={p}>
    <Box p={[0, 3, 0]} s={[9, 6, 1.2]} c="#d9d2c2" />
    <Box p={[0, 6.4, 0]} s={[9.6, 0.5, 1.6]} c="#3a3440" />
    {Array.from({ length: 30 }, (_, i) => <mesh key={i} position={[-3.8 + (i % 10) * 0.85, 1.4 + Math.floor(i / 10) * 1.6, 0.61]}><planeGeometry args={[0.45, 0.9]} /><meshBasicMaterial color={(i * 7) % 3 === 0 || lit > 0.5 ? "#ffcf7a" : "#2a2a36"} /></mesh>)}
    <Box p={[0, 1.1, 0.7]} s={[1.4, 2.2, 0.2]} c="#5a3a22" />
  </group>
);
// the long banquet table with chairs on both sides; cake + candelabras; candles = 0..1 lit
const Banquet: React.FC<{ f: number; candles?: number; n?: number }> = ({ f, candles = 1, n = 6 }) => (
  <group>
    <Hall wall="#3a2430" floor="#1d1418" w={20} d={16} />
    <Table p={[0, 0, -2.5]} w={1.6} d={7} cloth="#efe8dc" />
    {Array.from({ length: n }, (_, i) => [-1, 1].map((sd) => <Chair key={i + "" + sd} p={[sd * 1.05, 0, 0.3 - i * 1.15]} yaw={sd * -Math.PI / 2} c="#7a2a2a" />))}
    <Cake p={[0, 0.81, 0.0]} f={f} lit={candles} />
    {[-1.5, -4.0].map((z, i) => <group key={i} position={[0, 0.81, z]}>
      <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.02, 0.06, 0.5, 8]} /><meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.3} /></mesh>
      {[-0.15, 0, 0.15].map((x, k) => <mesh key={k} position={[x, 0.55, 0]} scale={[1, candles, 1]}><sphereGeometry args={[0.03, 8, 8]} /><meshBasicMaterial color="#ffcf5a" /></mesh>)}
      {candles > 0.05 && <Glow p={[0, 0.8, 0]} c="#ffcf7a" i={3 * candles} d={4} />}
    </group>)}
  </group>
);

const SHOTS: Shot3D[] = [
  // 1 · the most powerful man in the city: on a rooftop edge in a white suit, the skyline below; slow orbit
  { from: 0, to: 100, bg: "#07060c", render: (f) => {
    const a = lerp(-0.5, 0.4, eio(ramp(f, 0, 100)));
    return (
      <>
        <Cam pos={[Math.sin(a) * 4, 2.2, Math.cos(a) * 4]} target={[0, 1.6, 0]} fov={44} />
        <Noir /><fog attach="fog" args={["#07060c", 10, 40]} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[6, 6]} /><meshStandardMaterial color="#2a2833" /></mesh>
        <group position={[0, -14, -6]}><City z={-4} seed={11} /><City z={-12} seed={4} /></group>
        <pointLight position={[1, 3, 2]} color="#ffd9a0" intensity={6} distance={8} />
        <Don blink={blinkAt(f, 1)} mood="sly" look={[0, 4]} />
      </>
    );
  } },
  // 2 · cars, suits, a mansion with a hundred rooms: three quick reveals (a row of black cars, a rack of suits, the lit mansion)
  { from: 100, to: 205, bg: "#07060c", render: (f) => {
    const part = f < 115 ? 0 : f < 130 ? 1 : 2;
    return part === 0 ? (
      <><Cam pos={[3.5, 1.6, 6]} target={[0, 0.7, 0]} fov={44} /><Noir amb={0.4} /><Street /><pointLight position={[0, 4, 3]} color="#ffd9a0" intensity={10} distance={12} />{[-4, 0, 4].map((x, i) => <Car key={i} p={[x, 0, -i * 0.3]} yaw={0.1} c="#3a3a4a" lights={1} />)}</>
    ) : part === 1 ? (
      <><Cam pos={[0, 1.4, 4]} target={[0, 1.2, 0]} fov={44} /><Noir /><Hall wall="#2a2230" />
        <Box p={[0, 2.1, -0.4]} s={[4, 0.05, 0.05]} c={GOLD} outline={false} />
        {Array.from({ length: 7 }, (_, i) => <group key={i} position={[-1.8 + i * 0.6, 1.25, -0.4]}><Box p={[0, 0, 0]} s={[0.42, 1.4, 0.3]} c={["#e8e4da", "#23232b", "#5a2a2a", "#2a3a5a", "#e8e4da", "#3a3a3a", "#5a4a2a"][i]} /></group>)}
      </>
    ) : (
      <><Cam pos={[lerp(2, -1, ramp(f, 130, 205)), 2.5, 11]} target={[0, 3, 0]} fov={46} /><Noir /><Street /><Mansion p={[0, 0, -2]} /><Rain f={f} n={150} box={[14, 8, 6]} center={[0, 4, 3]} /></>
    );
  } },
  // 3 · everyone feared him; no one contradicted him: he walks down a line of his men, who lower their heads as he passes
  { from: 205, to: 318, bg: "#0b090f", render: (f) => {
    const w = eio(ramp(f, 210, 310));
    const z = lerp(1.5, -3.5, w);
    return (
      <>
        <Cam pos={[2.4, 1.8, z + 3.8]} target={[0, 1.4, z - 0.5]} fov={44} />
        <Noir amb={0.2} /><Hall w={10} d={16} />
        {Array.from({ length: 4 }, (_, i) => [-1, 1].map((sd) => {
          const gz = 0.5 - i * 1.5, passed = z < gz + 0.8;
          return <Goon key={i + "" + sd} k={i % 2} x={sd * 1.1} z={gz} yaw={sd * -Math.PI / 2} blink={blinkAt(f, i * 2 + (sd > 0 ? 1 : 0))} mood={passed ? "worried" : "neutral"} look={[0, passed ? 14 : 0]} tilt={passed ? sd * 4 : 0} lean={passed ? 14 : 0} />;
        }))}
        <Don z={z} yaw={Math.PI} walk={f * 0.3} blink={blinkAt(f, 1)} mood="sly" look={[0, 0]} />
      </>
    );
  } },
  // 4 · on his birthday he laid a huge table: the long banquet, candelabras, the cake; he takes the head seat
  { from: 318, to: 420, bg: "#0e0a0c", render: (f) => {
    const k = eio(ramp(f, 318, 420));
    return (
      <>
        <Cam pos={[lerp(2.6, 1.6, k), lerp(3.6, 2.6, k), lerp(-8.5, -7.5, k)]} target={[0, 0.9, -1.5]} fov={46} />
        <Noir amb={0.25} /><Banquet f={f} />
        <Don x={0} z={1.0} yaw={Math.PI} blink={blinkAt(f, 1)} mood="happy" look={[0, 0]} armL={40} armR={40} spreadL={30} spreadR={30} />
      </>
    );
  } },
  // 5 · he waited. An hour. Two: a big wall clock spins; candles burn lower; he sits drumming at the head of the table
  { from: 420, to: 512, bg: "#0e0a0c", render: (f) => {
    const t = lerp(9, 11, eio(ramp(f, 450, 500)));
    return (
      <>
        <Cam pos={[2.2, 2.0, 4.2]} target={[0, 1.6, -2]} fov={46} />
        <Noir amb={0.22} /><Banquet f={f} candles={lerp(1, 0.7, ramp(f, 420, 512))} />
        <Clock3 p={[0, 3.3, -7.9]} t={t} s={1.6} />
        <Chair p={[0, 0, 1.15]} yaw={Math.PI} c="#a07a2a" />
        <Don x={0} y={-0.25} z={1.05} yaw={Math.PI} sit blink={blinkAt(f, 1)} mood="neutral" look={[0, -4]} armL={60} armR={60} elbowL={-30} elbowR={-30} />
      </>
    );
  } },
  // 6 · the chairs stayed empty: high dolly shot gliding along the empty chairs
  { from: 512, to: 578, bg: "#0e0a0c", render: (f) => {
    const k = eio(ramp(f, 512, 578));
    return (
      <>
        <Cam pos={[lerp(1.5, 0.6, k), lerp(5.5, 4.8, k), -10.5]} target={[0, 0.4, -1.5]} fov={46} />
        <Noir amb={0.2} /><Banquet f={f} candles={0.6} />
        <Don x={0} y={-0.25} z={1.05} yaw={Math.PI} sit blink={1} mood="sad" look={[0, 6]} />
        <Chair p={[0, 0, 1.15]} yaw={Math.PI} c="#a07a2a" />
      </>
    );
  } },
  // 7 · he had all money could buy… except someone who'd stay: close on him; the candles go out one by one
  { from: 578, to: 735, bg: "#080608", render: (f) => {
    const c = 1 - ramp(f, 690, 720);
    return (
      <>
        <Cam pos={[0.4, 1.7, lerp(3.4, 2.9, ramp(f, 578, 735))]} target={[0, 1.35, 0]} fov={40} />
        <ambientLight intensity={0.25 + 0.15 * c} /><pointLight position={[0, 1.2, 1]} color="#ffcf7a" intensity={4 * c + 0.5} distance={4} />
        <Hall wall="#3a2430" floor="#1d1418" w={10} d={8} />
        <Don y={-0.25} sit blink={blinkAt(f, 1)} mood="sad" look={[0, 12]} tilt={6} />
        <Cake p={[0.75, 0.81, 0.55]} f={f} lit={c} />
        <Table p={[0.8, 0, 0.6]} w={0.9} d={0.8} cloth="#efe8dc" />
      </>
    );
  } },
  // 8 · fear gives you power; only respect gives you people: from the rainy street he watches a small family table full of laughter
  { from: 735, to: 868, bg: "#07060c", render: (f) => {
    const k = eio(ramp(f, 735, 860));
    return (
      <>
        <Cam pos={[lerp(-1.4, -1.0, k), 1.55, lerp(2.8, 2.2, k)]} target={[1.0, 1.25, -3.2]} fov={42} />
        <Noir amb={0.15} /><Street />
        <Box p={[-0.6, 1.6, -2.4]} s={[1.2, 3.2, 0.1]} c="#2a2230" /><Box p={[2.6, 1.6, -2.4]} s={[1.2, 3.2, 0.1]} c="#2a2230" /><Box p={[1, 0.4, -2.4]} s={[2.0, 0.8, 0.1]} c="#2a2230" /><Box p={[1, 2.85, -2.4]} s={[2.0, 0.7, 0.1]} c="#2a2230" /><mesh position={[1, 1.6, -4.4]}><planeGeometry args={[4, 3.2]} /><meshStandardMaterial color="#5a3a2a" /></mesh>
        <group position={[1, 0, -3.4]}>
          <pointLight position={[0, 2.2, 0.5]} color="#ffcf7a" intensity={8} distance={5} />
          <Table p={[0, 0, 0]} w={1.6} d={0.7} />
          {[[-0.55, 0], [0.55, 0], [0, -0.5]].map(([x, z], i) => <Fig key={i} x={x} z={z - 0.1} s={0.85} coat={["#6f8fb5", "#9a6b8a", "#5d8c74"][i]} mood="happy" blink={blinkAt(f, i + 3)} look={[0, 0]} bob={Math.abs(Math.sin(f * 0.3 + i)) * 0.04} armR={20 + Math.sin(f * 0.25 + i) * 20} />)}
        </group>
        <Don x={-1.25} z={-0.9} yaw={Math.PI - 0.5} blink={blinkAt(f, 1)} mood="sad" look={[0, 0]} />
        <Rain f={f} n={180} box={[6, 5, 4]} center={[0, 2.5, 1]} />
      </>
    );
  } },
  // 9 · who do you have at your table? One empty chair under a single light; slow push in
  { from: 868, to: 99999, bg: "#080608", render: (f) => (
    <>
      <Cam pos={[0.0, 1.5, lerp(3.4, 2.6, ramp(f, 868, 1015))]} target={[0, 0.75, 0]} fov={40} />
      <ambientLight intensity={0.15} /><spotLight position={[0, 4, 0.5]} target-position={[0, 0, 0]} color="#ffd9a0" intensity={18} distance={8} angle={0.35} penumbra={0.5} castShadow />
      <Hall wall="#3a2430" floor="#1d1418" w={10} d={8} />
      <Chair p={[0, 0, 0]} yaw={0.4} c="#7a2a2a" />
    </>
  ) },
];

export const LaSillaVaciaFilm: React.FC = () => <Film3D slug="la-silla-vacia" total={FILM_FRAMES} voiceEnd={VOICE_END} words={WORDS} chunks={CHUNKS} sfx={SFX} shots={SHOTS} oldWords={OLD_WORDS} music="music_noir" amb="amb_room_tone" />;

export const LaSillaVaciaThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0e0a0c" }}>
    <ThreeCanvas width={2560} height={1440} shadows camera={{ fov: 40 }}>
      <color attach="background" args={["#0e0a0c"]} />
      <Cam pos={[2.2, 2.6, 4.2]} target={[0, 0.9, -1.8]} fov={46} />
      <Noir amb={0.25} /><Banquet f={10} candles={0.8} />
      <Chair p={[0, 0, 1.15]} yaw={Math.PI} c="#a07a2a" />
      <Don x={0} y={-0.25} z={1.05} yaw={Math.PI} sit mood="sad" look={[0, 0]} />
    </ThreeCanvas>
    <div style={{ position: "absolute", left: 0, top: 50, width: 2560, textAlign: "center", fontFamily: CAPTION_FONT, fontWeight: 800, fontSize: 190, color: GOLD, WebkitTextStroke: `20px ${INK}`, paintOrder: "stroke fill", transform: "rotate(-2deg)" }}>NADIE VINO…</div>
  </AbsoluteFill>
);
