import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CAPTION_FONT, INK, Sfx } from "../mariposas/kit";
import { blinkAt, Cam, eio, eout, Fig, keys, lerp, pop, ramp } from "../_3d/kit3d";
import { Box, Door, Dust, Glow, Mic, Paper, Ring } from "../_3d/props3d";
import { Film3D, Shot3D } from "../_3d/shell";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "Zona de confort" (9:16, 3D, Spanish): a warm glowing ring on a dark floor; you lounge inside it on a beanbag with your phone —
// easy, safe, and nothing happens (the light dims, you yawn). Outside, in the fog: a microphone (speaking in public), a door (starting
// something new), crumpled papers (being wrong), each popping out of the dark. You take a step over the edge: the camera shakes, red
// light. Another: the light warms and the ring starts to grow. Looking back, the ring has swallowed the mic, the door and the papers —
// you stand at the mic, lit. You end at the new edge, holding out a hand to the viewer.
// Narration: Kokoro em_alex (local), +15 frames. Key frames: "tu círculo" f39–45 · "fácil" f100 · "miedo" f152 · "tampoco pasa nada" f214–245 ·
// "Fuera" f268 · "hablar en público" f308–326 · "empezar algo nuevo" f341–364 · "equivocarte" f375 · "Das un paso" f407–426 ·
// "Tiembla todo" f450–467 · "Das otro" f489–499 · "algo cambia" f529–540 · "miras atrás" f580–590 · "ha crecido" f622–628 ·
// "ahora es tuyo" f688–705 · "Entonces" f726 · "primer paso fuera" f799–821.
export const FILM_FRAMES = VOICE_END + 90;
const TEAL = "#1fae9c", WARM = "#ffcf7a";
const MIC: [number, number, number] = [3.2, 0, -1.2], DOOR: [number, number, number] = [-3.0, 0, -2.6], PAPERS: [number, number, number] = [1.0, 0, -3.6];

const SFX: Sfx[] = [
  [23, "sfx_heart_chime", 0.25], [176, "sfx_clock_tick", 0.35], [214, "sfx_breath", 0.3], [268, "sfx_whoosh", 0.2], [308, "sfx_reveal_hit", 0.25],
  [341, "sfx_reveal_hit", 0.25], [375, "sfx_crumple", 0.4], [407, "sfx_whoosh", 0.2], [450, "sfx_reveal_hit", 0.35], [489, "sfx_whoosh", 0.2],
  [529, "sfx_heart_chime", 0.35], [622, "sfx_heart_chime", 0.35], [688, "sfx_heart_chime", 0.3], [821, "sfx_heart_chime", 0.3],
];
const Phone = <group position={[0, 0.02, 0.06]}><Box p={[0, 0, 0]} s={[0.09, 0.16, 0.015]} c="#1c1d26" /><mesh position={[0, 0, 0.009]}><planeGeometry args={[0.075, 0.14]} /><meshBasicMaterial color="#bfe3ff" /></mesh></group>;
const Beanbag: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <mesh position={p} scale={[0.75, 0.35, 0.75]} castShadow receiveShadow><sphereGeometry args={[1, 32, 20]} /><meshPhysicalMaterial color="#c0583a" roughness={0.7} clearcoat={0.2} /></mesh>
);
// the world: dark floor with fog; the ring (radius r) lights everything inside warmly
const World: React.FC<{ f: number; r: number; warm?: number; red?: number; show?: [number, number, number] }> = ({ f, r, warm = 1, red = 0, show = [0, 0, 0] }) => (
  <>
    <fog attach="fog" args={["#0c0a12", 9, 24]} />
    <ambientLight intensity={0.38} />
    <hemisphereLight args={["#8f9fd0", "#0c0a12", 0.55]} /><directionalLight color="#9fb0ff" intensity={0.6} position={[-3, 6, 4]} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 60]} /><meshStandardMaterial color="#1a1622" roughness={0.9} /></mesh>
    <Ring r={r} c={WARM} i={warm} />
    <pointLight position={[0, 3, 0.5]} color={WARM} intensity={9 * warm} distance={r * 2.4 + 3} decay={1.3} castShadow />
    {red > 0 && <pointLight position={[0, 3, 2]} color="#ff4a4a" intensity={5 * red} distance={10} />}
    {/* the hard things, out in the dark */}
    <group scale={pop(f, 308, 12) * show[0] || 0.0001}><Mic p={MIC} glow={Math.hypot(MIC[0], MIC[2]) < r ? 0.5 : 0} /><Glow p={[MIC[0], 2.2, MIC[2] + 0.6]} c={Math.hypot(MIC[0], MIC[2]) < r ? WARM : "#7f8fff"} i={1.5} d={3} /></group>
    <group scale={pop(f, 341, 12) * show[1] || 0.0001}><Door p={DOOR} open={Math.hypot(DOOR[0], DOOR[2]) < r ? 0.6 : 0} glow={Math.hypot(DOOR[0], DOOR[2]) < r ? 0.9 : 0.3} /><Glow p={[DOOR[0], 2.4, DOOR[2] + 1]} c={Math.hypot(DOOR[0], DOOR[2]) < r ? WARM : "#7f8fff"} i={2} d={4} /></group>
    <group scale={pop(f, 375, 12) * show[2] || 0.0001}><Glow p={[PAPERS[0], 1.2, PAPERS[2] + 0.8]} c={Math.hypot(PAPERS[0], PAPERS[2]) < r ? WARM : "#7f8fff"} i={2} d={3} />{[0, 1, 2, 3].map((i) => <Paper key={i} p={[PAPERS[0] + (i - 1.5) * 0.35, 0.15, PAPERS[2] + (i % 2) * 0.3]} s={1 + (i % 2) * 0.3} />)}</group>
    <Dust f={f} n={22} c={WARM} box={[r * 1.6, 2, r * 1.2]} center={[0, 1.2, -0.6]} />
  </>
);

const SHOTS: Shot3D[] = [
  // 1 · this is your circle. Everything's easy here; nothing's scary: high angle, you on a beanbag scrolling, warm ring around you
  { from: 0, to: 172, bg: "#0c0a12", render: (f) => (
    <>
      <Cam pos={[lerp(2.5, 1.6, eio(ramp(f, 0, 172))), lerp(5.5, 4.2, eio(ramp(f, 0, 172))), lerp(5.5, 4.4, eio(ramp(f, 0, 172)))]} target={[0, 0.6, 0]} fov={42} />
      <World f={f} r={1.6} show={[0, 0, 0]} />
      <Beanbag p={[0, 0.2, -0.15]} />
      <Fig y={-0.2} z={0.0} sit coat={TEAL} mood="happy" blink={blinkAt(f, 1)} look={[0, 14]} lean={-12} armR={55} elbowR={70} holdR={Phone} armL={20} />
    </>
  ) },
  // 2 · but here… nothing happens either: closer, the ring's light dims a touch, you yawn and stare at the phone
  { from: 172, to: 265, bg: "#0c0a12", render: (f) => (
    <>
      <Cam pos={[0.6, 1.5, 2.7]} target={[0, 1.0, 0]} fov={40} />
      <World f={f} r={1.6} warm={lerp(1, 0.6, ramp(f, 180, 250))} />
      <Beanbag p={[0, 0.2, -0.15]} />
      <Fig y={-0.2} z={0.0} sit coat={TEAL} mood={f > 210 ? "neutral" : "happy"} blink={f > 214 && f < 240 ? 0.25 : blinkAt(f, 1)} look={[0, 14]} lean={-12} armR={55} elbowR={70} holdR={Phone} tilt={f > 214 ? 10 : 0} />
    </>
  ) },
  // 3 · outside are the hard things: speaking in public, starting something new, being wrong — each pops out of the dark
  { from: 265, to: 404, bg: "#0c0a12", render: (f) => {
    const k = eio(ramp(f, 265, 400));
    return (
      <>
        <Cam pos={[lerp(0, 0.5, k), lerp(2.2, 3.6, k), lerp(4.5, 7.5, k)]} target={[lerp(0, 0.2, k), 0.8, lerp(0, -1.5, k)]} fov={46} />
        <World f={f} r={1.6} warm={0.6} show={[1, 1, 1]} />
        <Beanbag p={[0, 0.2, -0.15]} />
        <Fig y={-0.2} z={0.0} sit coat={TEAL} mood="worried" blink={blinkAt(f, 1)} look={[f < 330 ? 14 : f < 360 ? -14 : 4, -4]} lean={-6} armR={55} elbowR={70} holdR={Phone} />
      </>
    );
  } },
  // 4 · you take a step. Everything shakes: you stand and put one foot over the edge; camera shake, a red pulse
  { from: 404, to: 487, bg: "#0c0a12", render: (f) => {
    const st = eio(ramp(f, 407, 428));
    const shake = f > 450 && f < 475 ? Math.sin(f * 2.3) * 0.05 : 0;
    return (
      <>
        <Cam pos={[3.4 + shake, 1.9 + shake * 0.6, 5.2]} target={[1.2, 0.9, 0.2]} fov={44} />
        <World f={f} r={1.6} warm={0.6} red={f > 450 && f < 480 ? 0.5 + 0.5 * Math.sin(f * 0.8) : 0} show={[1, 1, 1]} />
        <Fig x={lerp(0.4, 1.75, st)} z={0.3} yaw={Math.PI / 2} coat={TEAL} mood={f > 450 ? "surprised" : "worried"} blink={blinkAt(f, 1)} walk={st > 0 && st < 1 ? f * 0.35 : 0} look={[0, -4]} />
      </>
    );
  } },
  // 5 · you take another. And something changes: second step; the light warms and the ring starts to grow
  { from: 487, to: 565, bg: "#0c0a12", render: (f) => {
    const st = eio(ramp(f, 489, 505));
    const r = lerp(1.6, 2.4, eout(ramp(f, 525, 562)));
    return (
      <>
        <Cam pos={[2.6, 1.9, 5.8]} target={[1.9, 1.0, 0]} fov={44} />
        <World f={f} r={r} warm={lerp(0.6, 1, ramp(f, 520, 545))} show={[1, 1, 1]} />
        <Fig x={lerp(1.75, 2.4, st)} z={0.3} yaw={Math.PI / 2} coat={TEAL} mood={f > 525 ? "happy" : "worried"} blink={blinkAt(f, 1)} walk={st > 0 && st < 1 ? f * 0.35 : 0} look={[0, -4]} />
      </>
    );
  } },
  // 6 · when you look back, the circle has grown; what scared you is yours now: crane up — the ring holds the mic, the door, the papers; you at the mic
  { from: 565, to: 726, bg: "#0c0a12", render: (f) => {
    const r = lerp(2.4, 4.6, eout(ramp(f, 600, 650)));
    const k = eio(ramp(f, 565, 720));
    const walk = eio(ramp(f, 640, 680));
    return (
      <>
        <Cam pos={[lerp(4, 1.5, k), lerp(2, 6.0, k), lerp(4, 6.5, k)]} target={[lerp(2, 1.8, k), 0.6, lerp(0, -0.8, k)]} fov={50} />
        <World f={f} r={r} warm={1} show={[1, 1, 1]} />
        <Beanbag p={[0, 0.2, -0.15]} />
        <Fig x={lerp(2.4, MIC[0] - 0.1, walk)} z={lerp(0.3, MIC[2] + 0.5, walk)} yaw={f < 600 ? -Math.PI / 2 : lerp(Math.PI / 2, Math.PI, walk)} coat={TEAL} mood="happy" blink={blinkAt(f, 1)} walk={walk > 0 && walk < 1 ? f * 0.35 : 0}
          armR={f > 685 ? 150 : 10} look={[0, -6]} />
      </>
    );
  } },
  // 7 · so… what will be your first step outside? Close-up at the new edge: you hold a hand out to the viewer
  { from: 726, to: 99999, bg: "#0c0a12", render: (f) => {
    const up = eout(ramp(f, 760, 780));
    return (
      <>
        <Cam pos={[0.1, 1.55, lerp(2.4, 2.0, ramp(f, 726, 920))]} target={[0, 1.35, 0]} fov={38} />
        <World f={f} r={1.2} warm={1} />
        <Fig coat={TEAL} mood={f > 760 ? "happy" : "neutral"} blink={blinkAt(f, 1)} look={[0, 0]} armR={lerp(8, 85, up)} elbowR={lerp(0, 5, up)} spreadR={lerp(8, -12, up)} />
      </>
    );
  } },
];

export const ZonaDeConfortFilm: React.FC = () => <Film3D slug="zona-de-confort" total={FILM_FRAMES} voiceEnd={VOICE_END} words={WORDS} chunks={CHUNKS} sfx={SFX} shots={SHOTS} />;

// thumbnail: you stepping out of the glowing ring into the dark, mic and door waiting, "SAL DE AQUÍ"
export const ZonaDeConfortThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0c0a12" }}>
    <ThreeCanvas width={2560} height={1440} shadows camera={{ fov: 40 }}>
      <color attach="background" args={["#0c0a12"]} />
      <Cam pos={[0.8, 2.6, 6.2]} target={[0.6, 0.9, -0.6]} fov={46} />
      <World f={400} r={1.6} warm={1} show={[1, 1, 1]} />
      <Beanbag p={[-0.4, 0.2, -0.2]} />
      <Fig x={1.75} z={0.3} yaw={Math.PI / 2.5} coat={TEAL} mood="worried" walk={1.2} look={[0, -4]} />
    </ThreeCanvas>
    <div style={{ position: "absolute", left: 0, top: 60, width: 2560, textAlign: "center", fontFamily: CAPTION_FONT, fontWeight: 800, fontSize: 230, color: "#ffcf5a", WebkitTextStroke: `22px ${INK}`, paintOrder: "stroke fill", transform: "rotate(-2deg)" }}>SAL DE AQUÍ</div>
  </AbsoluteFill>
);
