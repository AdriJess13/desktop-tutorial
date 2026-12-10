import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CAPTION_FONT, INK, Sfx } from "../mariposas/kit";
import { blinkAt, Cam, eio, eout, Fig, FigProps, keys, lerp, pop, ramp } from "../_3d/kit3d";
import { Box, Glow } from "../_3d/props3d";
import { Film3D, Shot3D } from "../_3d/shell";
import { Car, City, Fedora, Hall, Rain, Street, StreetLamp, GOLD, MONEY } from "../_3d/mafia";
import { CHUNKS, VOICE_END, WORDS } from "./words";
import { WORDS as OLD_WORDS } from "./words_old";

// "El niño que no se vendió" (9:16, 3D noir, Spanish): an original story with a twist. A ten-year-old (teal scarf) sees men in a rainy
// alley loading crates into a black car. The man in the white suit crouches and presses a bill into his hand: "you saw nothing". The
// boy looks at it — and lets it fall into a puddle. That night he tells the truth; the grown-ups shake their heads. So he studies: a
// lamp, books piling up, he grows taller each year, a graduation cap. One day the man in the white suit, older, handcuffed, is led into
// a courtroom; he looks up at the bench — and recognises him: the judge (teal tie) was that boy. Some things money can't buy; one of
// them is someone who won't sell. Ends on the old bill lying in the rain. Narration: Kokoro em_alex (local), +15 frames.
// Key frames: "lo vio todo" f65–78 · "se agachó" f147 · "billete en la mano" f180–203 · "Tú no has visto nada" f222–253 · "miró el billete" f307–323 ·
// "lo dejó caer al suelo" f360–391 · "contó la verdad" f434–452 · "Nadie le creyó" f478–498 · "estudió" f540 · "Un año" f567 · "Diez" f599 ·
// "Veinte" f627 · "entró en una sala" f729–751 · "Más viejo" f771 · "Esposado" f809 · "Levantó la vista" f843–868 · "reconoció" f910 ·
// "El juez era aquel niño" f942–980 · "no compra" f1043–1048 · "no se vende" f1143–1154.
export const FILM_FRAMES = VOICE_END + 60;
const TEAL = "#1fae9c", WHITE_SUIT = "#e8e4da", ROBE = "#15151c";

const SFX: Sfx[] = [
  [20, "sfx_whoosh", 0.15], [78, "sfx_reveal_hit", 0.25], [180, "sfx_cash", 0.35], [253, "sfx_reveal_hit", 0.2], [366, "sfx_paper", 0.45],
  [391, "sfx_reveal_hit", 0.3], [478, "sfx_breath", 0.3], [540, "sfx_page", 0.4], [567, "sfx_page", 0.35], [599, "sfx_page", 0.35], [627, "sfx_heart_chime", 0.35],
  [729, "sfx_unfold", 0.4], [809, "sfx_zip", 0.35], [910, "sfx_reveal_hit", 0.45], [942, "sfx_heart_chime", 0.35], [1048, "sfx_reveal_hit", 0.25], [1154, "sfx_heart_chime", 0.3],
];
const Scarf: React.FC = () => <group position={[0, -0.33, 0]}><mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.2, 0.06, 10, 24]} /><meshStandardMaterial color={TEAL} /></mesh></group>;
const Boy: React.FC<Omit<FigProps, "coat">> = (p) => <Fig s={0.62} {...p} coat="#4a5a7a" hat={<Scarf />} />;
const Judge: React.FC<Omit<FigProps, "coat">> = (p) => <Fig {...p} coat={ROBE} tie={TEAL} />;
const Don: React.FC<Omit<FigProps, "coat"> & { old?: boolean }> = ({ old, ...p }) => <Fig s={1.1} {...p} coat={old ? "#cfc9bc" : WHITE_SUIT} tie="#111" hat={old ? undefined : <Fedora c="#f2efe6" band={GOLD} />} />;
const Goon: React.FC<Omit<FigProps, "coat"> & { k: number }> = ({ k, ...p }) => <Fig {...p} coat={k ? "#2e2e38" : "#3a2e2e"} tie="#111" hat={<Fedora c="#141418" />} />;
const Noir: React.FC<{ amb?: number }> = ({ amb = 0.3 }) => <><ambientLight intensity={amb + 0.2} /><hemisphereLight args={["#7a8aba", "#0a0810", 0.55]} /><directionalLight color="#9fb0e0" intensity={0.5} position={[3, 5, 6]} /></>;
const Bill: React.FC<{ s?: number }> = ({ s = 1 }) => <group scale={s}><Box p={[0, 0, 0]} s={[0.26, 0.008, 0.12]} c={MONEY} outline={false} rough={0.9} /><mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.035, 16]} /><meshBasicMaterial color="#cfe8c0" /></mesh></group>;
const Cuffs = <group position={[0, -0.05, 0.12]}>{[-0.07, 0.07].map((x, i) => <mesh key={i} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.06, 0.015, 8, 20]} /><meshStandardMaterial color="#c0c6d4" metalness={0.9} roughness={0.2} /></mesh>)}</group>;
const Puddle: React.FC<{ p: [number, number, number]; r?: number }> = ({ p, r = 0.6 }) => <mesh position={p} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[r, 32]} /><meshStandardMaterial color="#1a2236" metalness={0.9} roughness={0.05} /></mesh>;
const Crates: React.FC<{ p: [number, number, number] }> = ({ p }) => <group position={p}>{[[0, 0.3, 0], [0.65, 0.3, 0.1], [0.3, 0.9, 0.05]].map((q, i) => <Box key={i} p={q as [number, number, number]} s={[0.6, 0.6, 0.6]} c="#6b4a2c" />)}</group>;
const Court: React.FC<{ f: number; light?: number }> = ({ f, light = 1 }) => (
  <group>
    <Hall wall="#4a3222" floor="#2a1e16" w={14} d={18} />
    {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[-5 + i * 2, 3.2, -8.95]}><planeGeometry args={[1.6, 6]} /><meshStandardMaterial color="#5a3e2a" /></mesh>)}
    <Box p={[0, 1.2, -7.2]} s={[3.6, 2.4, 1.2]} c="#5a3a22" />
    <Box p={[0, 2.45, -7.2]} s={[3.8, 0.1, 1.3]} c="#3e2814" />
    {Array.from({ length: 3 }, (_, r) => [-1, 1].map((sd) => <Box key={r + "" + sd} p={[sd * 1.8, 0.45, -1.5 + r * 1.6]} s={[2.2, 0.9, 0.5]} c="#4a2e1c" />))}
    <pointLight position={[0, 4.5, -5.5]} color="#ffd9a0" intensity={8 * light} distance={10} />
  </group>
);

const SHOTS: Shot3D[] = [
  // 1 · he was ten when he saw it all: over the boy's shoulder, behind crates — men in a rainy alley loading a black car
  { from: 0, to: 96, bg: "#07060c", render: (f) => (
    <>
      <Cam pos={[-1.6, 1.0, 3.6]} target={[0.4, 0.9, -1.5]} fov={44} />
      <Noir amb={0.15} /><fog attach="fog" args={["#07060c", 7, 20]} /><Street /><City z={-9} seed={13} /><StreetLamp p={[2.6, 0, -2.6]} />
      <Car p={[1.0, 0, -2.4]} yaw={0} c="#0c0c10" lights={0.5} />
      <Goon k={0} x={-0.2} z={-1.6} yaw={0.4} blink={1} mood="neutral" look={[0, 0]} armR={80} armL={80} elbowR={-30} elbowL={-30} holdR={<Box p={[0.1, 0, 0.15]} s={[0.4, 0.3, 0.3]} c="#6b4a2c" />} />
      <Don x={0.4} z={-1.0} yaw={-0.3} blink={blinkAt(f, 1)} mood="sly" look={[0, 0]} />
      <Crates p={[-1.4, 0, 0.6]} />
      <Boy x={-0.9} z={1.2} yaw={Math.PI * 0.85} blink={blinkAt(f, 2)} mood={f > 60 ? "surprised" : "worried"} look={[0, 0]} />
      <Rain f={f} />
    </>
  ) },
  // 2 · the man in the white suit crouched and put a bill in his hand — "you saw nothing": close two-shot under the lamp
  { from: 96, to: 288, bg: "#07060c", render: (f) => {
    const crouch = eio(ramp(f, 140, 165));
    const give = ramp(f, 185, 205);
    return (
      <>
        <Cam pos={[-0.5, 1.1, lerp(3.8, 3.2, ramp(f, 96, 288))]} target={[0, 0.95, 0]} fov={42} />
        <Noir amb={0.15} /><fog attach="fog" args={["#07060c", 6, 18]} /><Street /><StreetLamp p={[-1.2, 0, -1.4]} />
        <Don x={0.65} y={-crouch * 0.3} yaw={-1.0} lean={crouch * 14} blink={blinkAt(f, 1)} mood={f > 222 ? "sly" : "neutral"} look={[-8, 8]}
          armR={keys(f, [[150, 10], [175, 70], [205, 70], [220, 20]])} elbowR={-10} holdR={give < 1 ? <group position={[0, -0.03, 0.08]}><Bill /></group> : undefined} />
        <Boy x={-0.45} yaw={0.9} blink={blinkAt(f, 2)} mood="worried" look={[8, -6]} armR={give >= 1 ? 60 : 10} elbowR={-10} holdR={give >= 1 ? <group position={[0, -0.03, 0.08]}><Bill s={1.4} /></group> : undefined} />
        <Rain f={f} n={150} box={[5, 4, 4]} center={[0, 2, 0]} />
      </>
    );
  } },
  // 3 · the boy looked at the bill… and let it fall: close on the boy; the bill flutters down into a puddle
  { from: 288, to: 412, bg: "#07060c", render: (f) => {
    const fall = ramp(f, 362, 392);
    return (
      <>
        <Cam pos={[0.25, 0.8, lerp(2.4, 2.0, ramp(f, 288, 412))]} target={[0.05, 0.5, 0.1]} fov={42} />
        <Noir amb={0.2} /><Street /><Puddle p={[0.2, 0.012, 0.35]} />
        <pointLight position={[0.5, 2, 1.5]} color="#ffb860" intensity={4} distance={5} />
        <Boy blink={blinkAt(f, 2)} mood={f > 380 ? "neutral" : "worried"} look={f < 360 ? [6, 16] : [0, -6]} armR={f < 360 ? 60 : 25} elbowR={f < 360 ? -10 : 0}
          holdR={f < 362 ? <group position={[0, -0.03, 0.08]}><Bill s={1.4} /></group> : undefined} />
        {f >= 362 && <group position={[lerp(0.2, 0.2 + Math.sin(f * 0.3) * 0.05, fall), lerp(0.5, 0.025, eout(fall)), lerp(0.15, 0.35, fall)]} rotation={[Math.sin(f * 0.4) * (1 - fall), f * 0.05 * (1 - fall), 0]}><Bill s={1.4} /></group>}
        <Rain f={f} n={120} box={[3, 3, 2]} center={[0, 1.5, 0.3]} />
      </>
    );
  } },
  // 4 · that night he told the truth; nobody believed him: at a police desk the grown-ups shake their heads and turn away
  { from: 412, to: 520, bg: "#0e0c12", render: (f) => {
    const turn = f > 490;
    return (
      <>
        <Cam pos={[1.2, 1.3, 3.6]} target={[0, 1.0, -0.4]} fov={44} />
        <Noir amb={0.3} /><Hall wall="#2e3240" floor="#1e2028" w={10} d={8} />
        <Box p={[0.6, 0.5, -1.0]} s={[1.8, 1.0, 0.7]} c="#4a4e5a" />
        <Fig x={0.6} z={-1.7} coat="#2a3a5a" yaw={turn ? 0.6 : 0} mood="neutral" blink={blinkAt(f, 3)} look={[-10, 10]} tilt={f > 478 ? Math.sin(f * 0.4) * 8 : 0} />
        <Fig x={-0.9} z={-0.4} coat="#7a6a5a" yaw={turn ? -2.4 : 0.6} mood="neutral" blink={blinkAt(f, 4)} look={[8, 10]} tilt={f > 478 ? Math.sin(f * 0.4 + 1) * 8 : 0} />
        <Boy x={-0.1} z={0.3} yaw={Math.PI * 0.9} blink={blinkAt(f, 2)} mood={turn ? "sad" : "worried"} look={[0, -10]} armR={f < 480 ? 130 + Math.sin(f * 0.5) * 15 : 10} />
      </>
    );
  } },
  // 5 · so he studied. One year. Ten. Twenty: a lamp-lit desk, books piling up, he grows taller each beat; finally a graduation cap
  { from: 520, to: 652, bg: "#120d0a", render: (f) => {
    const s = f < 567 ? 0.62 : f < 599 ? 0.75 : f < 627 ? 0.9 : 1.0;
    const flash = [567, 599, 627].reduce((m, a) => Math.max(m, f >= a ? 1 - ramp(f, a, a + 8) : 0), 0);
    const n = f < 567 ? 2 : f < 599 ? 5 : f < 627 ? 9 : 13;
    return (
      <>
        <Cam pos={[1.6, 1.5, 3.2]} target={[0, 1.0, 0]} fov={44} />
        <Noir amb={0.18} /><Hall wall="#2a2026" floor="#1d1618" w={8} d={8} />
        <Box p={[0.5, 0.75, -0.3]} s={[1.6, 0.06, 0.7]} c="#6b4a2c" />
        <pointLight position={[0.9, 1.6, 0]} color="#ffcf7a" intensity={7} distance={4} castShadow />
        {Array.from({ length: n }, (_, i) => <Box key={i} p={[1.0, 0.82 + (i % 7) * 0.07, -0.35 + Math.floor(i / 7) * 0.3]} s={[0.36, 0.06, 0.26]} c={["#e5674a", "#7fd6c8", "#ffd166", "#a6c8ff"][i % 4]} />)}
        <Fig s={s} x={-0.3} yaw={0.5} coat={f < 627 ? "#4a5a7a" : ROBE} tie={TEAL} mood="neutral" blink={blinkAt(f, 2)} look={[10, 12]} armR={60} elbowR={-30}
          hat={f >= 627 ? <group position={[0, 0.27, 0]}><mesh><boxGeometry args={[0.6, 0.04, 0.6]} /><meshStandardMaterial color="#111" /></mesh><mesh position={[0, -0.08, 0]}><cylinderGeometry args={[0.22, 0.22, 0.14, 20]} /><meshStandardMaterial color="#111" /></mesh></group> : <Scarf />} />
        <mesh position={[0, 0, 2.5]}><planeGeometry args={[10, 10]} /><meshBasicMaterial color="#ffffff" transparent opacity={flash * 0.4} /></mesh>
      </>
    );
  } },
  // 6 · one day the man in the white suit walked into a courtroom. Older. Handcuffed: led down the aisle by a guard; low angle
  { from: 652, to: 838, bg: "#120c08", render: (f) => {
    const w = eio(ramp(f, 700, 830));
    return (
      <>
        <Cam pos={[1.6, 0.9, lerp(5.5, 3.5, w)]} target={[0, 1.4, lerp(0, -3, w)]} fov={46} />
        <Noir amb={0.25} /><Court f={f} />
        <Don old x={0} z={lerp(4, -1.6, w)} yaw={Math.PI} walk={w > 0 && w < 1 ? f * 0.25 : 0} blink={blinkAt(f, 1)} mood="sad" look={[0, 10]} lean={10} tilt={4}
          armR={45} armL={45} spreadR={-20} spreadL={-20} elbowR={-30} elbowL={-30} holdR={f > 790 ? Cuffs : undefined} />
        <Fig x={0.9} z={lerp(4.3, -1.3, w)} yaw={Math.PI} walk={w > 0 && w < 1 ? f * 0.25 : 0} coat="#2a3a5a" mood="neutral" blink={blinkAt(f, 3)} look={[0, 0]} />
      </>
    );
  } },
  // 7 · he raised his eyes… and recognised him: from behind the old man, tilt up to the high bench; the judge lit from above
  { from: 838, to: 942, bg: "#120c08", render: (f) => {
    const up = eio(ramp(f, 843, 880));
    const reveal = eout(ramp(f, 895, 915));
    return (
      <>
        <Cam pos={[0.6, lerp(1.6, 1.2, up), -0.4]} target={[0, lerp(1.8, 3.2, up), -7]} fov={44} />
        <ambientLight intensity={0.25} /><Court f={f} light={0.5} />
        <spotLight position={[0, 6, -5]} target-position={[0, 2.6, -7.6]} color="#fff1cf" intensity={30 * reveal + 2} distance={10} angle={0.35} penumbra={0.5} />
        <Judge x={0} y={1.4} z={-7.6} s={1.0} blink={blinkAt(f, 2)} mood="neutral" look={[0, 8]} />
        <Don old x={-0.75} z={-2.0} yaw={Math.PI - 0.3} blink={1} mood="surprised" look={[0, -14]} />
      </>
    );
  } },
  // 8 · the judge was that boy: close on the judge (teal tie), a quick flash of the boy dropping the bill, back to the judge
  { from: 942, to: 1002, bg: "#120c08", render: (f) => {
    const flash = f >= 958 && f < 976;
    return flash ? (
      <>
        <Cam pos={[0.15, 0.85, 1.7]} target={[0, 0.7, 0]} fov={40} />
        <Noir amb={0.25} /><Street /><Puddle p={[0.2, 0.012, 0.35]} />
        <Boy blink={1} mood="neutral" look={[0, -6]} armR={25} />
        <group position={[0.2, 0.025, 0.35]}><Bill s={1.4} /></group>
        <mesh position={[0, 1, 1]}><planeGeometry args={[6, 6]} /><meshBasicMaterial color="#d9b88a" transparent opacity={0.25} /></mesh>
      </>
    ) : (
      <>
        <Cam pos={[0.1, 3.05, lerp(-5.4, -5.8, ramp(f, 942, 1002))]} target={[0, 3.0, -7.6]} fov={40} />
        <ambientLight intensity={0.3} /><Court f={f} />
        <spotLight position={[0, 6, -5]} target-position={[0, 2.6, -7.6]} color="#fff1cf" intensity={30} distance={10} angle={0.35} penumbra={0.5} />
        <Judge x={0} y={1.4} z={-7.6} blink={blinkAt(f, 2)} mood="neutral" look={[0, 10]} />
      </>
    );
  } },
  // 9 · some things money can't buy — someone who won't sell: the old bill lying in the rain on the alley floor; slow push in
  { from: 1002, to: 99999, bg: "#07060c", render: (f) => (
    <>
      <Cam pos={[0.3, lerp(1.0, 0.6, ramp(f, 1002, 1224)), lerp(1.6, 1.0, ramp(f, 1002, 1224))]} target={[0.2, 0, 0.35]} fov={40} />
      <Noir amb={0.2} /><Street /><Puddle p={[0.2, 0.012, 0.35]} r={0.7} />
      <pointLight position={[0.6, 1.6, 1]} color="#ffb860" intensity={4} distance={4} />
      <group position={[0.2, 0.025, 0.35]} rotation={[0, 0.3, 0]}><Bill s={1.6} /></group>
      {Array.from({ length: 6 }, (_, i) => { const t = ((f * 0.03 + i / 6) % 1); return <mesh key={i} position={[0.2 + Math.cos(i * 2.1) * 0.35, 0.014, 0.35 + Math.sin(i * 2.1) * 0.3]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[t * 0.12, t * 0.12 + 0.008, 24]} /><meshBasicMaterial color="#a8c0e0" transparent opacity={1 - t} /></mesh>; })}
      <Rain f={f} n={100} box={[2, 2, 2]} center={[0.2, 1, 0.4]} />
    </>
  ) },
];

export const ElNinoYElJuezFilm: React.FC = () => <Film3D slug="el-nino-y-el-juez" total={FILM_FRAMES} voiceEnd={VOICE_END} words={WORDS} chunks={CHUNKS} sfx={SFX} shots={SHOTS} oldWords={OLD_WORDS} music="music_noir" amb="amb_city_night" />;

// thumbnail: left — the man in the white suit holding a bill out to the boy; right — the old man in cuffs before the judge; "EL JUEZ ERA…"
export const ElNinoYElJuezThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#07060c" }}>
    <ThreeCanvas width={2560} height={1440} shadows camera={{ fov: 40 }}>
      <color attach="background" args={["#07060c"]} />
      <Cam pos={[0, 1.6, 5.6]} target={[0, 1.4, 0]} fov={40} />
      <Noir amb={0.25} /><Street />
      <pointLight position={[-1.6, 2.5, 1.5]} color="#ffb860" intensity={8} distance={6} />
      <Don x={-0.9} yaw={-1.0} lean={12} y={-0.2} mood="sly" look={[-8, 8]} armR={70} elbowR={-10} holdR={<group position={[0, -0.03, 0.08]}><Bill s={1.4} /></group>} />
      <Boy x={-2.0} yaw={1.1} mood="worried" look={[8, -6]} />
      <spotLight position={[1.6, 5, 2]} target-position={[1.6, 1.5, 0]} color="#fff1cf" intensity={20} distance={9} angle={0.4} penumbra={0.5} />
      <Judge x={1.6} mood="neutral" look={[0, 0]} armR={150} elbowR={10} holdR={<group position={[0, 0, 0.1]}><Box p={[0, 0.05, 0]} s={[0.08, 0.08, 0.3]} c="#5a3a22" /></group>} />
    </ThreeCanvas>
    <div style={{ position: "absolute", left: 0, top: 40, width: 2560, textAlign: "center", fontFamily: CAPTION_FONT, fontWeight: 800, fontSize: 180, color: GOLD, WebkitTextStroke: `20px ${INK}`, paintOrder: "stroke fill", transform: "rotate(-2deg)" }}>EL JUEZ ERA AQUEL NIÑO…</div>
  </AbsoluteFill>
);
