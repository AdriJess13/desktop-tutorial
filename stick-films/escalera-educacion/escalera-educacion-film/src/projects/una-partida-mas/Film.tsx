import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, eio, eout, Figure, FigureProps, Glint, INK, keys, lerp, mix, pop, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt } from "./kit";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "Una partida más" (16:9, Spanish): gaming until 3 a.m., acted out. Same cast: you (teal + tuft).
// "Just one more": you hold up one finger, controller in hand, the screen lighting your face. Win (gold burst), again, lose (red flash),
// again. The wall clock races to three; the moon is high. Next day in class your head droops. The game is not the problem: it has no
// ending — a token runs round an endless loop — but you need one: a finish flag pops up. Set a time: an alarm rings; you switch the
// screen off and stretch. You end holding the controller out to the viewer; faint puppet strings appear from the screen. Story only.
// Narration: ElevenLabs eleven_v4, voice Brian, +15 frames.
// Key frames: "Una partida más" f17–37 · "Solo una" f61–70 · "Ganas" f97 · "Otra" f125 · "Pierdes" f154 · "Otra más" f188 ·
// "reloj" f241 · "tres de la mañana" f281–293 · "clase" f365 · "cierran" f413 · "El juego" f442 · "no tiene final" f524–536 ·
// "necesitas uno" f583–601 · "Ponle hora" f625–634 · "apágalo" f689 · "Entonces" f727 · "juego contigo" f843–850.
export const FILM_FRAMES = VOICE_END + 100;

const SFX: Sfx[] = [
  [17, "sfx_whoosh", 0.12], [97, "sfx_coin", 0.35], [125, "sfx_hand", 0.25], [154, "sfx_reveal_hit", 0.25], [188, "sfx_hand", 0.25],
  [226, "sfx_clock_fast", 0.4], [281, "sfx_clock_tick", 0.4], [365, "sfx_chalk", 0.3], [413, "sfx_breath", 0.4], [524, "sfx_whoosh", 0.12],
  [583, "sfx_heart_chime", 0.3], [625, "sfx_phone_buzz", 0.45], [689, "sfx_phone_down", 0.4], [843, "sfx_reveal_hit", 0.15],
];

const TEAL = "#1fae9c", WARM = "#ffcf7a", PAPER = "#f6f1e6", SCREEN = "#7fb6ff", GOLD = "#ffcf5a", RED = "#e5674a";
const GROUND = 1230;
const COATS = ["#6f8fb5", "#9a6b8a", "#5d8c74"];

const hand = (F: number, a = 7) =>
  `translate(${Math.sin(F * 0.051) * a + Math.sin(F * 0.131 + 1) * a * 0.4} ${Math.cos(F * 0.043) * a * 0.6 + Math.sin(F * 0.097) * a * 0.3}) rotate(${Math.sin(F * 0.031) * 0.25} ${VW / 2} ${VH / 2})`;
const Scaled: React.FC<{ k: number; cx: number; cy: number; children: React.ReactNode }> = ({ k, cx, cy, children }) => (
  <g transform={`translate(${VW / 2} ${VH / 2}) scale(${k}) translate(${-cx} ${-cy})`}>{children}</g>
);
const You: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={TEAL} hair="tuft" />;

// ---------- props ----------
const Pad = <g transform="translate(0 -10)"><path d="M -60,-20 C -80,-20 -90,30 -70,40 C -55,48 -40,20 -20,20 L 20,20 C 40,20 55,48 70,40 C 90,30 80,-20 60,-20 Z" fill="#2a2f3c" stroke={INK} strokeWidth={6} /><circle cx={-35} cy={0} r={8} fill="#7fd6c8" /><circle cx={38} cy={-4} r={7} fill={RED} /><circle cx={52} cy={8} r={7} fill={GOLD} /></g>;
// the monitor/TV; `mode`: 0 play, 1 win flash, -1 lose flash; `off` 0..1
const Screen: React.FC<{ x: number; y: number; w?: number; h?: number; f: number; win?: number; lose?: number; off?: number }> = ({ x, y, w = 760, h = 440, f, win = 0, lose = 0, off = 0 }) => (
  <g>
    <rect x={x - w / 2 - 20} y={y - h / 2 - 20} width={w + 40} height={h + 40} rx={14} fill="#16161d" stroke={INK} strokeWidth={8} />
    <clipPath id={`scr${x}`}><rect x={x - w / 2} y={y - h / 2} width={w} height={h} /></clipPath>
    <g clipPath={`url(#scr${x})`}>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} fill={mix(mix("#1c2a5a", "#7a5a20", win), "#5a1c1c", lose)} />
      {Array.from({ length: 6 }, (_, k) => <rect key={k} x={x - w / 2 + ((k * 180 - f * 9) % (w + 200) + w + 200) % (w + 200) - 100} y={y + h / 2 - 90 - (k % 3) * 50} width={90} height={20} rx={4} fill="#3d5aa8" />)}
      <circle cx={x - 120 + Math.sin(f * 0.2) * 60} cy={y + 40 - Math.abs(Math.sin(f * 0.25)) * 120} r={30} fill="#7fd6c8" stroke={INK} strokeWidth={5} />
      <rect x={x + 120 + Math.cos(f * 0.17) * 50} y={y + 10} width={60} height={60} rx={8} fill={RED} stroke={INK} strokeWidth={5} />
      {win > 0.01 && Array.from({ length: 12 }, (_, k) => <line key={k} x1={x} y1={y} x2={x + Math.cos(k * 0.52) * 400 * win} y2={y + Math.sin(k * 0.52) * 400 * win} stroke={GOLD} strokeWidth={10} opacity={1 - win * 0.6} />)}
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} fill="#05070d" opacity={off} />
    </g>
    <path d={`M ${x - 40},${y + h / 2 + 20} L ${x - 70},${y + h / 2 + 90} L ${x + 70},${y + h / 2 + 90} L ${x + 40},${y + h / 2 + 20} Z`} fill="#16161d" stroke={INK} strokeWidth={6} />
  </g>
);
const Clock: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={66} fill={PAPER} stroke={INK} strokeWidth={7} />
    {Array.from({ length: 12 }, (_, k) => <line key={k} x1={0} y1={-54} x2={0} y2={-46} stroke={INK} strokeWidth={k % 3 ? 3 : 6} transform={`rotate(${k * 30})`} />)}
    <line x1={0} y1={0} x2={0} y2={-30} stroke={INK} strokeWidth={8} strokeLinecap="round" transform={`rotate(${t * 30})`} />
    <line x1={0} y1={0} x2={0} y2={-46} stroke={INK} strokeWidth={5} strokeLinecap="round" transform={`rotate(${t * 360})`} />
    <circle r={6} fill={INK} />
  </g>
);
// your dark room lit by the screen; clock on the wall shows hour `t`; moon height by `late`
const Room: React.FC<{ f: number; t: number; glow?: number; late?: number; calm?: number; off?: number; win?: number; lose?: number }> = ({ f, t, glow = 1, late = 0, calm = 0, off = 0, win = 0, lose = 0 }) => (
  <g>
    <rect width={VW} height={VH} fill={mix("#15131e", "#2c2433", calm)} />
    {Array.from({ length: 14 }, (_, k) => <line key={k} x1={k * 190 + 40} y1={0} x2={k * 190 + 40} y2={VH} stroke="#1b1826" strokeWidth={10} />)}
    <rect x={160} y={220} width={420} height={340} fill="#101428" stroke={INK} strokeWidth={12} />
    <circle cx={370} cy={500 - late * 220} r={34} fill="#e8e6d6" />
    <path d="M 370,220 L 370,560 M 160,390 L 580,390" stroke={INK} strokeWidth={9} />
    <Clock x={900} y={260} t={t} />
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#12101a" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <rect x={1500} y={GROUND - 260} width={700} height={30} rx={6} fill="#4a3c33" stroke={INK} strokeWidth={7} />
    <Screen x={1850} y={GROUND - 560} w={620} h={360} f={f} off={off} win={win} lose={lose} />
    <circle cx={1700} cy={GROUND - 450} r={900} fill="url(#screenPool)" opacity={glow * (1 - off)} style={{ mixBlendMode: "screen" }} />
    {calm > 0 && <circle cx={900} cy={600} r={900} fill="url(#warmPool)" opacity={calm} style={{ mixBlendMode: "screen" }} />}
  </g>
);

const SHOTS: ShotDef[] = [
  // 1 · one more game. Just one: you on the floor in front of the screen, controller in hand, holding up one finger
  { from: 0, to: 95, z0: 1.02, z1: 1.08, fx: 1400, fy: 760, render: (f) => (
    <g transform={hand(f)}>
      <Room f={f} t={10.5} late={0.2} />
      <You x={1100} y={GROUND} s={1.4} facing={1} blink={blinkAt(f, 1)} mood="happy" look={[14, -6]} armR={60} elbowR={-60} holdR={Pad}
        armL={f > 58 ? 160 : 60} elbowL={f > 58 ? 0 : -60} />
    </g>
  ) },
  // 2 · close-up on the screen: win (gold burst) — again — lose (red flash) — again; your face lit blue in the foreground
  { from: 95, to: 222, z0: 1.03, z1: 1.08, fx: 1280, fy: 640, render: (f) => {
    const F = f + 95;
    const win = F > 97 && F < 125 ? 1 - ramp(F, 97, 122) : 0;
    const lose = F > 154 && F < 185 ? 1 - ramp(F, 154, 182) : 0;
    return (
      <g transform={hand(F, 5)}>
        <rect width={VW} height={VH} fill="#0e0d16" />
        <Screen x={1500} y={600} w={1500} h={820} f={F * 1.6} win={win} lose={lose} />
        <circle cx={800} cy={1100} r={800} fill="url(#screenPool)" opacity={0.9} style={{ mixBlendMode: "screen" }} />
        <You x={620} y={2050} s={3.0} facing={1} blink={blinkAt(F, 1)} mood={lose > 0.3 ? "surprised" : win > 0.3 ? "happy" : "neutral"} look={[16, -10]} armR={60} elbowR={-60} holdR={Pad} />
      </g>
    );
  } },
  // 3 · you look at the clock: three in the morning — hands race, the moon climbs, you yawn
  { from: 222, to: 322, z0: 1.0, z1: 1.06, fx: 1100, fy: 600, render: (f) => {
    const F = f + 222;
    const t = lerp(11, 15, eio(ramp(F, 226, 285)));
    return (
      <g transform={hand(F, 4)}>
        <Room f={F} t={t} late={ramp(F, 226, 290)} />
        <You x={1100} y={GROUND} s={1.4} facing={F > 230 && F < 300 ? -1 : 1} blink={F > 295 ? 0.3 : blinkAt(F, 1)} mood={F > 285 ? "surprised" : "neutral"} look={F > 230 && F < 300 ? [-12, -14] : [14, -6]}
          armR={60} elbowR={-60} holdR={Pad} sweat={F > 290 ? 0.6 : 0} />
        <Glint x={900} y={260} t={ramp(F, 286, 300)} r={60} />
      </g>
    );
  } },
  // 4 · the next day in class, your eyes close: your head droops over the desk, the teacher writes on the board
  { from: 322, to: 440, z0: 1.02, z1: 1.08, fx: 1280, fy: 760, render: (f) => {
    const F = f + 322;
    const nod = Math.max(0, Math.sin((F - 380) * 0.12)) * ramp(F, 380, 400);
    return (
      <g transform={hand(F)}>
        <rect width={VW} height={VH} fill="#2b3350" />
        {Array.from({ length: 27 }, (_, k) => <line key={k} x1={k * 96 + 12} y1={0} x2={k * 96 + 12} y2={GROUND} stroke="#303a5a" strokeWidth={6} />)}
        <rect x={1500} y={220} width={900} height={400} rx={8} fill="#2f4a3e" stroke={INK} strokeWidth={12} />
        {F > 365 && <path d={`M 1580,320 l ${Math.min(500, (F - 365) * 12)},0 M 1580,420 l ${Math.max(0, Math.min(380, (F - 395) * 12))},0`} stroke={PAPER} strokeWidth={10} strokeLinecap="round" />}
        <rect y={GROUND} width={VW} height={VH - GROUND} fill="#1a1f30" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
        <Figure x={2200} y={GROUND} s={1.4} facing={-1} coat="#8a7a5c" hair="bun" hairColor="#3b2a22" mood="neutral" blink={blinkAt(F, 4)} look={[-8, 0]} armR={F > 365 ? 140 : 20} elbowR={0} />
        <rect x={700} y={GROUND - 300} width={620} height={26} rx={6} fill="#6b5442" stroke={INK} strokeWidth={6} />
        <path d={`M 730,${GROUND - 274} L 730,${GROUND} M 1290,${GROUND - 274} L 1290,${GROUND}`} stroke={INK} strokeWidth={10} />
        <You x={900} y={GROUND} s={1.3} facing={1} blink={F > 400 ? 0.1 : F > 370 ? 0.5 : blinkAt(F, 1)} mood="sad" look={[10, 14]} headTilt={nod * 25} bob={nod * 30} />
        {[COATS[0], COATS[1]].map((c, i) => <Figure key={i} x={i ? 1520 : 260} y={GROUND} s={1.2} facing={1} coat={c} hair={i ? "bun" : "tuft"} hairColor="#3b2a22" mood="neutral" blink={blinkAt(F, i)} look={[12, 0]} />)}
      </g>
    );
  } },
  // 5 · the game isn't the problem: it has no ending — a token runs round an endless loop — but you need one: a finish flag pops up
  { from: 440, to: 622, z0: 1.0, z1: 1.06, fx: 1280, fy: 680, render: (f) => {
    const F = f + 440;
    const a = F * 0.09;
    const flag = pop(F, 583, 12);
    return (
      <g transform={hand(F, 4)}>
        <rect width={VW} height={VH} fill="#1c1a2a" />
        <circle cx={1280} cy={640} r={800} fill="url(#screenPool)" opacity={0.6} style={{ mixBlendMode: "screen" }} />
        <ellipse cx={1280} cy={640} rx={620} ry={300} fill="none" stroke="#3d5aa8" strokeWidth={60} />
        <ellipse cx={1280} cy={640} rx={620} ry={300} fill="none" stroke={SCREEN} strokeWidth={6} strokeDasharray="30 30" strokeDashoffset={-F * 6} />
        <circle cx={1280 + Math.cos(a) * 620} cy={640 + Math.sin(a) * 300} r={40} fill="#7fd6c8" stroke={INK} strokeWidth={6} />
        {F > 500 && Array.from({ length: 3 }, (_, k) => <path key={k} transform={`translate(${1280 + Math.cos(a - 0.4 - k * 0.3) * 620} ${640 + Math.sin(a - 0.4 - k * 0.3) * 300}) rotate(${(a - 0.4 - k * 0.3) * 57 + 90})`} d="M -16,-10 L 0,10 L 16,-10" fill="none" stroke={SCREEN} strokeWidth={6} opacity={0.6 - k * 0.2} />)}
        <You x={1280} y={GROUND + 60} s={1.3} facing={1} blink={blinkAt(F, 1)} mood={F > 583 ? "happy" : "neutral"} look={[F > 583 ? 14 : 0, -10]} />
        {flag > 0.01 && (
          <g transform={`translate(1900 ${GROUND - 40}) scale(${flag})`}>
            <line x1={0} y1={0} x2={0} y2={-360} stroke={INK} strokeWidth={12} strokeLinecap="round" />
            <g transform={`skewY(${Math.sin(F * 0.2) * 4})`}>
              {Array.from({ length: 12 }, (_, k) => <rect key={k} x={6 + (k % 4) * 50} y={-360 + Math.floor(k / 4) * 50} width={50} height={50} fill={(k + Math.floor(k / 4)) % 2 ? INK : PAPER} />)}
              <rect x={6} y={-360} width={200} height={150} fill="none" stroke={INK} strokeWidth={6} />
            </g>
          </g>
        )}
        <Glint x={2000} y={GROUND - 380} t={ramp(F, 590, 610)} r={70} />
      </g>
    );
  } },
  // 6 · set a time. And when it comes, switch it off: an alarm rings on the phone; you press power, the screen goes dark, you stretch
  { from: 622, to: 725, z0: 1.02, z1: 1.07, fx: 1400, fy: 760, render: (f) => {
    const F = f + 622;
    const ring = F > 625 && F < 670;
    const off = eout(ramp(F, 689, 700));
    const shake = ring ? Math.sin(F * 2.5) * 10 : 0;
    return (
      <g transform={hand(F)}>
        <Room f={F} t={21.9} late={0.3} calm={ramp(F, 692, 720)} off={off} />
        <g transform={`translate(${1560 + shake} ${GROUND - 300}) rotate(${shake})`}>
          <rect x={-40} y={-70} width={80} height={140} rx={14} fill="#1c1d26" stroke={INK} strokeWidth={6} />
          <rect x={-30} y={-58} width={60} height={116} rx={6} fill={ring ? "#ffd166" : "#2b3550"} />
          {ring && <circle r={20} fill="none" stroke={INK} strokeWidth={5} />}
        </g>
        {ring && [0, 1].map((k) => <path key={k} d={`M ${1500 - k * 30},${GROUND - 380 - k * 20} q -20,30 0,60 M ${1620 + k * 30},${GROUND - 380 - k * 20} q 20,30 0,60`} fill="none" stroke={GOLD} strokeWidth={6} opacity={0.6 + 0.4 * Math.sin(F + k)} />)}
        <You x={1150} y={GROUND} s={1.4} facing={1} blink={blinkAt(F, 1)} mood={F > 695 ? "happy" : "neutral"} look={[14, -6]}
          armR={keys(F, [[640, 60], [675, 100], [692, 100], [705, 170]])} elbowR={F > 700 ? 0 : -30} armL={F > 700 ? -170 : 60} elbowL={F > 700 ? 0 : -60}
          holdR={F < 640 ? Pad : undefined} />
      </g>
    );
  } },
  // 7 · so… who's playing whom? Close-up: you hold the controller out to the viewer; faint puppet strings drop from the screen
  { from: 725, to: FILM_FRAMES, z0: 1.02, z1: 1.08, fx: 1280, fy: 640, render: (f) => {
    const F = f + 725;
    const up = eout(ramp(F, 760, 776));
    const strings = ramp(F, 838, 856);
    const hx = 1250 + 130, hy = 1660 - 560;
    return (
      <g transform={hand(F, 5)}>
        <rect width={VW} height={VH} fill="#15131e" />
        <Screen x={1900} y={420} w={900} h={500} f={F} />
        <circle cx={1500} cy={700} r={900} fill="url(#screenPool)" opacity={0.8} style={{ mixBlendMode: "screen" }} />
        <You x={1100} y={1660} s={2.6} facing={1} blink={blinkAt(F, 1)} mood={F < 830 ? "neutral" : "worried"} look={F < 800 ? [0, 0] : [14, -12]}
          armR={lerp(40, 80, up)} elbowR={lerp(-60, -20, up)} holdR={<g transform={`scale(${1 + up * 0.6})`}>{Pad}</g>} />
        {strings > 0.01 && [[-120, 600], [130, 640], [0, 300]].map(([dx, y2], k) => (
          <line key={k} x1={1700 + k * 120} y1={680} x2={1100 + dx} y2={lerp(680, y2 + 300, strings)} stroke={PAPER} strokeWidth={4} opacity={strings * 0.7} strokeDasharray="10 8" />
        ))}
      </g>
    );
  } },
];

export const UnaPartidaMasFilm: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, FILM_FRAMES - 18, FILM_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#15131e" }}>
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/una-partida-mas/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={FILM_FRAMES} amb="amb_room_tone" ambVol={0.5} sfx={SFX} />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <radialGradient id="screenPool"><stop offset="0" stopColor={SCREEN} stopOpacity="0.3" /><stop offset="1" stopColor={SCREEN} stopOpacity="0" /></radialGradient>
          <radialGradient id="warmPool"><stop offset="0" stopColor={WARM} stopOpacity="0.35" /><stop offset="1" stopColor={WARM} stopOpacity="0" /></radialGradient>
          <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stopColor="#05070d" stopOpacity="0" /><stop offset="1" stopColor="#05070d" stopOpacity="0.6" /></radialGradient>
        </defs>
      </svg>
      <Shots f={f} shots={SHOTS} />
      <svg width={VW} height={VH} style={{ position: "absolute", inset: 0 }}><rect width={VW} height={VH} fill="url(#vig)" /></svg>
      <Captions f={f} words={WORDS} chunks={CHUNKS} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fade }} />
    </AbsoluteFill>
  );
};
