import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CAPTION_FONT, INK, Sfx } from "../mariposas/kit";
import { blinkAt, Cam, eio, eout, Fig, FigProps, keys, lerp, ramp } from "../_3d/kit3d";
import { Box, Glow } from "../_3d/props3d";
import { Film3D, Shot3D } from "../_3d/shell";
import { Bars, Car, City, Fedora, Hall, HangLamp, MoneyStack, Rain, Street, StreetLamp, GOLD } from "../_3d/mafia";
import { CHUNKS, VOICE_END, WORDS } from "./words";
import { WORDS as OLD_WORDS } from "./words_old";

// "Capone y el contable" (9:16, 3D noir, Spanish) — a TRUE story, kept to verified facts: Al Capone ran Chicago in the 1920s and kept
// himself off paper; IRS Special Agent Frank J. Wilson spent months on financial records; in 1930 he found a ledger of a gambling
// operation; in 1931 Capone was convicted of tax evasion and sentenced to 11 years. Sources: IRS historical documents, History.com
// (Frank Wilson), The Mob Museum. Visuals are a stylised stick-figure re-telling, not likenesses. Narration: Chatterbox "voz 5".
// Key frames: "Historia real" f22–70 · "Chicago, años veinte" f109–135 · "Al Capone controlaba la ciudad" f160–193 · "Nunca firmaba nada" f215–240 ·
// "Nunca dejaba pruebas" f261–286 · "no buscaba armas" f348–373 · "Buscaba números" f399–415 · "Frank Wilson" f443–452 · "agente de Hacienda" f464–481 ·
// "Meses de papeles y recibos" f508–547 · "Nada" f575 · "en 1930" f622–660 · "encontró un viejo libro de cuentas" f677–732 · "En 1931" f759–811 ·
// "condenado a once años de cárcel" f838–882 · "No por sus crímenes" f906–930 · "Por no pagar impuestos" f960–985 · "Los más grandes también caen" f1014–1054 ·
// "por los detalles" f1079–1092.
export const FILM_FRAMES = VOICE_END + 60;
const CAPONE = "#cbbd9e", WILSON = "#5a6070";

const SFX: Sfx[] = [
  [22, "sfx_reveal_hit", 0.3], [109, "sfx_whoosh", 0.15], [240, "sfx_paper", 0.4], [286, "sfx_reveal_hit", 0.2], [399, "sfx_coin", 0.3],
  [508, "sfx_paper", 0.35], [526, "sfx_clock_fast", 0.3], [575, "sfx_breath", 0.35], [677, "sfx_unfold", 0.4], [700, "sfx_heart_chime", 0.35],
  [838, "sfx_reveal_hit", 0.4], [882, "sfx_phone_down", 0.45], [960, "sfx_page", 0.35], [985, "sfx_reveal_hit", 0.3], [1092, "sfx_heart_chime", 0.3],
];
const Glasses: React.FC = () => (
  <group position={[0, 0.03, 0.315]}>
    {[-0.1, 0.1].map((x, i) => <mesh key={i} position={[x, 0, 0]}><torusGeometry args={[0.065, 0.012, 8, 24]} /><meshStandardMaterial color="#1a1a20" /></mesh>)}
    <mesh><boxGeometry args={[0.07, 0.012, 0.012]} /><meshStandardMaterial color="#1a1a20" /></mesh>
  </group>
);
const Capone: React.FC<Omit<FigProps, "coat">> = (p) => <Fig s={1.12} {...p} coat={CAPONE} tie="#7a1f2a" hat={<Fedora c="#8a8478" band="#2a2a30" />} />;
const Wilson: React.FC<Omit<FigProps, "coat">> = (p) => <Fig {...p} coat={WILSON} tie="#2a3a5a" hat={<Glasses />} />;
const Goon: React.FC<Omit<FigProps, "coat"> & { k: number }> = ({ k, ...p }) => <Fig {...p} coat={k ? "#2e2e38" : "#3a2e2e"} tie="#111" hat={<Fedora c="#141418" />} />;
const Noir: React.FC<{ amb?: number }> = ({ amb = 0.3 }) => <><ambientLight intensity={amb + 0.2} /><hemisphereLight args={["#c8b48a", "#0a0810", 0.5]} /><directionalLight color="#e0c8a0" intensity={0.5} position={[3, 5, 6]} /></>;
const Paper: React.FC<{ p: [number, number, number]; r?: number }> = ({ p, r = 0 }) => <Box p={p} s={[0.3, 0.006, 0.4]} c="#efe6cf" outline={false} rough={0.9} rot={[0, r, 0]} />;
const Stack: React.FC<{ p: [number, number, number]; n: number }> = ({ p, n }) => <group position={p}>{Array.from({ length: n }, (_, i) => <Box key={i} p={[Math.sin(i * 1.7) * 0.02, 0.01 + i * 0.02, Math.cos(i * 1.3) * 0.02]} s={[0.3, 0.018, 0.4]} c={i % 3 ? "#efe6cf" : "#e2d6b8"} outline={i === n - 1} rough={0.9} />)}</group>;
const Ledger: React.FC<{ open?: number; glow?: number }> = ({ open = 0, glow = 0 }) => (
  <group>
    <Box p={[0, 0.03, 0]} s={[0.42, 0.06, 0.56]} c="#5a2a1a" rough={0.7} />
    {open > 0.02 && <group position={[0, 0.065, 0]}>
      <Box p={[-0.21 * open, 0, 0]} s={[0.4 * open, 0.01, 0.54]} c="#efe6cf" outline={false} />
      <Box p={[0.21 * open, 0, 0]} s={[0.4 * open, 0.01, 0.54]} c="#efe6cf" outline={false} />
      {Array.from({ length: 8 }, (_, i) => [-1, 1].map((sd) => <Box key={i + "" + sd} p={[sd * 0.2 * open, 0.008, -0.22 + i * 0.06]} s={[0.3 * open, 0.002, 0.008]} c="#5a4a3a" outline={false} />))}
    </group>}
    {glow > 0.02 && <Glow p={[0, 0.5, 0.2]} c={GOLD} i={4 * glow} d={2.5} />}
  </group>
);
const Desk: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <group position={p}><Box p={[0, 0.76, 0]} s={[1.8, 0.06, 0.9]} c="#4a2e1c" />{[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Box key={i} p={[a * 0.82, 0.37, b * 0.38]} s={[0.06, 0.74, 0.06]} c="#2e1c12" outline={false} />)}</group>
);
const Court: React.FC = () => (
  <group>
    <Hall wall="#4a3222" floor="#2a1e16" w={14} d={18} />
    <Box p={[0, 1.2, -7.2]} s={[3.6, 2.4, 1.2]} c="#5a3a22" /><Box p={[0, 2.45, -7.2]} s={[3.8, 0.1, 1.3]} c="#3e2814" />
    {Array.from({ length: 3 }, (_, r) => [-1, 1].map((sd) => <Box key={r + "" + sd} p={[sd * 1.8, 0.45, -1.5 + r * 1.6]} s={[2.2, 0.9, 0.5]} c="#4a2e1c" />))}
    <pointLight position={[0, 4.5, -5.5]} color="#ffd9a0" intensity={8} distance={10} />
  </group>
);

const SHOTS: Shot3D[] = [
  // 1 · a true story: slow push down a rainy 1920s street at night — an old car, a street lamp, the skyline
  { from: 0, to: 105, bg: "#0a0806", render: (f) => (
    <>
      <Cam pos={[lerp(1.2, 0.4, eio(ramp(f, 0, 105))), lerp(3.4, 1.8, eio(ramp(f, 0, 105))), lerp(9, 6, eio(ramp(f, 0, 105)))]} target={[0, 1.3, -1]} fov={44} />
      <Noir amb={0.15} /><fog attach="fog" args={["#0a0806", 8, 26]} /><Street /><City z={-9} seed={21} /><StreetLamp p={[-1.6, 0, -1.6]} /><StreetLamp p={[2.4, 0, -2.2]} />
      <Car p={[0.6, 0, -1.8]} yaw={0} c="#141210" lights={0.6} />
      <Rain f={f} />
    </>
  ) },
  // 2 · Chicago, the twenties. Al Capone ran the city: low angle, Capone in his cream suit by the car, his men behind, cash in hand
  { from: 105, to: 210, bg: "#0a0806", render: (f) => (
    <>
      <Cam pos={[lerp(1.2, 0.5, ramp(f, 105, 210)), 0.75, 4.6]} target={[0, 1.65, 0]} fov={46} />
      <Noir /><fog attach="fog" args={["#0a0806", 8, 24]} /><Street /><City z={-9} seed={8} /><StreetLamp p={[-1.6, 0, -1.2]} />
      <Car p={[1.6, 0, -1.6]} yaw={0} c="#141210" lights={0.6} />
      <Capone blink={blinkAt(f, 1)} mood="sly" look={[0, -4]} armR={f > 165 ? 70 : 10} elbowR={-10} holdR={f > 165 ? <group position={[0, -0.05, 0.12]} scale={0.6}><MoneyStack p={[0, 0, 0]} n={3} /></group> : undefined} />
      {[[-1.0, 0.5], [1.0, -0.5]].map(([x, y], i) => <Goon key={i} k={i} x={x} z={-0.5} yaw={y} blink={blinkAt(f, 4 + i)} mood="neutral" look={[0, 6]} />)}
    </>
  ) },
  // 3 · he never signed anything, never left proof: at a desk a paper is slid toward him; he pushes it back, shakes his head
  { from: 210, to: 305, bg: "#0a0806", render: (f) => {
    const slide = eio(ramp(f, 222, 245));
    return (
      <>
        <Cam pos={[0.9, 2.0, 2.6]} target={[0, 1.0, -0.2]} fov={42} />
        <Noir amb={0.2} /><Hall wall="#2e2418" floor="#1d1610" w={8} d={8} /><HangLamp p={[0, 2.9, 0]} />
        <Desk p={[0, 0, 0]} />
        <Paper p={[lerp(0.2, 0.05, slide) - (f > 260 ? eio(ramp(f, 262, 282)) * 0.6 : 0), 0.8, lerp(0.35, 0.05, slide) + (f > 260 ? eio(ramp(f, 262, 282)) * 0.4 : 0)]} />
        <Capone x={0} z={-0.75} y={-0.3} sit blink={blinkAt(f, 1)} mood="sly" look={[0, 10]} tilt={f > 286 ? Math.sin(f * 0.4) * 10 : 0} armR={f > 255 && f < 285 ? 75 : 20} elbowR={-20} />
      </>
    );
  } },
  // 4 · but one man wasn't after guns; he was after numbers: a lamp-lit office, an adding machine, stacks of paper
  { from: 305, to: 440, bg: "#0c0906", render: (f) => (
    <>
      <Cam pos={[lerp(2.2, 1.5, ramp(f, 305, 440)), 1.8, lerp(3.4, 2.8, ramp(f, 305, 440))]} target={[0, 1.0, 0]} fov={44} />
      <Noir amb={0.18} /><Hall wall="#3a3024" floor="#221a12" w={8} d={8} /><HangLamp p={[0.2, 2.7, 0.1]} />
      <Desk p={[0, 0, 0]} />
      <Stack p={[-0.55, 0.79, 0.05]} n={8} /><Stack p={[0.6, 0.79, -0.1]} n={5} />
      <Box p={[0.05, 0.86, 0.15]} s={[0.36, 0.14, 0.3]} c="#3a3a40" rough={0.3} />
      {Array.from({ length: 3 }, (_, i) => <Box key={i} p={[-0.06 + i * 0.08, 0.95, 0.2]} s={[0.05, 0.03, 0.05]} c={i === 1 && Math.floor(f / 6) % 2 ? GOLD : "#d9d4c8"} outline={false} />)}
      <Wilson x={0} z={-0.75} y={-0.3} sit blink={blinkAt(f, 2)} mood="neutral" look={[0, 14]} armR={70 + (f > 399 ? Math.sin(f * 0.8) * 6 : 0)} elbowR={-40} armL={60} elbowL={-40} />
    </>
  ) },
  // 5 · Frank Wilson, IRS agent. Months of papers and receipts. Nothing: stacks pile up, light cycles day→night, he rubs his head and sighs
  { from: 440, to: 600, bg: "#0c0906", render: (f) => {
    const n = Math.floor(lerp(6, 18, ramp(f, 500, 570)));
    const day = Math.abs(Math.sin(f * 0.15)) * ramp(f, 505, 570);
    return (
      <>
        <Cam pos={[0.2, 1.55, lerp(2.4, 2.0, ramp(f, 440, 600))]} target={[0, 1.25, 0]} fov={42} />
        <ambientLight intensity={0.3 + day * 0.4} /><hemisphereLight args={["#c8b48a", "#0a0810", 0.5]} />
        <Hall wall="#3a3024" floor="#221a12" w={8} d={8} /><HangLamp p={[0.2, 2.7, 0.1]} i={1 - day * 0.5} />
        <Desk p={[0, 0, 0.3]} />
        <Stack p={[-0.55, 1.09 - 0.3, 0.3]} n={n} /><Stack p={[0.55, 0.79, 0.25]} n={Math.max(4, n - 4)} />
        <Wilson x={0} z={-0.45} y={-0.3} sit blink={f > 575 ? 0.4 : blinkAt(f, 2)} mood={f > 570 ? "sad" : "worried"} look={[0, 12]} armL={f > 560 ? 165 : 60} elbowL={f > 560 ? 40 : -40} armR={60} elbowR={-40} tilt={f > 575 ? 8 : 0} />
      </>
    );
  } },
  // 6 · until, in 1930, he found an old account book: he pulls a dusty ledger from a box; it opens and glows
  { from: 600, to: 757, bg: "#0c0906", render: (f) => {
    const pull = eio(ramp(f, 670, 695));
    const open = eout(ramp(f, 700, 722));
    return (
      <>
        <Cam pos={[0.8, 2.1, lerp(2.9, 2.5, ramp(f, 600, 757))]} target={[0, 1.05, 0]} fov={42} />
        <Noir amb={0.18} /><Hall wall="#3a3024" floor="#221a12" w={8} d={8} /><HangLamp p={[0, 2.7, 0.3]} />
        <Desk p={[0, 0, 0.1]} />
        <Box p={[-0.45, 0.92, 0.0]} s={[0.6, 0.26, 0.5]} c="#7a5a3a" />
        <group position={[lerp(-0.45, 0.1, pull), lerp(0.98, 0.79, pull), lerp(0.0, 0.25, pull)]}><Ledger open={open} glow={open} /></group>
        <Wilson x={0.05} z={-0.55} y={-0.3} sit blink={blinkAt(f, 2)} mood={open > 0.5 ? "surprised" : "neutral"} look={[open > 0.5 ? 0 : -10, 14]} armL={pull < 1 ? 70 : 50} elbowL={-20} armR={60} elbowR={-30} />
      </>
    );
  } },
  // 7 · in 1931 Capone was sentenced to eleven years in prison: courtroom, he stands before the bench; the gavel falls; bars close
  { from: 757, to: 905, bg: "#120c08", render: (f) => {
    const bars = f > 882;
    return bars ? (
      <>
        <Cam pos={[0.2, 1.6, 3.2]} target={[0, 1.4, 0]} fov={42} />
        <ambientLight intensity={0.3} /><spotLight position={[0, 4, 1]} target-position={[0, 0, -0.3]} color="#e0d4b8" intensity={14} distance={8} angle={0.45} penumbra={0.6} castShadow />
        <mesh position={[0, 2, -1.2]}><planeGeometry args={[6, 5]} /><meshStandardMaterial color="#3a3830" /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[8, 8]} /><meshStandardMaterial color="#2a2820" /></mesh>
        <Capone x={0} z={-0.3} blink={blinkAt(f, 1)} mood="surprised" look={[0, 0]} />
        <group position={[0, 0, lerp(1.2, 0.8, eout(ramp(f, 882, 892)))]}><Bars p={[0, 0, 0]} w={2.8} /></group>
      </>
    ) : (
      <>
        <Cam pos={[1.2, 1.7, 1.6]} target={[0, 1.8, -5]} fov={46} />
        <Noir amb={0.25} /><Court />
        <Fig x={0} y={1.4} z={-7.6} coat="#15151c" tie="#ffffff" mood="neutral" blink={blinkAt(f, 3)} look={[0, 10]} armR={keys(f, [[820, 20], [835, 150], [840, 60]])} elbowR={10} holdR={<Box p={[0, 0.05, 0.1]} s={[0.08, 0.08, 0.28]} c="#5a3a22" />} />
        <Capone x={0.2} z={-2.2} yaw={Math.PI} blink={1} mood="sly" look={[0, -8]} />
      </>
    );
  } },
  // 8 · not for his crimes — for not paying his taxes: the open ledger on the bench in a pool of light; Capone behind bars, stunned
  { from: 905, to: 1010, bg: "#120c08", render: (f) => (
    <>
      <Cam pos={[0.15, 1.5, lerp(2.6, 2.2, ramp(f, 905, 1010))]} target={[0, 1.2, 0]} fov={42} />
      <ambientLight intensity={0.3} /><spotLight position={[0, 4, 1.2]} target-position={[0, 0.8, 0.6]} color="#e0d4b8" intensity={16} distance={8} angle={0.5} penumbra={0.6} castShadow />
      <mesh position={[0, 2, -1.2]}><planeGeometry args={[6, 5]} /><meshStandardMaterial color="#3a3830" /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[8, 8]} /><meshStandardMaterial color="#2a2820" /></mesh>
      <Capone x={0} z={-0.4} blink={blinkAt(f, 1)} mood={f > 960 ? "sad" : "surprised"} look={[0, f > 960 ? 14 : 0]} />
      <Bars p={[0, 0, 0.3]} w={2.8} />
      <Box p={[0, 0.45, 1.0]} s={[1.0, 0.9, 0.5]} c="#4a2e1c" />
      <group position={[0, 0.91, 1.0]}><Ledger open={1} glow={ramp(f, 955, 975)} /></group>
    </>
  ) },
  // 9 · even the biggest fall — over the details: Wilson's desk, the closed ledger under the lamp; slow push in
  { from: 1010, to: 99999, bg: "#0c0906", render: (f) => (
    <>
      <Cam pos={[0, lerp(1.6, 1.3, ramp(f, 1010, 1164)), lerp(1.6, 1.15, ramp(f, 1010, 1164))]} target={[0, 0.82, 0.1]} fov={40} />
      <Noir amb={0.12} /><Hall wall="#3a3024" floor="#221a12" w={8} d={8} /><HangLamp p={[0, 2.2, 0.1]} />
      <Desk p={[0, 0, 0]} />
      <group position={[0, 0.79, 0.1]} rotation={[0, 0.3, 0]}><Ledger glow={0.5} /></group>
      <Stack p={[-0.6, 0.79, -0.1]} n={10} />
    </>
  ) },
];

// vintage grade: warm sepia wash + faint film lines
const Vintage: React.FC<{ f: number }> = ({ f }) => (
  <>
    <AbsoluteFill style={{ backgroundColor: "rgba(140,100,50,0.16)", mixBlendMode: "multiply" }} />
    {Array.from({ length: 3 }, (_, i) => <div key={i} style={{ position: "absolute", top: 0, bottom: 0, left: `${(Math.sin(f * 0.7 + i * 2.3) * 0.5 + 0.5) * 100}%`, width: 2, backgroundColor: "rgba(255,240,210,0.08)" }} />)}
  </>
);

export const CaponeYElContableFilm: React.FC = () => <Film3D slug="capone-y-el-contable" total={FILM_FRAMES} voiceEnd={VOICE_END} words={WORDS} chunks={CHUNKS} sfx={SFX} shots={SHOTS} oldWords={OLD_WORDS} music="music_noir" amb="amb_city_night" overlay={(f) => <Vintage f={f} />} />;

export const CaponeYElContableThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#120c08" }}>
    <ThreeCanvas width={2560} height={1440} shadows camera={{ fov: 40 }}>
      <color attach="background" args={["#120c08"]} />
      <Cam pos={[0, 1.6, 5.2]} target={[0, 1.3, 0]} fov={40} />
      <ambientLight intensity={0.35} /><spotLight position={[-1.4, 4, 1.5]} target-position={[-1.4, 1, 0]} color="#e0d4b8" intensity={16} distance={8} angle={0.5} penumbra={0.5} />
      <mesh position={[0, 2, -1.5]}><planeGeometry args={[12, 6]} /><meshStandardMaterial color="#3a3024" /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[12, 12]} /><meshStandardMaterial color="#221a12" /></mesh>
      <group position={[-1.4, 0, 0]}><Capone mood="surprised" look={[0, 0]} /><Bars p={[0, 0, 0.6]} w={1.8} /></group>
      <group position={[1.6, 0, 0]}><Wilson mood="sly" look={[-8, 0]} armR={70} elbowR={-20} holdR={<group position={[0, -0.05, 0.12]} rotation={[0.3, 0, 0]}><Ledger open={1} glow={1} /></group>} /></group>
    </ThreeCanvas>
    <AbsoluteFill style={{ backgroundColor: "rgba(140,100,50,0.16)", mixBlendMode: "multiply" }} />
    <div style={{ position: "absolute", left: 0, top: 40, width: 2560, textAlign: "center", fontFamily: CAPTION_FONT, fontWeight: 800, fontSize: 170, color: GOLD, WebkitTextStroke: `18px ${INK}`, paintOrder: "stroke fill", transform: "rotate(-2deg)" }}>CAYÓ POR UN CONTABLE</div>
    <div style={{ position: "absolute", left: 0, bottom: 60, width: 2560, textAlign: "center", fontFamily: CAPTION_FONT, fontWeight: 800, fontSize: 110, color: "#ffffff", WebkitTextStroke: `12px ${INK}`, paintOrder: "stroke fill" }}>HISTORIA REAL</div>
  </AbsoluteFill>
);
