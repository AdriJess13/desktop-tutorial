import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CAPTION_FONT, INK, Sfx } from "../mariposas/kit";
import { blinkAt, Cam, eio, eout, Fig, FigProps, keys, lerp, ramp } from "../_3d/kit3d";
import { Box } from "../_3d/props3d";
import { Film3D, Shot3D } from "../_3d/shell";
import { Bars, Fedora, Hall, MoneyStack, Rain, Sirens, Street, StreetLamp, Suitcase, Table, Chair, GOLD } from "../_3d/mafia";
import { Chandelier, Eiffel, Kepi } from "../_3d/paris";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "La torre vendida" (9:16, 3D noir, Spanish): a TRUE story kept to verified facts. In 1925 con man Victor Lustig posed as a French
// government official, gathered scrap-metal dealers in a luxury Paris hotel (the Hôtel de Crillon), told them in confidence the Eiffel
// Tower would be dismantled, and "sold" it for scrap to André Poisson, who paid and never reported it out of embarrassment. Lustig
// returned months later to repeat the con; this time a dealer went to the police and he fled. In 1935 he was arrested for counterfeiting
// and sent to Alcatraz (died 1947). Sources: Smithsonian Magazine, Mental Floss, Tour Eiffel official site, The Mob Museum, Wikipedia.
// Stylised stick-figure re-telling, not likenesses. Narration: Chatterbox "voz 5" (intrigue settings), tempo 1.06.
// Key frames: "Historia real" 22 · "vendió la Torre Eiffel" 148–215 · "París, 1925" 220–300 · "elegante" 329 · "funcionario" 397 ·
// "Reúne… chatarreros" 441–500 · "hotel de lujo" 516–560 · "secreto" 586 · "torre" 604 · "desmontar" 628 · "la vende" 663–700 ·
// "chatarra" 715 · "comprador paga" 757–791 · "desaparece" 847 · "nunca lo denuncia" 905–945 · "vergüenza" 961 · "Meses después" 991–1050 ·
// "vuelve a intentarlo" 1053–1100 · "policía" 1166 · "Victor Lustig" 1217–1255 · "Alcatraz" 1327 · "Ningún engaño dura para siempre" 1368–1425.
export const FILM_FRAMES = VOICE_END + 60;
const LUSTIG = "#2a3552", POISSON = "#7a5a3a";
const DEALERS = ["#5a5a4a", "#4a3a3a", "#3e4a52"];

const SFX: Sfx[] = [
  [22, "sfx_reveal_hit", 0.3], [189, "sfx_heart_chime", 0.3], [220, "sfx_whoosh", 0.15], [397, "sfx_unfold", 0.4], [441, "sfx_whoosh", 0.15],
  [586, "sfx_breath", 0.3], [628, "sfx_reveal_hit", 0.35], [663, "sfx_hand", 0.4], [715, "sfx_paper", 0.4], [757, "sfx_zip", 0.35], [791, "sfx_cash", 0.45],
  [847, "sfx_whoosh", 0.3], [961, "sfx_breath", 0.35], [1008, "sfx_clock_fast", 0.3], [1166, "sfx_reveal_hit", 0.4], [1327, "sfx_phone_down", 0.45],
  [1412, "sfx_heart_chime", 0.3],
];

const Lustig: React.FC<Omit<FigProps, "coat">> = (p) => <Fig s={1.06} {...p} coat={LUSTIG} tie="#b3262e" hat={<Fedora c="#5a5a62" band="#111" />} />;
const Poisson: React.FC<Omit<FigProps, "coat">> = (p) => <Fig {...p} coat={POISSON} tie="#2a1a10" hat={<Fedora c="#4a3a2a" band="#2a1a10" />} />;
const Dealer: React.FC<Omit<FigProps, "coat"> & { k: number }> = ({ k, ...p }) => <Fig {...p} coat={DEALERS[k % 3]} tie="#111" hat={<Fedora c={k % 2 ? "#2a2a30" : "#3a3028"} band="#111" />} />;
const Cop: React.FC<Omit<FigProps, "coat">> = (p) => <Fig {...p} coat="#1c2440" tie="#c9a24a" hat={<Kepi />} />;
const Noir: React.FC<{ amb?: number }> = ({ amb = 0.3 }) => <><ambientLight intensity={amb + 0.2} /><hemisphereLight args={["#c8b48a", "#0a0810", 0.5]} /><directionalLight color="#e0c8a0" intensity={0.5} position={[3, 5, 6]} /></>;
// hotel salon: dark red walls, tall windows on the back wall with the lit tower outside
const Salon: React.FC<{ tower?: boolean; night?: number }> = ({ tower = true, night = 1 }) => (
  <group>
    <Hall wall="#4a1e22" floor="#2a1a14" w={12} d={12} />
    {[-2.4, 2.4].map((x, i) => <group key={i}>
      <mesh position={[x, 2.2, -5.98]}><planeGeometry args={[1.6, 2.8]} /><meshBasicMaterial color={night > 0.5 ? "#0e1424" : "#8aa0c0"} /></mesh>
      <Box p={[x, 2.2, -5.95]} s={[0.06, 2.8, 0.05]} c="#c9a24a" outline={false} /><Box p={[x, 2.2, -5.95]} s={[1.6, 0.06, 0.05]} c="#c9a24a" outline={false} />
    </group>)}
    {tower && <Eiffel p={[2.4, 0.3, -9]} s={0.7} lit={night} />}
  </group>
);
const TowerModel: React.FC<{ p: [number, number, number]; drop?: number }> = ({ p, drop = 0 }) => (
  <group position={p} scale={[0.12, 0.12 * (1 - 0.7 * drop), 0.12]} rotation={[0, 0, drop * 0.25]}><Eiffel lit={1 - drop * 0.7} /></group>
);

const SHOTS: Shot3D[] = [
  // 1 · a true story… the man who sold the Eiffel Tower: night, fog and rain, slow crane up the glowing tower
  { from: 0, to: 215, bg: "#07060a", render: (f) => (
    <>
      <Cam pos={[lerp(2.5, 1.2, eio(ramp(f, 0, 215))), lerp(1.2, 3.2, eio(ramp(f, 0, 215))), lerp(11, 8.5, eio(ramp(f, 0, 215)))]} target={[0, lerp(2.0, 3.0, eio(ramp(f, 0, 215))), 0]} fov={46} />
      <ambientLight intensity={0.2} /><fog attach="fog" args={["#07060a", 7, 22]} />
      <Street /><Eiffel s={1.25} lit={ramp(f, 140, 190) * 0.7 + 0.3} />
      <StreetLamp p={[-2.6, 0, 3.2]} /><StreetLamp p={[2.8, 0, 2.6]} />
      <Rain f={f} />
    </>
  ) },
  // 2 · Paris, 1925: rainy street, the tower behind; an elegant man walks into the lamplight
  { from: 215, to: 300, bg: "#07060a", render: (f) => {
    const x = lerp(-2.2, 0, eout(ramp(f, 215, 285)));
    return (
      <>
        <Cam pos={[0.4, 1.3, 4.8]} target={[0, 1.6, 0]} fov={46} />
        <Noir amb={0.1} /><fog attach="fog" args={["#07060a", 6, 20]} /><Street /><Eiffel p={[2.4, 0, -9]} s={1.1} lit={0.8} />
        <StreetLamp p={[0.6, 0, -1.2]} />
        <Lustig x={x} z={0} yaw={f < 285 ? Math.PI / 2 - 0.3 : 0} walk={f < 285 ? f * 0.3 : 0} blink={blinkAt(f, 1)} mood="sly" look={[0, 0]} />
        <Rain f={f} />
      </>
    );
  } },
  // 3 · he poses as a government official: close on him, he straightens his tie and shows an official paper with a red seal
  { from: 300, to: 436, bg: "#0a0808", render: (f) => {
    const show = eout(ramp(f, 385, 405));
    return (
      <>
        <Cam pos={[0.3, 1.7, lerp(2.6, 2.1, ramp(f, 300, 436))]} target={[0, 1.55, 0]} fov={40} />
        <Noir amb={0.2} /><Hall wall="#2e2418" floor="#1d1610" w={8} d={8} />
        <spotLight position={[1.2, 3.5, 2]} target-position={[0, 1.4, 0]} color="#ffd9a0" intensity={14} distance={8} angle={0.5} penumbra={0.6} castShadow />
        <Lustig blink={blinkAt(f, 1)} mood={f > 397 ? "sly" : "neutral"} look={[0, 2]}
          armL={keys(f, [[320, 10], [335, 140], [365, 140], [375, 10]])} elbowL={keys(f, [[320, 0], [335, 80], [365, 80], [375, 0]])}
          armR={lerp(10, 80, show)} elbowR={-20 * show}
          holdR={show > 0.05 ? <group position={[0, -0.02, 0.1]} rotation={[-0.2, 0, 0]} scale={show}>
            <Box p={[0, 0.12, 0]} s={[0.3, 0.4, 0.01]} c="#efe6cf" outline={false} rough={0.9} />
            <mesh position={[0.07, 0.0, 0.01]}><circleGeometry args={[0.045, 20]} /><meshBasicMaterial color="#b3262e" /></mesh>
            {[0.25, 0.2, 0.15].map((y, i) => <Box key={i} p={[0, y, 0.008]} s={[0.22, 0.012, 0.002]} c="#5a4a3a" outline={false} />)}
          </group> : undefined} />
      </>
    );
  } },
  // 4 · he gathers several scrap dealers in a luxury hotel: chandelier-lit salon, dealers seated around a long table
  { from: 436, to: 558, bg: "#120808", render: (f) => (
    <>
      <Cam pos={[lerp(-0.2, -0.6, ramp(f, 436, 558)), 3.0, lerp(5.6, 5.0, ramp(f, 436, 558))]} target={[-0.6, 1.0, -0.6]} fov={48} />
      <Noir amb={0.15} /><Salon /><Chandelier p={[0, 3.0, -0.6]} i={0.4 + 0.6 * ramp(f, 510, 530)} />
      <Table p={[0, 0, -0.6]} w={2.6} d={1.1} cloth="#e8e0cc" />
      {[[-0.85, -1.45, 0], [0.85, -1.45, 0], [-0.85, 0.25, Math.PI], [0.85, 0.25, Math.PI]].map(([x, z, yw], i) => (
        <group key={i}><Chair p={[x, 0, z + (yw ? 0.25 : -0.25)]} yaw={yw} c="#5a2a2a" />
          <Dealer k={i} x={x} z={z} y={-0.3} yaw={yw} sit blink={blinkAt(f, 3 + i)} mood="neutral" look={[0, 6]} armL={60} armR={60} elbowL={-40} elbowR={-40} /></group>
      ))}
      <Lustig x={-1.75} z={-0.6} yaw={Math.PI / 2} blink={blinkAt(f, 1)} mood="sly" look={[0, 4]} armR={f > 475 ? 40 : 10} />
    </>
  ) },
  // 5 · he tells them a secret: the tower will be taken down — he leans in, finger to lips; a little tower model on the table sags
  { from: 558, to: 652, bg: "#120808", render: (f) => (
    <>
      <Cam pos={[0.3, 2.1, 2.5]} target={[-0.3, 1.25, -0.8]} fov={44} />
      <Noir amb={0.15} /><Salon /><Chandelier p={[0, 3.0, -0.6]} />
      <Table p={[0, 0, -0.6]} w={2.6} d={1.1} cloth="#e8e0cc" />
      <TowerModel p={[0.1, 0.81, -0.6]} drop={eout(ramp(f, 628, 645))} />
      <Lustig x={-0.9} z={-1.45} lean={14} blink={blinkAt(f, 1)} mood="sly" look={[8, 10]} armR={keys(f, [[566, 10], [580, 150], [598, 150], [606, 60]])} elbowR={keys(f, [[566, 0], [580, 120], [598, 120], [606, -20]])} />
      {[[0.9, -1.45], [0.6, 0.3]].map(([x, z], i) => <Dealer key={i} k={i} x={x} z={z} y={-0.3} yaw={z > 0 ? Math.PI : 0} sit blink={blinkAt(f, 5 + i)} mood={f > 628 ? "surprised" : "neutral"} look={[-10, 8]} lean={f > 600 ? 10 : 0} armL={60} armR={60} elbowL={-40} elbowR={-40} />)}
    </>
  ) },
  // 6 · and he sells it… as scrap: handshake across the table with the buyer; a contract slides between them
  { from: 652, to: 740, bg: "#120808", render: (f) => {
    const shake = f > 663 && f < 705 ? Math.sin(f * 0.6) * 8 : 0;
    return (
      <>
        <Cam pos={[0, 1.6, 3.8]} target={[0, 1.3, -0.2]} fov={42} />
        <Noir amb={0.15} /><Salon /><Chandelier p={[0, 3.0, -0.4]} />
        <Lustig x={-0.42} z={0} yaw={Math.PI / 2 - 0.25} blink={blinkAt(f, 1)} mood="sly" look={[6, 0]} armR={lerp(10, 75, eout(ramp(f, 655, 668))) + shake} elbowR={-10} />
        <Poisson x={0.42} z={0} yaw={-Math.PI / 2 + 0.25} blink={blinkAt(f, 2)} mood="happy" look={[-6, 0]} armL={lerp(10, 75, eout(ramp(f, 655, 668))) + shake} elbowL={-10} />
        {f > 706 && <Box p={[0, lerp(1.6, 1.15, eout(ramp(f, 706, 720))), 0.35]} s={[0.3, 0.006, 0.4]} c="#efe6cf" outline={false} rot={[0.5, 0, 0]} />}
      </>
    );
  } },
  // 7 · the buyer pays — and the man disappears: suitcase of money opens; then Lustig slips away into the dark, leaving an empty spot
  { from: 740, to: 878, bg: "#120808", render: (f) => {
    const gone = eio(ramp(f, 833, 870));
    return (
      <>
        <Cam pos={[-0.2, 2.2, 3.4]} target={[-0.3, 1.0, -0.6]} fov={46} />
        <Noir amb={0.12} /><Salon /><Chandelier p={[0, 3.0, -0.6]} i={0.8} />
        <Table p={[0, 0, -0.6]} w={2.6} d={1.1} cloth="#e8e0cc" />
        <Suitcase p={[0, 0.81, -0.4]} open={eout(ramp(f, 757, 780))} fill="money" />
        <Poisson x={0.9} z={0.15} yaw={Math.PI - 0.5} blink={blinkAt(f, 2)} mood={f > 860 ? "surprised" : "happy"} look={[-10, 8]} armR={f < 800 ? 50 : 10} />
        {gone < 0.99 && <Lustig x={lerp(-0.9, -2.8, gone)} z={lerp(-1.4, -3.5, gone)} yaw={f < 833 ? 0.4 : -2.4} walk={f > 833 ? f * 0.3 : 0} blink={blinkAt(f, 1)} mood="sly" look={[8, 6]}
          armL={f > 791 && f < 833 ? 60 : 10} holdR={f > 800 ? <group position={[0, -0.05, 0.1]} scale={0.6}><MoneyStack p={[0, 0, 0]} n={3} /></group> : undefined} armR={f > 800 ? 30 : 10} />}
      </>
    );
  } },
  // 8 · the buyer never reports it — he's ashamed: alone at the window, the tower outside, hand to his face
  { from: 878, to: 986, bg: "#0c0a10", render: (f) => (
    <>
      <Cam pos={[0.8, 1.6, lerp(2.8, 2.3, ramp(f, 878, 986))]} target={[0.2, 1.5, -1]} fov={42} />
      <ambientLight intensity={0.25} /><Salon /><spotLight position={[0, 3.2, 1.5]} target-position={[0, 1, -1]} color="#c8d4ff" intensity={16} distance={8} angle={0.6} penumbra={0.7} />
      <Suitcase p={[-0.9, 0, -0.6]} open={0} />
      <Poisson x={0} z={-1} yaw={0.15} blink={f > 955 ? 0.25 : blinkAt(f, 2)} mood="sad" look={[0, f > 955 ? 14 : 4]}
        armL={f > 955 ? 160 : keys(f, [[905, 10], [915, 30], [940, 30], [945, 10]])} elbowL={f > 955 ? 50 : 0} tilt={f > 955 ? 10 : (f > 905 && f < 945 ? Math.sin(f * 0.4) * 10 : 0)} />
    </>
  ) },
  // 9 · months later… he tries again: window light cycles day/night, then the same salon, new dealers, Lustig standing again
  { from: 986, to: 1100, bg: "#120808", render: (f) => {
    const cyc = f < 1050 ? Math.abs(Math.sin(f * 0.12)) : 0;
    return (
      <>
        <Cam pos={[lerp(2.4, 1.8, ramp(f, 986, 1100)), 2.6, lerp(5.0, 4.4, ramp(f, 986, 1100))]} target={[0, 1.0, -0.6]} fov={46} />
        <ambientLight intensity={0.25 + cyc * 0.4} /><hemisphereLight args={["#c8b48a", "#0a0810", 0.5]} /><Salon night={cyc > 0.5 ? 0 : 1} />
        <Chandelier p={[0, 3.0, -0.6]} i={f > 1050 ? 1 : 0.3} />
        <Table p={[0, 0, -0.6]} w={2.6} d={1.1} cloth="#e8e0cc" />
        {f > 1050 && [[-0.85, -1.45, 0], [0.85, -1.45, 0], [0.85, 0.25, Math.PI]].map(([x, z, yw], i) => (
          <Dealer key={i} k={i + 1} x={x} z={z} y={-0.3} yaw={yw} sit blink={blinkAt(f, 3 + i)} mood="neutral" look={[0, 6]} armL={60} armR={60} elbowL={-40} elbowR={-40} />
        ))}
        {f > 1053 && <Lustig x={-1.75} z={-0.6} yaw={Math.PI / 2} blink={blinkAt(f, 1)} mood="sly" look={[0, 4]} armR={40} />}
      </>
    );
  } },
  // 10 · but this time someone tips off the police: sirens flash through the windows, a gendarme bursts in, Lustig startles
  { from: 1100, to: 1188, bg: "#120808", render: (f) => (
    <>
      <Cam pos={[0.3, 1.7, 3.6]} target={[0, 1.3, -0.6]} fov={44} />
      <Noir amb={0.12} /><Salon /><Chandelier p={[0, 3.0, -0.6]} i={0.6} />
      {f > 1140 && <Sirens f={f} p={[0, 2.2, -4.5]} i={1.2} />}
      <Table p={[0, 0, -0.6]} w={2.6} d={1.1} cloth="#e8e0cc" />
      <Lustig x={-0.7} z={-1.4} yaw={f > 1150 ? 0.9 : 0} blink={blinkAt(f, 1)} mood={f > 1150 ? "surprised" : "sly"} look={[f > 1150 ? 12 : 0, 2]} armL={f > 1160 ? 120 : 10} armR={f > 1160 ? 120 : 30} spreadL={f > 1160 ? 30 : 0} spreadR={f > 1160 ? 30 : 0} />
      {f > 1155 && <Cop x={lerp(2.4, 0.9, eout(ramp(f, 1155, 1175)))} z={-0.2} yaw={-Math.PI / 2} walk={f < 1175 ? f * 0.4 : 0} blink={blinkAt(f, 6)} mood="neutral" look={[0, 0]} armR={f > 1170 ? 90 : 20} />}
    </>
  ) },
  // 11 · his name was Victor Lustig. Years later he ended up in Alcatraz: close-up, sly smile; then cell bars slam
  { from: 1188, to: 1360, bg: "#0a0a0c", render: (f) => {
    const bars = f > 1299;
    return (
      <>
        <Cam pos={[0.15, 1.65, lerp(2.4, 2.0, ramp(f, 1188, 1360))]} target={[0, 1.5, 0]} fov={40} />
        <ambientLight intensity={0.3} /><spotLight position={[0, 4, 1]} target-position={[0, 0.8, -0.3]} color={bars ? "#c8d0e0" : "#e0d4b8"} intensity={14} distance={8} angle={0.45} penumbra={0.6} castShadow />
        <mesh position={[0, 2, -1.2]}><planeGeometry args={[6, 5]} /><meshStandardMaterial color={bars ? "#4a4c52" : "#3a3024"} /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[8, 8]} /><meshStandardMaterial color="#2a2820" /></mesh>
        <Lustig x={0} z={-0.3} blink={blinkAt(f, 1)} mood={bars ? (f > 1330 ? "sad" : "surprised") : "sly"} look={[0, bars ? 6 : 0]} />
        {bars && <group position={[0, 0, lerp(1.0, 0.45, eout(ramp(f, 1299, 1310)))]}><Bars p={[0, 0, 0]} w={2.8} /></group>}
      </>
    );
  } },
  // 12 · no con lasts forever: back to the tower at night, still standing, slow push up to its lit top
  { from: 1360, to: 99999, bg: "#07060a", render: (f) => (
    <>
      <Cam pos={[lerp(-2.4, -1.4, eio(ramp(f, 1360, 1480))), lerp(1.6, 2.8, eio(ramp(f, 1360, 1480))), lerp(9, 7, eio(ramp(f, 1360, 1480)))]} target={[0, lerp(2.6, 3.4, eio(ramp(f, 1360, 1480))), 0]} fov={44} />
      <ambientLight intensity={0.2} /><fog attach="fog" args={["#07060a", 7, 22]} />
      <Street /><Eiffel s={1.25} lit={1} />
      <StreetLamp p={[2.6, 0, 3.0]} />
    </>
  ) },
];

// vintage grade: cool-warm sepia wash + faint film lines
const Vintage: React.FC<{ f: number }> = ({ f }) => (
  <>
    <AbsoluteFill style={{ backgroundColor: "rgba(140,100,50,0.14)", mixBlendMode: "multiply" }} />
    {Array.from({ length: 3 }, (_, i) => <div key={i} style={{ position: "absolute", top: 0, bottom: 0, left: `${(Math.sin(f * 0.7 + i * 2.3) * 0.5 + 0.5) * 100}%`, width: 2, backgroundColor: "rgba(255,240,210,0.08)" }} />)}
  </>
);

export const LaTorreVendidaFilm: React.FC = () => <Film3D slug="la-torre-vendida" total={FILM_FRAMES} voiceEnd={VOICE_END} words={WORDS} chunks={CHUNKS} sfx={SFX} shots={SHOTS} music="music_noir" amb="amb_city_night" overlay={(f) => <Vintage f={f} />} />;

export const LaTorreVendidaThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#07060a" }}>
    <ThreeCanvas width={2560} height={1440} shadows camera={{ fov: 40 }}>
      <color attach="background" args={["#07060a"]} />
      <Cam pos={[0, 1.8, 6.2]} target={[0, 1.8, 0]} fov={42} />
      <ambientLight intensity={0.35} /><fog attach="fog" args={["#07060a", 8, 22]} />
      <spotLight position={[-1.5, 4, 4]} target-position={[-1.5, 1, 2.6]} color="#e0d4b8" intensity={18} distance={9} angle={0.5} penumbra={0.5} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[20, 20]} /><meshStandardMaterial color="#14131a" roughness={0.3} metalness={0.4} /></mesh>
      <Eiffel p={[1.9, 0, -1.5]} s={0.95} lit={1} />
      <group position={[-1.5, 0, 2.6]} scale={1.15}><Lustig mood="sly" look={[8, 0]} armR={80} elbowR={-20} holdR={<group position={[0, -0.02, 0.1]}><Box p={[0, 0.12, 0]} s={[0.3, 0.4, 0.01]} c="#efe6cf" outline={false} /><mesh position={[0.07, 0, 0.01]}><circleGeometry args={[0.045, 20]} /><meshBasicMaterial color="#b3262e" /></mesh></group>} /></group>
    </ThreeCanvas>
    <AbsoluteFill style={{ backgroundColor: "rgba(140,100,50,0.14)", mixBlendMode: "multiply" }} />
    <div style={{ position: "absolute", left: 0, top: 40, width: 2560, textAlign: "center", fontFamily: CAPTION_FONT, fontWeight: 800, fontSize: 160, color: GOLD, WebkitTextStroke: `18px ${INK}`, paintOrder: "stroke fill", transform: "rotate(-2deg)" }}>VENDIÓ LA TORRE EIFFEL</div>
    <div style={{ position: "absolute", left: 0, bottom: 60, width: 2560, textAlign: "center", fontFamily: CAPTION_FONT, fontWeight: 800, fontSize: 110, color: "#ffffff", WebkitTextStroke: `12px ${INK}`, paintOrder: "stroke fill" }}>HISTORIA REAL</div>
  </AbsoluteFill>
);
