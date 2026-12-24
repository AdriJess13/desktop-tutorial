import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CAPTION_FONT, INK, Sfx } from "../mariposas/kit";
import { blinkAt, Cam, eio, eout, Fig, FigProps, keys, lerp, ramp } from "../_3d/kit3d";
import { Glow } from "../_3d/props3d";
import { Film3D, Shot3D } from "../_3d/shell";
import { Katana, Kettle, Lantern, LowTable, Petals3D, Road, Sakura, Saya, TeaBowl, TeaRoom, Topknot, Torii, INDIGO } from "../_3d/japan3d";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "El maestro del té" (9:16, 3D, Spanish) — the traditional Japanese tale of the tea master and the ronin: a humble tea master travelling
// with his lord is challenged to a duel at dawn; he has never held a sword; that night a fencing master asks him to make tea as always —
// slowly, calmly, without fear — and tells him to face the duel the same way. At dawn he raises the sword with that same calm; the ronin
// looks into his eyes, lowers his weapon, bows and leaves. "Calm is also a weapon." A folk tale, retold; no historical claims.
// Narration: Chatterbox "voz 5" (intrigue), clean take per sentence, tempo 1.06.
// Key frames: "Historia de samuráis" 22–80 · "maestro del té viaja con su señor" 105–180 · "ronin" 217 · "reta a un duelo" 235–280 ·
// "Mañana, al amanecer" 286–340 · "nunca ha empuñado una espada" 376–440 · "Esa noche" 443–457 · "maestro de esgrima" 476–520 ·
// "¿Cómo muero con honor?" 523–580 · "Prepárame un té" 584–612 · "Como siempre" 650–688 · "lo prepara" 719–760 · "despacio" 764 ·
// "en calma" 784–800 · "sin miedo" 805–845 · "Así" 847 · "Mañana, haz lo mismo" 924–990 · "Al amanecer, llega sereno" 991–1060 ·
// "Alza la espada" 1063–1115 · "con la misma calma" 1119–1160 · "lo mira a los ojos" 1184–1250 · "baja su arma" 1255–1290 ·
// "Se inclina" 1295–1340 · "se marcha" 1345–1380 · "La calma… también es un arma" 1383–1457.
export const FILM_FRAMES = VOICE_END + 60;
const TEA = "#6a7a5a", RONIN = "#3a1a1e", MASTER = "#2e2e3a";

const SFX: Sfx[] = [
  [22, "sfx_reveal_hit", 0.25], [217, "sfx_zip", 0.35], [255, "sfx_reveal_hit", 0.35], [307, "sfx_heart_chime", 0.2], [391, "sfx_breath", 0.3],
  [443, "sfx_whoosh", 0.2], [546, "sfx_breath", 0.25], [584, "sfx_hand", 0.25], [724, "sfx_flutter", 0.3], [764, "sfx_heart_chime", 0.2],
  [878, "sfx_giggle", 0.15], [991, "sfx_whoosh", 0.2], [1063, "sfx_zip", 0.35], [1213, "sfx_breath", 0.3], [1255, "sfx_reveal_hit", 0.3],
  [1301, "sfx_hand", 0.25], [1449, "sfx_heart_chime", 0.3],
];

// ---------- cast ----------
const TeaMaster: React.FC<Omit<FigProps, "coat">> = (p) => <Fig s={0.95} {...p} coat={TEA} tie="#3a4a2a" hat={null} />;
const Lord: React.FC<Omit<FigProps, "coat">> = (p) => <group><Fig {...p} coat={INDIGO} tie="#c9a24a" hat={<Topknot />} /></group>;
const Ronin: React.FC<Omit<FigProps, "coat">> = (p) => (
  <group position={[p.x ?? 0, p.y ?? 0, p.z ?? 0]} rotation={[0, p.yaw ?? 0, 0]}>
    <Saya />
    <Fig {...p} x={0} y={0} z={0} yaw={0} s={1.08} coat={RONIN} tie="#111" hat={<Topknot c="#2a2228" />} />
  </group>
);
const SwordMaster: React.FC<Omit<FigProps, "coat">> = (p) => <Fig {...p} coat={MASTER} tie="#8a8a8a" hat={<Topknot c="#d9d6cf" />} />;
// katana held in the right hand; pitch tilts the blade (0 = pointing straight up out of the fist when the arm hangs)
const Held: React.FC<{ pitch?: number; out?: number; glint?: number }> = ({ pitch = 0, out = 1, glint = 0 }) => <Katana rot={[pitch, 0, 0]} out={out} glint={glint} />;

// ---------- light rigs ----------
const Dusk: React.FC = () => <><ambientLight intensity={0.45} /><hemisphereLight args={["#ffb88a", "#2a1a2a", 0.7]} /><directionalLight color="#ff9a5a" intensity={1.6} position={[-6, 3, -8]} castShadow /></>;
const Night: React.FC = () => <><ambientLight intensity={0.25} /><hemisphereLight args={["#8aa0d0", "#0a0a14", 0.35]} /></>;
const Dawn: React.FC<{ k?: number }> = ({ k = 1 }) => <><ambientLight intensity={0.4 + 0.2 * k} /><hemisphereLight args={["#ffd0d8", "#3a2a3a", 0.7]} /><directionalLight color="#ffd09a" intensity={1.4 * k} position={[4, 2.5, -8]} castShadow /></>;
const Sky: React.FC<{ c: string }> = ({ c }) => <mesh position={[0, 6, -28]}><planeGeometry args={[80, 30]} /><meshBasicMaterial color={c} /></mesh>;
const Sun: React.FC<{ p: [number, number, number]; c?: string; r?: number }> = ({ p, c = "#ffd9a0", r = 1.6 }) => <mesh position={p}><circleGeometry args={[r, 40]} /><meshBasicMaterial color={c} /></mesh>;

const SHOTS: Shot3D[] = [
  // 1 · a samurai story… a humble tea master travels with his lord: sunset road, a red torii, sakura; the two walk toward camera
  { from: 0, to: 182, bg: "#2a1a2a", render: (f) => {
    const zz = lerp(-6, -1.5, ramp(f, 0, 182));
    return (
      <>
        <Cam pos={[lerp(1.6, 0.8, eio(ramp(f, 0, 182))), lerp(3.2, 1.8, eio(ramp(f, 0, 182))), 5]} target={[0, 1.2, -3]} fov={46} />
        <Dusk /><fog attach="fog" args={["#3a2030", 10, 32]} /><Sky c="#d9705a" /><Sun p={[-3, 2.2, -27]} c="#ffcf8a" r={2} />
        <Road /><Torii p={[0, 0, -9]} s={1.1} /><Sakura p={[-2.4, 0, -4]} s={1.2} /><Sakura p={[2.6, 0, -6]} s={1} />
        <Lord x={-0.45} z={zz} walk={f * 0.25} blink={blinkAt(f, 1)} mood="neutral" look={[0, 0]} />
        <TeaMaster x={0.5} z={zz - 0.4} walk={f * 0.25 + 1} blink={blinkAt(f, 2)} mood="happy" look={[-6, 0]} />
        <Petals3D f={f} c={[0, 2, -3]} box={[8, 4, 8]} />
      </>
    );
  } },
  // 2 · on the road a ronin challenges him to a duel. Tomorrow, at dawn: the ronin steps out and points his drawn blade; the tea master recoils
  { from: 182, to: 342, bg: "#2a1a2a", render: (f) => {
    const draw = eout(ramp(f, 215, 232));
    return (
      <>
        <Cam pos={[0.4, 1.6, 5.2]} target={[0, 1.15, 0]} fov={44} />
        <Dusk /><fog attach="fog" args={["#3a2030", 10, 32]} /><Sky c="#d9705a" /><Sun p={[-3, 2.2, -27]} c="#ffcf8a" r={2} />
        <Road /><Sakura p={[-2.6, 0, -2.5]} s={1.1} />
        <TeaMaster x={0.5} z={0} yaw={-Math.PI / 2} blink={blinkAt(f, 2)} mood={f > 235 ? "surprised" : "neutral"} look={[0, 0]} lean={f > 255 ? -8 : 0} armL={f > 255 ? 60 : 8} armR={f > 255 ? 60 : 8} elbowL={-60} elbowR={-60} />
        <Ronin x={-0.55} z={0} yaw={Math.PI / 2} blink={blinkAt(f, 4)} mood="sly" look={[0, 0]} armR={lerp(8, 85, draw)} elbowR={0} holdR={draw > 0.05 ? <Held pitch={1.57} out={draw} glint={ramp(f, 230, 240) * 0.6} /> : undefined}
          armL={f > 286 ? 150 : 8} elbowL={f > 286 ? -20 : 0} />
      </>
    );
  } },
  // 3 · the tea master has never held a sword: close on him gripping a katana awkwardly, trembling, sweat on his brow
  { from: 342, to: 442, bg: "#1a1018", render: (f) => {
    const sh = Math.sin(f * 2.1) * 4;
    return (
      <>
        <Cam pos={[0.5, 1.5, lerp(2.9, 2.5, ramp(f, 342, 442))]} target={[0.1, 1.35, 0]} fov={40} />
        <ambientLight intensity={0.35} /><spotLight position={[1.5, 3, 2]} target-position={[0, 1.3, 0]} color="#ffb88a" intensity={14} distance={8} angle={0.5} penumbra={0.6} />
        <mesh position={[0, 2, -1.5]}><planeGeometry args={[6, 5]} /><meshStandardMaterial color="#3a2030" /></mesh>
        <TeaMaster blink={blinkAt(f, 2)} mood="worried" look={[0, 10]} tilt={sh * 0.5} armR={60 + sh} elbowR={-30} armL={55 + sh} elbowL={-40} holdR={<Held pitch={1.15 + sh * 0.02} />} />
      </>
    );
  } },
  // 4 · that night he seeks out a fencing master: "how do I die with honour?" — lantern-lit tea room; he bows before the old master
  { from: 442, to: 582, bg: "#0e0c14", render: (f) => (
    <>
      <Cam pos={[0.1, 1.6, 4.4]} target={[0, 1.1, -0.5]} fov={44} />
      <Night /><TeaRoom glow={0.6} /><Lantern p={[1.6, 1.9, -1.6]} /><Lantern p={[-1.8, 1.9, -2.2]} i={0.6} />
      <SwordMaster x={-0.55} z={-0.6} yaw={Math.PI / 2 - 0.2} blink={blinkAt(f, 3)} mood="neutral" look={[0, 0]} />
      <TeaMaster x={0.5} z={-0.4} yaw={-Math.PI / 2 + 0.2} blink={f > 523 ? 0.4 : blinkAt(f, 2)} mood="worried" look={[0, 8]} lean={f > 500 ? lerp(0, 20, eout(ramp(f, 500, 520))) : 0} />
    </>
  ) },
  // 5 · "make me some tea," he says, "as you always do": the master points to the low table with the kettle and bowl
  { from: 582, to: 690, bg: "#0e0c14", render: (f) => (
    <>
      <Cam pos={[0.6, 1.8, 2.6]} target={[-0.3, 1.0, -0.6]} fov={44} />
      <Night /><TeaRoom glow={0.6} /><Lantern p={[1.6, 1.9, -1.6]} />
      <LowTable p={[0, 0, -0.5]} /><Kettle p={[0.25, 0.48, -0.5]} /><TeaBowl p={[-0.2, 0.38, -0.45]} tea={0} />
      <SwordMaster x={-1.0} z={-0.8} yaw={Math.PI / 2 - 0.3} blink={blinkAt(f, 3)} mood={f > 650 ? "happy" : "neutral"} look={[0, 4]} armR={f > 590 ? 70 : 8} elbowR={-10} />
      <TeaMaster x={0.9} z={-0.3} yaw={-Math.PI / 2 + 0.4} blink={blinkAt(f, 2)} mood="surprised" look={[-6, 6]} />
    </>
  ) },
  // 6 · and he makes it… slowly, calmly, without fear: close on the tea — the kettle tips, the bowl fills, steam rises; he closes his eyes
  { from: 690, to: 847, bg: "#0e0c14", render: (f) => {
    const tip = eio(ramp(f, 722, 745)) * (1 - eio(ramp(f, 790, 810)));
    return (
      <>
        <Cam pos={[lerp(1.5, 1.3, ramp(f, 690, 847)), 1.45, lerp(1.4, 1.2, ramp(f, 690, 847))]} target={[-0.1, 0.75, -0.7]} fov={42} />
        <Night /><TeaRoom glow={0.8} /><Lantern p={[0.9, 1.6, -1.2]} />
        <LowTable p={[0, 0, -0.5]} />
        <Kettle p={[lerp(0.25, 0.05, tip), lerp(0.48, 0.62, tip), -0.45]} tip={tip * 1.1} />
        {tip > 0.6 && <mesh position={[-0.12, 0.47, -0.45]}><cylinderGeometry args={[0.008, 0.008, 0.16, 6]} /><meshStandardMaterial color="#7aa84a" transparent opacity={0.8} /></mesh>}
        <TeaBowl p={[-0.12, 0.38, -0.45]} tea={ramp(f, 735, 800)} steam={ramp(f, 760, 790)} f={f} />
        <TeaMaster x={0.0} y={-0.25} z={-1.25} blink={f > 784 ? 0.15 : blinkAt(f, 2)} mood="happy" look={[0, 12]} sit armR={60} elbowR={-50} armL={55} elbowL={-55} />
        <Glow p={[0, 0.8, -0.3]} c="#ffd9a0" i={2} d={2} />
      </>
    );
  } },
  // 7 · "like that," says the swordsman. "Tomorrow, do the same": the old master nods and smiles; steam drifts between them
  { from: 847, to: 990, bg: "#0e0c14", render: (f) => (
    <>
      <Cam pos={[-0.6, 1.75, 1.9]} target={[-0.5, 1.55, -0.6]} fov={40} />
      <Night /><TeaRoom glow={0.7} /><Lantern p={[-1.6, 1.9, -1.6]} />
      <SwordMaster x={-0.5} z={-0.8} yaw={0.4} blink={blinkAt(f, 3)} mood="happy" look={[4, 0]} tilt={Math.sin(f * 0.25) * 5 * ramp(f, 847, 870) * (1 - ramp(f, 890, 900))} armR={f > 924 ? 80 : 8} elbowR={-40} />
    </>
  ) },
  // 8 · at dawn he arrives, serene. He raises the sword… with the same calm: pink dawn on the road; the tea master lifts the blade slowly, eyes soft
  { from: 990, to: 1164, bg: "#3a2a3a", render: (f) => {
    const up = eio(ramp(f, 1063, 1120));
    return (
      <>
        <Cam pos={[0.3, 1.7, lerp(5.8, 5.0, ramp(f, 990, 1164))]} target={[0, 1.45, 0]} fov={44} />
        <Dawn k={ramp(f, 990, 1060) * 0.5 + 0.5} /><fog attach="fog" args={["#d8a0a8", 8, 30]} /><Sky c="#f0b4a8" /><Sun p={[5, 1.4, -27]} c="#fff0c8" r={2.2} />
        <Road dawn={1} /><Torii p={[0, 0, -9]} s={1.1} /><Sakura p={[2.8, 0, -3]} s={1.2} />
        <TeaMaster x={0.5} z={0} yaw={-Math.PI / 2} blink={f > 1119 ? 0.35 : blinkAt(f, 2)} mood="neutral" look={[0, 0]} walk={f < 1030 ? f * 0.25 : 0}
          armR={lerp(10, 165, up)} elbowR={lerp(0, 15, up)} armL={lerp(8, 160, up)} elbowL={15} holdR={<Held pitch={lerp(0.9, 2.9, up)} />} />
        <Ronin x={-0.55} z={0} yaw={Math.PI / 2} blink={blinkAt(f, 4)} mood="sly" look={[0, 0]} armR={85} elbowR={0} holdR={<Held pitch={1.57} />} />
        <Petals3D f={f} c={[0, 2, 0]} box={[7, 4, 6]} n={40} />
      </>
    );
  } },
  // 9 · the ronin looks him in the eyes… and lowers his weapon: close on the ronin; his sneer fades, the blade drops
  { from: 1164, to: 1292, bg: "#3a2a3a", render: (f) => {
    const down = eio(ramp(f, 1255, 1285));
    return (
      <>
        <Cam pos={[-0.2, 1.75, 1.7]} target={[-0.6, 1.65, 0]} fov={38} />
        <Dawn /><fog attach="fog" args={["#d8a0a8", 6, 24]} /><Sky c="#f0b4a8" />
        <Road dawn={1} />
        <Ronin x={-0.6} z={0} yaw={0.7} blink={f > 1213 ? 1 : blinkAt(f, 4)} mood={f > 1230 ? "worried" : "sly"} look={[6, 0]} armR={lerp(85, 10, down)} elbowR={0} holdR={<Held pitch={lerp(1.57, 0.3, down)} />} />
      </>
    );
  } },
  // 10 · he bows… and leaves: the ronin bows deeply, sheathes, and walks away down the road
  { from: 1292, to: 1382, bg: "#3a2a3a", render: (f) => {
    const go = ramp(f, 1345, 1382);
    return (
      <>
        <Cam pos={[0.3, 1.8, 5.6]} target={[-0.2, 1.2, -1.0]} fov={44} />
        <Dawn /><fog attach="fog" args={["#d8a0a8", 8, 30]} /><Sky c="#f0b4a8" /><Sun p={[5, 1.4, -27]} c="#fff0c8" r={2.2} />
        <Road dawn={1} /><Torii p={[0, 0, -9]} s={1.1} />
        <TeaMaster x={0.5} z={0} yaw={-Math.PI / 2} blink={0.35} mood="neutral" look={[0, 0]} armR={20} holdR={<Held pitch={0.3} />} />
        <Ronin x={-0.55 - go * 0.3} z={-go * 5} yaw={f > 1345 ? Math.PI : Math.PI / 2} walk={f > 1345 ? f * 0.25 : 0} blink={blinkAt(f, 4)} mood="neutral" look={[0, 8]}
          lean={f < 1345 ? keys(f, [[1295, 0], [1310, 35], [1335, 35], [1345, 0]]) : 0} />
      </>
    );
  } },
  // 11 · calm… is also a weapon: the tea master alone on the dawn road, petals drifting, slow push in
  { from: 1382, to: 99999, bg: "#3a2a3a", render: (f) => (
    <>
      <Cam pos={[0.2, lerp(1.7, 1.6, ramp(f, 1382, 1500)), lerp(3.0, 1.8, eio(ramp(f, 1382, 1500)))]} target={[0, 1.5, 0]} fov={40} />
      <Dawn /><fog attach="fog" args={["#d8a0a8", 8, 30]} /><Sky c="#f0b4a8" /><Sun p={[1.5, 2.0, -27]} c="#fff0c8" r={2.4} />
      <Road dawn={1} /><Torii p={[0, 0, -9]} s={1.1} /><Sakura p={[-2.4, 0, -3]} s={1.2} />
      <TeaMaster blink={blinkAt(f, 2)} mood="happy" look={[0, 0]} />
      <Petals3D f={f} c={[0, 2, 0.5]} box={[5, 4, 4]} n={50} />
    </>
  ) },
];

// soft film grade: warm wash
const Grade: React.FC<{ f: number }> = () => <AbsoluteFill style={{ backgroundColor: "rgba(255,190,150,0.06)", mixBlendMode: "soft-light" }} />;

export const ElMaestroDelTeFilm: React.FC = () => <Film3D slug="el-maestro-del-te" total={FILM_FRAMES} voiceEnd={VOICE_END} words={WORDS} chunks={CHUNKS} sfx={SFX} shots={SHOTS} music="music_noir" amb="amb_room_tone" overlay={(f) => <Grade f={f} />} />;

export const ElMaestroDelTeThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#3a2a3a" }}>
    <ThreeCanvas width={2560} height={1440} shadows camera={{ fov: 40 }}>
      <color attach="background" args={["#3a2a3a"]} />
      <Cam pos={[0, 1.6, 5.4]} target={[0, 1.4, 0]} fov={40} />
      <Dawn /><fog attach="fog" args={["#d8a0a8", 8, 30]} /><Sky c="#f0b4a8" /><Sun p={[0, 2.4, -27]} c="#fff0c8" r={3} />
      <Road dawn={1} /><Torii p={[0, 0, -9]} s={1.3} /><Sakura p={[3.4, 0, -2]} s={1.3} /><Sakura p={[-3.6, 0, -2.5]} s={1.2} />
      <TeaMaster x={1.0} z={0} yaw={-Math.PI / 2 + 0.5} blink={0.35} mood="neutral" look={[0, 0]} armR={165} elbowR={15} armL={160} elbowL={15} holdR={<Held pitch={2.9} />} />
      <Ronin x={-1.1} z={0} yaw={Math.PI / 2 - 0.5} blink={1} mood="worried" look={[0, 0]} armR={85} holdR={<Held pitch={1.57} />} />
    </ThreeCanvas>
    <div style={{ position: "absolute", left: 0, top: 40, width: 2560, textAlign: "center", fontFamily: CAPTION_FONT, fontWeight: 800, fontSize: 140, color: "#ffcf5a", WebkitTextStroke: `18px ${INK}`, paintOrder: "stroke fill", transform: "rotate(-2deg)" }}>NUNCA HABÍA USADO UNA ESPADA</div>
    <div style={{ position: "absolute", left: 0, bottom: 60, width: 2560, textAlign: "center", fontFamily: CAPTION_FONT, fontWeight: 800, fontSize: 110, color: "#ffffff", WebkitTextStroke: `12px ${INK}`, paintOrder: "stroke fill" }}>HISTORIA DE SAMURÁIS</div>
  </AbsoluteFill>
);
