import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CAPTION_FONT, INK, Sfx } from "../mariposas/kit";
import { blinkAt, Cam, eio, eout, Fig, FigProps, keys, lerp, pop, ramp } from "../_3d/kit3d";
import { Box, Glow } from "../_3d/props3d";
import { Film3D, Shot3D } from "../_3d/shell";
import { Car, Chair, City, Fedora, Hall, HangLamp, MoneyStack, Rain, Street, StreetLamp, Suitcase, SUIT, SUIT2, RED, GOLD, Table } from "../_3d/mafia";
import { CHUNKS, VOICE_END, WORDS } from "./words";
import { WORDS as OLD_WORDS } from "./words_old";

// "La maleta" (9:16, 3D noir, Spanish): an original mafia-style parable about loyalty. Rainy city at night; the boss, who trusts no
// one, hands the new guy a suitcase: "keep it till tomorrow". The kid imagines it full of money (gold glow, bills floating). That
// night the gang bets he'll vanish; he sits alone staring at it. Morning: the warehouse door opens in a blade of light — he's back,
// sets it on the table untouched. The boss opens it: paper. The real money was for whoever came back; he slides a second, glowing
// case across. Loyalty isn't bought; it's proven. Narration: Kokoro em_alex (local, 0.92x), +15 frames.
// Key frames: "ciudad" f38 · "jefe nunca confiaba" f56–77 · "le dio al nuevo una maleta" f142–175 · "Guárdala hasta mañana" f199–230 ·
// "pensó que dentro" f290–319 · "dinero" f348 · "Esa noche" f412–421 · "nadie durmió" f435–449 · "apostaban" f488 · "desaparecería" f521 ·
// "mañana siguiente" f578–590 · "la puerta se abrió" f631–652 · "dejó la maleta sobre la mesa" f694–743 · "Sin tocar" f764–775 ·
// "la abrió" f823 · "llena de papel" f877–894 · "El dinero de verdad" f917–941 · "el que volviera" f979–993 · "lealtad" f1039 ·
// "Se demuestra" f1091–1099.
export const FILM_FRAMES = VOICE_END + 90;

const SFX: Sfx[] = [
  [0, "sfx_whoosh", 0.15], [142, "sfx_hand", 0.4], [175, "sfx_zip", 0.3], [348, "sfx_cash", 0.35], [412, "sfx_clock_tick", 0.4],
  [488, "sfx_coin", 0.35], [521, "sfx_reveal_hit", 0.2], [631, "sfx_unfold", 0.4], [652, "sfx_reveal_hit", 0.35], [743, "sfx_hand", 0.45],
  [823, "sfx_zip", 0.4], [877, "sfx_paper", 0.45], [894, "sfx_reveal_hit", 0.3], [960, "sfx_cash", 0.4], [1039, "sfx_heart_chime", 0.3], [1099, "sfx_reveal_hit", 0.3],
];
const Boss: React.FC<Omit<FigProps, "coat">> = (p) => <Fig s={1.1} {...p} coat={SUIT} tie={RED} hat={<Fedora band={RED} />} />;
const Kid: React.FC<Omit<FigProps, "coat">> = (p) => <Fig {...p} coat={SUIT2} tie="#2a5a8a" hat={<Fedora c="#5a5a66" band="#2a2a30" />} />;
const Goon: React.FC<Omit<FigProps, "coat"> & { k: number }> = ({ k, ...p }) => <Fig {...p} coat={k ? "#2e2e38" : "#3a2e2e"} tie="#111" hat={<Fedora c="#141418" />} />;
const CASE = (s = 0.55, open = 0, fill: "money" | "paper" | "none" = "none") => <group position={[0, -0.1, 0.12]} rotation={[0, Math.PI / 2, 0]}><Suitcase s={s} open={open} fill={fill} /></group>;
const Noir: React.FC<{ amb?: number }> = ({ amb = 0.25 }) => <><ambientLight intensity={amb + 0.22} /><hemisphereLight args={["#7a8aba", "#0a0810", 0.6]} /><directionalLight color="#9fb0e0" intensity={0.5} position={[3, 5, 6]} /></>;

const SHOTS: Shot3D[] = [
  // 1 · in this city, the boss trusted no one: crane down through the rain from the skyline to the boss under a street lamp by his car
  { from: 0, to: 118, bg: "#07060c", render: (f) => {
    const k = eio(ramp(f, 0, 110));
    return (
      <>
        <Cam pos={[lerp(1.5, 2.2, k), lerp(9, 1.9, k), lerp(9, 4.6, k)]} target={[0, lerp(5, 1.5, k), lerp(-4, 0, k)]} fov={44} />
        <Noir /><fog attach="fog" args={["#07060c", 8, 26]} />
        <Street /><City z={-9} /><StreetLamp p={[-1.2, 0, -1.4]} /><Car p={[2.4, 0, -1.2]} yaw={-0.15} lights={0.6} />
        <Boss x={0} z={0} blink={blinkAt(f, 1)} mood="sly" look={[0, 0]} armL={10} armR={10} />
        <Rain f={f} />
      </>
    );
  } },
  // 2 · one day he gave the new guy a suitcase — "keep it till tomorrow": warehouse under a hanging lamp; the case passes hands
  { from: 118, to: 270, bg: "#0b090f", render: (f) => {
    const give = eio(ramp(f, 150, 185));
    return (
      <>
        <Cam pos={[lerp(0.6, 0.2, ramp(f, 118, 270)), 1.7, 5.2]} target={[0, 1.3, -0.4]} fov={42} />
        <Noir amb={0.18} /><Hall /><HangLamp p={[0, 3.2, 0]} swing={Math.sin(f * 0.03) * 0.06} />
        <Goon k={0} x={-1.8} z={-2} yaw={0.4} blink={blinkAt(f, 4)} mood="sly" look={[8, 0]} />
        <Goon k={1} x={1.9} z={-2.2} yaw={-0.4} blink={blinkAt(f, 5)} mood="neutral" look={[-8, 0]} />
        <Boss x={-0.7} yaw={0.9} blink={blinkAt(f, 1)} mood={f > 199 ? "sly" : "neutral"} look={[10, 0]} armR={lerp(70, 10, give)} elbowR={lerp(-10, 0, give)} holdR={give < 0.5 ? CASE() : undefined} />
        <Kid x={0.75} yaw={-0.9} blink={blinkAt(f, 2)} mood={f > 230 ? "worried" : "surprised"} look={[-10, 0]} armR={lerp(10, 70, give)} elbowR={lerp(0, -10, give)} holdR={give >= 0.5 ? CASE() : undefined} />
      </>
    );
  } },
  // 3 · the kid thought it held more money than he'd see in his life: close-up, gold glow leaks from the case, bills float up (imagined)
  { from: 270, to: 405, bg: "#120c08", render: (f) => {
    const dream = ramp(f, 320, 350);
    return (
      <>
        <Cam pos={[0.3, 1.45, lerp(3.4, 2.9, ramp(f, 270, 405))]} target={[0, 1.2, 0]} fov={40} />
        <Noir amb={0.2} /><Hall wall="#2a1e18" /><HangLamp p={[0, 3.0, 0.3]} />
        <Kid blink={blinkAt(f, 2)} mood={dream > 0.5 ? "surprised" : "neutral"} look={[0, 14]} armR={35} elbowR={50} spreadR={-6} holdR={<group position={[0, 0, 0.1]}>{CASE(0.55, 0.25 * dream, "money")}</group>} />
        <Glow p={[0.1, 1.0, 0.8]} c={GOLD} i={6 * dream} d={3} />
        {dream > 0 && Array.from({ length: 10 }, (_, i) => { const t = ((f - 320) * 0.012 + i / 10) % 1; return <Box key={i} p={[-0.6 + (i % 5) * 0.3 + Math.sin(f * 0.05 + i) * 0.1, 1.0 + t * 1.6, 0.5 + (i % 2) * 0.2]} s={[0.16, 0.01, 0.08]} c="#7fbf6a" glow={0.4} outline={false} rot={[Math.sin(f * 0.1 + i), Math.cos(f * 0.07 + i), 0]} />; })}
      </>
    );
  } },
  // 4 · that night nobody slept; they all bet he'd vanish: the gang at a card table pushes money stacks in; then the kid alone with the case
  { from: 405, to: 556, bg: "#07060c", render: (f) => {
    const alone = f > 485;
    return alone ? (
      <>
        <Cam pos={[1.6, 1.5, 3.6]} target={[0, 0.9, 0]} fov={42} />
        <Noir amb={0.12} /><Hall wall="#1e1a26" w={10} d={8} />
        <mesh position={[-1.6, 2.4, -3.95]}><planeGeometry args={[1.2, 1.2]} /><meshBasicMaterial color="#1a2a4a" /></mesh>
        <Rain f={f} n={60} box={[1.2, 1.2, 0.2]} center={[-1.6, 2.4, -3.9]} />
        <pointLight position={[-1.2, 2.2, -2.5]} color="#6a8aff" intensity={2.5} distance={6} />
        <Box p={[0, 0.25, -0.6]} s={[1.8, 0.5, 0.9]} c="#3a2e3e" />
        <Kid x={-0.4} y={-0.25} z={-0.3} sit blink={blinkAt(f, 2)} mood="worried" look={[12, 10]} armL={20} armR={20} />
        <Suitcase p={[0.55, 0.5, -0.5]} s={0.55} rot={[0, -0.3, 0]} />
      </>
    ) : (
      <>
        <Cam pos={[0.3, 1.7, 5.4]} target={[0, 1.15, -0.3]} fov={46} /><pointLight position={[0, 2.2, 0.6]} color="#ffd9a0" intensity={6} distance={5} />
        <Noir amb={0.18} /><Hall /><HangLamp p={[0, 2.9, 0]} />
        <Table p={[0, 0, 0]} w={2.0} d={1.0} cloth="#2e6a4a" />
        {[[-1.3, 0.6], [1.3, -0.6], [0, -Math.PI]].map(([x, y], i) => <Goon key={i} k={i % 2} x={x} z={i === 2 ? -0.95 : 0} yaw={y} blink={blinkAt(f, 4 + i)} mood="sly" look={[0, 6]} armR={60} elbowR={-20} />)}
        {[0, 1, 2].map((i) => <MoneyStack key={i} p={[lerp(-0.7 + i * 0.7, 0, ramp(f, 470 + i * 5, 485 + i * 5)), 0.81, lerp(0.2, 0.05, ramp(f, 470, 485))]} n={3} />)}
      </>
    );
  } },
  // 5 · but next morning… the door opened: the warehouse door slides open, a blade of light, his silhouette with the case
  { from: 556, to: 672, bg: "#0b090f", render: (f) => {
    const open = eout(ramp(f, 624, 650));
    const walk = eio(ramp(f, 640, 672));
    return (
      <>
        <Cam pos={[0, 1.5, 5.4]} target={[0, 1.4, -2]} fov={44} />
        <Noir amb={0.15} /><Hall />
        <Box p={[-1.0 - open * 1.4, 1.5, -5.9]} s={[2.0, 3.0, 0.1]} c="#3a3440" />
        <Box p={[1.0 + open * 1.4, 1.5, -5.9]} s={[2.0, 3.0, 0.1]} c="#3a3440" />
        <mesh position={[0, 1.5, -5.95]}><planeGeometry args={[4, 3]} /><meshBasicMaterial color="#fff1cf" /></mesh>
        <spotLight position={[0, 2.5, -6.5]} target-position={[0, 0, 2]} color="#fff1cf" intensity={30 * open} distance={20} angle={0.35 * open + 0.01} penumbra={0.4} castShadow />
        {[[-1.8, 0.6], [1.8, -0.6]].map(([x, y], i) => <Goon key={i} k={i} x={x} z={0.5} yaw={f > 650 ? Math.PI : y} blink={blinkAt(f, 4 + i)} mood={f > 650 ? "surprised" : "sly"} look={[0, 0]} />)}
        <Kid z={lerp(-5.4, -3.6, walk)} blink={1} mood="neutral" look={[0, 0]} walk={walk > 0 && walk < 1 ? f * 0.35 : 0} armR={60} elbowR={-10} holdR={CASE()} />
      </>
    );
  } },
  // 6 · he set the case on the table. Untouched: close on the table; the kid places it in front of the boss and steps back
  { from: 672, to: 800, bg: "#0b090f", render: (f) => {
    const place = eio(ramp(f, 690, 740));
    return (
      <>
        <Cam pos={[2.4, 2.1, 4.2]} target={[0, 1.1, -0.1]} fov={42} />
        <Noir amb={0.18} /><Hall /><HangLamp p={[0, 2.9, 0]} />
        <Table p={[0, 0, 0]} w={1.8} d={0.9} />
        <Boss x={0} z={-0.9} blink={blinkAt(f, 1)} mood={f > 760 ? "surprised" : "neutral"} look={[0, 4]} />
        {place >= 1 && <Suitcase p={[0, 0.81, 0.05]} s={0.6} />}
        <Kid x={0.1} z={lerp(1.0, 1.2, ramp(f, 745, 770))} yaw={Math.PI} blink={blinkAt(f, 2)} mood="neutral" look={[0, 0]} armR={place < 1 ? lerp(60, 85, place) : 10} elbowR={-10} holdR={place < 1 ? CASE() : undefined} />
      </>
    );
  } },
  // 7 · the boss opened it in front of everyone: full of paper — lid rises, white sheets, the goons lean in
  { from: 800, to: 915, bg: "#0b090f", render: (f) => {
    const open = eout(ramp(f, 820, 845));
    return (
      <>
        <Cam pos={[0, 2.3, lerp(2.6, 2.1, ramp(f, 800, 915))]} target={[0, 0.95, 0]} fov={42} />
        <Noir amb={0.2} /><Hall /><HangLamp p={[0, 2.9, 0]} />
        <Table p={[0, 0, 0]} w={1.8} d={0.9} />
        <Suitcase p={[0, 0.81, 0.05]} s={0.6} open={open} fill="paper" />
        <Boss x={0} z={-0.9} blink={blinkAt(f, 1)} mood="sly" look={[0, 12]} armL={70} armR={70} elbowL={-20} elbowR={-20} />
        {[[-1.2, 0.5], [1.2, -0.5]].map(([x, y], i) => <Goon key={i} k={i} x={x} z={-0.4} yaw={y} blink={blinkAt(f, 4 + i)} mood={f > 880 ? "surprised" : "neutral"} look={[0, 10]} lean={10} />)}
        {f > 870 && Array.from({ length: 6 }, (_, i) => { const t = Math.min(1, (f - 870) / 40); return <Box key={i} p={[(i - 2.5) * 0.12 * (1 + t), 0.95 + t * (0.6 + (i % 3) * 0.2), 0.05]} s={[0.14, 0.005, 0.1]} c="#efeadc" outline={false} rot={[t * (i + 1), t * 2, 0]} />; })}
      </>
    );
  } },
  // 8 · "the real money," he said, "was for whoever came back": the boss slides a second, glowing case across to the kid
  { from: 915, to: 1018, bg: "#0b090f", render: (f) => {
    const slide = eio(ramp(f, 935, 975));
    const open = eout(ramp(f, 978, 995));
    return (
      <>
        <Cam pos={[-2.0, 1.9, 3.8]} target={[0.0, 1.0, 0.0]} fov={42} />
        <Noir amb={0.2} /><Hall /><HangLamp p={[0, 2.9, 0]} />
        <Table p={[0, 0, 0]} w={1.8} d={0.9} />
        <Suitcase p={[lerp(-0.4, 0.1, slide), 0.81, lerp(-0.25, 0.25, slide)]} s={0.6} open={open} fill="money" />
        <Glow p={[0.1, 1.3, 0.5]} c={GOLD} i={5 * open} d={3} />
        <Boss x={-0.3} z={-0.9} blink={blinkAt(f, 1)} mood="happy" look={[6, 6]} armR={lerp(70, 40, slide)} elbowR={-20} />
        <Kid x={0.3} z={1.05} yaw={Math.PI} blink={blinkAt(f, 2)} mood={open > 0.5 ? "surprised" : "neutral"} look={[0, 10]} />
      </>
    );
  } },
  // 9 · because loyalty isn't bought, it's proven: close two-shot, the boss tips his hat to the kid; push in
  { from: 1018, to: 99999, bg: "#0b090f", render: (f) => {
    const tip = ramp(f, 1060, 1080) - ramp(f, 1090, 1105);
    return (
      <>
        <Cam pos={[0.2, 1.8, lerp(4.4, 3.7, ramp(f, 1018, 1200))]} target={[0, 1.55, 0]} fov={40} />
        <Noir amb={0.22} /><Hall /><HangLamp p={[0, 3.2, 0.4]} />
        <Boss x={-0.38} yaw={0.6} blink={blinkAt(f, 1)} mood="happy" look={[10, 0]} armR={lerp(10, 165, tip)} elbowR={lerp(0, 30, tip)} />
        <Kid x={0.42} yaw={-0.6} blink={blinkAt(f, 2)} mood="happy" look={[-10, 0]} />
      </>
    );
  } },
];

export const LaMaletaFilm: React.FC = () => <Film3D slug="la-maleta" total={FILM_FRAMES} voiceEnd={VOICE_END} words={WORDS} chunks={CHUNKS} sfx={SFX} shots={SHOTS} oldWords={OLD_WORDS} music="music_noir" amb="amb_city_night" />;

export const LaMaletaThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0b090f" }}>
    <ThreeCanvas width={2560} height={1440} shadows camera={{ fov: 40 }}>
      <color attach="background" args={["#0b090f"]} />
      <Cam pos={[0.3, 1.9, 5.6]} target={[0.3, 1.55, 0]} fov={40} />
      <Noir amb={0.22} /><Hall /><HangLamp p={[0.3, 3.0, 0.2]} />
      <Boss x={-0.6} yaw={0.8} mood="sly" look={[10, 0]} armR={70} elbowR={-10} holdR={CASE(0.55, 0.35, "money")} />
      <Kid x={1.0} yaw={-0.8} mood="surprised" look={[-10, 4]} />
      <Glow p={[0, 1.1, 0.8]} c={GOLD} i={6} d={3} />
    </ThreeCanvas>
    <div style={{ position: "absolute", left: 0, top: 50, width: 2560, textAlign: "center", fontFamily: CAPTION_FONT, fontWeight: 800, fontSize: 170, color: GOLD, WebkitTextStroke: `20px ${INK}`, paintOrder: "stroke fill", transform: "rotate(-2deg)" }}>EL JEFE LE PUSO A PRUEBA…</div>
  </AbsoluteFill>
);
