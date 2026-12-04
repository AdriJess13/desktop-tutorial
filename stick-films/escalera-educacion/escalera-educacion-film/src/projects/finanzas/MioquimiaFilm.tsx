import React from "react";
import { blinkAt, eio, eout, Glint, INK, keys, lerp, mix, pop, ramp, rnd, ShotDef, Sfx, VH, VW } from "./kit";
import { Badge, Friend, GOLD, GROUND, hand, Motes, RED, Scaled, ShortFrame, TEAL, You } from "./common";
import { CHUNKS, VOICE_END, WORDS } from "./words-mioquimia";

// "Mioquimia" (9:16, Spanish): the twitching eyelid. Your lower eyelid jumps on its own; it's called myokymia and it's
// almost always your body asking for rest: little sleep, lots of coffee, hours of screen. The tired lid muscle starts
// firing by itself. Rarely serious: sleep more, less coffee, rest your eyes. If it lasts weeks or the eye closes, see a
// doctor. General information, not medical advice. Story only; symbols, no words in the scene.
// Key frames: "tiembla" f22 · "párpado" f35 · "pararlo" f80 · "mioquimia" f123 · "descanso" f237 · "sueño" f274 ·
// "café" f310 · "pantalla" f363 · "músculo" f399 · "cansa" f435 · "saltar" f478 · "grave" f538 · "Duerme" f565 ·
// "menos café" f608–615 · "respiro" f651 · "ojos" f675 · "semanas" f721 · "cierra" f758 · "médico" f802 · "¿A ti" f828 · end f872.
export const MIO_FRAMES = VOICE_END + 95;

const SFX: Sfx[] = [
  [24, "sfx_flutter", 0.3], [50, "sfx_flutter", 0.3], [84, "sfx_flutter", 0.3], [123, "sfx_reveal_hit", 0.25],
  [200, "sfx_breath", 0.35], [265, "sfx_clock_tick", 0.35], [301, "sfx_hand", 0.3], [337, "sfx_phone_buzz", 0.3],
  [440, "sfx_breath", 0.25], [478, "sfx_flutter", 0.35], [492, "sfx_flutter", 0.35],
  [530, "sfx_heart_chime", 0.25], [565, "sfx_unfold", 0.3], [608, "sfx_whoosh", 0.2], [660, "sfx_breath", 0.35],
  [715, "sfx_page", 0.35], [722, "sfx_page", 0.35], [729, "sfx_page", 0.35], [758, "sfx_reveal_hit", 0.25],
  [796, "sfx_hand", 0.35], [840, "sfx_heart_chime", 0.25],
];

// twitch amount (0 or a jitter) during bursts
const twitch = (F: number, bursts: [number, number][]) => {
  const on = bursts.some(([a, b]) => F >= a && F < b);
  return on ? Math.sin(F * 2.7) * 0.6 + Math.sin(F * 5.1) * 0.4 : 0;
};
// where your eye is in world space (Figure: head centre at headY -352, eyes at -350, ±21 apart)
const eyeAt = (x: number, y: number, s: number, fc: 1 | -1, side: -1 | 1, look: [number, number] = [0, 0]) =>
  [x + fc * s * (side * 21 + look[0]), y + s * (-350 + look[1])] as const;
// the jumping lower eyelid drawn on top of the figure's eye, with little motion marks
const LidTwitch: React.FC<{ ex: number; ey: number; s: number; j: number }> = ({ ex, ey, s, j }) => (
  <g transform={`translate(${ex} ${ey + 14 * s - Math.abs(j) * 9 * s})`}>
    <path d={`M ${-11 * s},0 Q 0,${(5 + j * 6) * s} ${11 * s},0`} stroke={INK} strokeWidth={4 * s} fill="none" strokeLinecap="round" />
    {j !== 0 && <path d={`M ${18 * s},${-6 * s} l ${12 * s},${-5 * s} M ${20 * s},${4 * s} l ${13 * s},${1 * s} M ${18 * s},${13 * s} l ${11 * s},${6 * s}`} stroke={RED} strokeWidth={3.5 * s} strokeLinecap="round" />}
  </g>
);
// a closed eye (wink / eye that shuts): cover the dot with skin and draw a lid line
const ClosedEye: React.FC<{ ex: number; ey: number; s: number }> = ({ ex, ey, s }) => (
  <g transform={`translate(${ex} ${ey})`}>
    <ellipse rx={10 * s} ry={13 * s} fill="#fbfbf8" />
    <path d={`M ${-10 * s},0 Q 0,${6 * s} ${10 * s},0`} stroke={INK} strokeWidth={5 * s} fill="none" strokeLinecap="round" />
  </g>
);
const Room: React.FC<{ f: number; night?: number; warm?: number }> = ({ f, night = 0, warm = 0 }) => (
  <g>
    <rect width={VW} height={VH} fill={mix(mix("#3a4566", "#151a2c", night), "#5a4560", warm)} />
    <rect x={860} y={380} width={420} height={520} rx={12} fill={mix(mix("#7fa3d8", "#0e1222", night), "#ffcf7a", warm * 0.6)} stroke={INK} strokeWidth={10} />
    <path d="M 1070,380 L 1070,900 M 860,640 L 1280,640" stroke={INK} strokeWidth={8} />
    {night > 0.5 && <circle cx={1180} cy={480} r={36} fill="#f5e6b8" opacity={night} />}
    {warm > 0 && <circle cx={VW / 2} cy={GROUND - 300} r={1000} fill="url(#warmPool)" opacity={warm} style={{ mixBlendMode: "screen" }} />}
    <rect y={GROUND} width={VW} height={VH - GROUND} fill={mix("#1a1d2c", "#2a2030", warm)} />
    <line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <Motes f={f} n={14} y={200} h={1400} seed="mroom" />
  </g>
);
// a big diagram eye: white almond, iris, upper lid, lower lid with a red muscle band; j = twitch jitter, tired 0..1
const BigEye: React.FC<{ x: number; y: number; s: number; j: number; tired?: number; muscle?: number }> = ({ x, y, s, j, tired = 0, muscle = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -300,0 Q 0,-230 300,0 Q 0,230 -300,0 Z" fill="#fbfbf8" stroke={INK} strokeWidth={12} />
    <circle cx={0} cy={0} r={110} fill="#5b8fd1" stroke={INK} strokeWidth={10} />
    <circle cx={0} cy={0} r={52} fill={INK} />
    <circle cx={34} cy={-36} r={20} fill="#ffffff" />
    <path d={`M -300,0 Q 0,${-230 + tired * 60} 300,0`} fill="none" stroke={INK} strokeWidth={18} strokeLinecap="round" />
    <g transform={`translate(0 ${-Math.abs(j) * 34})`}>
      <path d="M -300,0 Q 0,230 300,0" fill="none" stroke={INK} strokeWidth={18} strokeLinecap="round" />
      {muscle > 0 && <path d="M -250,40 Q 0,240 250,40" fill="none" stroke={mix("#e0564b", "#9a6b70", tired)} strokeWidth={36} strokeLinecap="round" opacity={muscle * 0.85} />}
    </g>
    {Math.abs(j) > 0.15 && [-1, 1].map((d) => <path key={d} d={`M ${d * 330},${110} l ${d * 50},${30} M ${d * 300},${170} l ${d * 40},${40}`} stroke={RED} strokeWidth={14} strokeLinecap="round" />)}
  </g>
);
const MoonClock = () => <g><path d="M 10,-60 a 60,60 0 1 0 50,80 a 46,46 0 1 1 -50,-80 z" fill="#f5e6b8" stroke={INK} strokeWidth={6} /><circle cx={34} cy={30} r={34} fill="#fbfbf8" stroke={INK} strokeWidth={6} /><path d="M 34,30 L 34,10 M 34,30 L 48,38" stroke={INK} strokeWidth={6} strokeLinecap="round" /></g>;
const Cup: React.FC<{ x?: number; y?: number; s?: number }> = ({ x = 0, y = 0, s = 1 }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M -36,-30 L 36,-30 L 28,40 L -28,40 Z" fill="#fbfbf8" stroke={INK} strokeWidth={7} strokeLinejoin="round" /><rect x={-42} y={-42} width={84} height={16} rx={6} fill="#7a4a2a" stroke={INK} strokeWidth={6} /><path d="M -8,-54 q -10,-12 0,-24 M 12,-54 q -10,-12 0,-24" stroke="#cfd6e4" strokeWidth={5} fill="none" strokeLinecap="round" /></g>;
const Phone = () => <g><rect x={-38} y={-62} width={76} height={124} rx={14} fill="#2b3044" stroke={INK} strokeWidth={7} /><rect x={-28} y={-48} width={56} height={92} rx={6} fill="#8fd0ff" /></g>;
const Battery: React.FC<{ level: number }> = ({ level }) => (
  <g><rect x={-90} y={-44} width={170} height={88} rx={14} fill="#fbfbf8" stroke={INK} strokeWidth={8} /><rect x={82} y={-18} width={16} height={36} rx={4} fill={INK} />
    <rect x={-78} y={-32} width={146 * level} height={64} rx={8} fill={level < 0.3 ? RED : "#5fd08a"} /></g>
);
const Check = () => <path d="M -50,0 L -14,38 L 56,-40" stroke="#2fae5a" strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
const Calendar: React.FC<{ x: number; y: number; n: number; flip: number }> = ({ x, y, n, flip }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-150} y={-130} width={300} height={280} rx={18} fill="#fbfbf8" stroke={INK} strokeWidth={8} />
    <rect x={-150} y={-130} width={300} height={70} rx={18} fill={RED} stroke={INK} strokeWidth={8} />
    <text x={0} y={95} textAnchor="middle" fontFamily="InterLocal" fontWeight={800} fontSize={130} fill={INK}>{n}</text>
    {flip > 0 && flip < 1 && <rect x={-150} y={-60} width={300} height={210 * (1 - flip)} fill="#fbfbf8" stroke={INK} strokeWidth={6} />}
  </g>
);

const SHOTS: ShotDef[] = [
  // 1 · close-up: your lower eyelid jumps and you can't stop it; you touch your cheek
  { from: 0, to: 105, z0: 1.02, z1: 1.1, fx: 720, fy: 900, render: (f) => {
    const x = 720, y = 2200, s = 3.4;
    const j = twitch(f, [[20, 44], [48, 60], [78, 100]]);
    const [ex, ey] = eyeAt(x, y, s, 1, 1);
    return (
      <g transform={hand(f, 4)}>
        <Scaled k={1.5} cx={720} cy={1300}><Room f={f} /></Scaled>
        <You x={x} y={y} s={s} facing={1} blink={blinkAt(f, 1)} mood={f > 40 ? "worried" : "neutral"} look={[0, 0]}
          armR={f > 60 ? 150 : 10} elbowR={f > 60 ? 30 : 0} />
        <LidTwitch ex={ex} ey={ey} s={s} j={j} />
      </g>
    );
  } },
  // 2 · it's called myokymia: a big diagram eye whose lower lid flickers
  { from: 105, to: 158, z0: 1.0, z1: 1.08, fx: 720, fy: 1000, render: (f) => {
    const F = f + 105;
    return (
      <g transform={hand(F, 4)}>
        <rect width={VW} height={VH} fill="#2a2f50" />
        <Motes f={F} n={20} seed="eye" />
        <BigEye x={720} y={1000} s={1.9 * (0.8 + 0.2 * eout(ramp(F, 105, 120)))} j={twitch(F, [[112, 128], [136, 152]])} />
        <Glint x={1100} y={640} t={ramp(F, 124, 142)} r={60} />
      </g>
    );
  } },
  // 3 · and it's almost always your body asking for a rest: a battery above you drains, you yawn
  { from: 158, to: 262, z0: 1.02, z1: 1.07, fx: 720, fy: 1200, render: (f) => {
    const F = f + 158;
    const [ex, ey] = eyeAt(720, GROUND, 2, 1, 1, [0, -4]);
    return (
      <g transform={hand(F)}>
        <Room f={F} />
        <You x={720} y={GROUND} s={2} facing={1} blink={blinkAt(F, 1)} mood={F > 198 && F < 222 ? "surprised" : "sad"} look={[0, -4]} headTilt={F > 230 ? 6 : 0}
          armL={F > 198 && F < 222 ? -160 : -10} armR={F > 198 && F < 222 ? 160 : 10} />
        <LidTwitch ex={ex} ey={ey} s={2} j={twitch(F, [[170, 190], [240, 258]])} />
        <g transform={`translate(720 ${GROUND - 1050}) scale(${1.6 * pop(F, 160, 10)})`}><Battery level={lerp(0.9, 0.12, ramp(F, 170, 240))} /></g>
      </g>
    );
  } },
  // 4 · little sleep, lots of coffee, hours of screen: at night, badges pop; your face glows blue from the phone
  { from: 262, to: 390, z0: 1.02, z1: 1.08, fx: 720, fy: 1200, render: (f) => {
    const F = f + 262;
    const cups = Math.min(4, Math.floor(ramp(F, 300, 330) * 4) + (F >= 300 ? 1 : 0));
    const phone = F >= 337;
    const [ex, ey] = eyeAt(720, GROUND, 2, 1, 1, [0, 10]);
    return (
      <g transform={hand(F)}>
        <Room f={F} night={1} />
        {phone && <circle cx={860} cy={GROUND - 620} r={420} fill="#8fd0ff" opacity={0.18 + 0.05 * Math.sin(F * 0.3)} style={{ mixBlendMode: "screen" }} />}
        {Array.from({ length: cups }, (_, k) => <Cup key={k} x={1150 + (k % 2) * 90} y={GROUND - 50 - Math.floor(k / 2) * 100} s={1.1} />)}
        <You x={720} y={GROUND} s={2} facing={1} blink={blinkAt(F, 1) * 0.6} mood="sad" sweat={0.4} look={[10, 10]}
          armR={phone ? 75 : 10} elbowR={phone ? -60 : 0} holdR={phone ? <g transform="rotate(-20) scale(0.9)"><Phone /></g> : undefined} />
        <LidTwitch ex={ex} ey={ey} s={2} j={twitch(F, [[290, 300], [345, 362], [376, 388]])} />
        <Badge x={280} y={560} t={pop(F, 263, 10)}><MoonClock /></Badge>
        <Badge x={720} y={400} t={pop(F, 299, 10)}><Cup s={1.1} /></Badge>
        <Badge x={1160} y={560} t={pop(F, 335, 10)}><Phone /></Badge>
      </g>
    );
  } },
  // 5 · the eyelid muscle gets tired… and starts jumping by itself: the diagram eye, a red muscle band dims, then twitches
  { from: 390, to: 512, z0: 1.0, z1: 1.08, fx: 720, fy: 1000, render: (f) => {
    const F = f + 390;
    return (
      <g transform={hand(F, 4)}>
        <rect width={VW} height={VH} fill="#2a2f50" />
        <Motes f={F} n={20} seed="eye2" />
        <BigEye x={720} y={1000} s={1.9} j={twitch(F, [[476, 488], [490, 510]])} tired={ramp(F, 425, 455)} muscle={ramp(F, 396, 410)} />
      </g>
    );
  } },
  // 6a · it's almost never serious: you relax; a green tick
  { from: 512, to: 560, z0: 1.02, z1: 1.06, fx: 720, fy: 1200, render: (f) => {
    const F = f + 512;
    return (
      <g transform={hand(F)}>
        <Room f={F} warm={0.3} />
        <You x={720} y={GROUND} s={2} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[0, -6]} armL={-40} armR={40} />
        <Badge x={720} y={560} t={pop(F, 528, 10)} fill="#e9fbef"><Check /></Badge>
      </g>
    );
  } },
  // 6b · sleep more: you in bed, Zzz
  { from: 560, to: 596, z0: 1.02, z1: 1.06, fx: 720, fy: 1400, render: (f) => {
    const F = f + 560;
    return (
      <g transform={hand(F, 3)}>
        <Room f={F} night={1} />
        <rect x={220} y={GROUND - 260} width={1000} height={200} rx={30} fill="#6b5442" stroke={INK} strokeWidth={9} />
        <path d={`M 220,${GROUND - 60} L 220,${GROUND} M 1220,${GROUND - 60} L 1220,${GROUND}`} stroke={INK} strokeWidth={14} />
        <rect x={260} y={GROUND - 320} width={220} height={90} rx={40} fill="#fbfbf8" stroke={INK} strokeWidth={8} />
        <circle cx={380} cy={GROUND - 360} r={90} fill="#fbfbf8" stroke={INK} strokeWidth={8} />
        <path d={`M 340,${GROUND - 360} q 14,10 28,0 M 400,${GROUND - 360} q 14,10 28,0`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
        <rect x={440} y={GROUND - 340} width={760} height={150} rx={40} fill={TEAL} stroke={INK} strokeWidth={9} />
        {[0, 1, 2].map((k) => { const t = ((F + k * 12) % 36) / 36; return <text key={k} x={520 + t * 160 + k * 40} y={GROUND - 500 - t * 260} fontFamily="InterLocal" fontWeight={800} fontSize={70 + k * 20} fill="#fbfbf8" opacity={Math.sin(t * Math.PI)}>z</text>; })}
      </g>
    );
  } },
  // 6c · drink less coffee: three cups become one, plus a glass of water
  { from: 596, to: 640, z0: 1.02, z1: 1.06, fx: 720, fy: 1200, render: (f) => {
    const F = f + 596;
    const go = eio(ramp(F, 606, 622));
    return (
      <g transform={hand(F)}>
        <Room f={F} warm={0.4} />
        <rect x={760} y={GROUND - 400} width={560} height={30} rx={8} fill="#6b5442" stroke={INK} strokeWidth={7} />
        <path d={`M 800,${GROUND - 370} L 800,${GROUND} M 1280,${GROUND - 370} L 1280,${GROUND}`} stroke={INK} strokeWidth={12} />
        <Cup x={880} y={GROUND - 450} s={1.2} />
        {[0, 1].map((k) => <g key={k} opacity={1 - go}><Cup x={1010 + k * 120} y={GROUND - 450 - go * 300} s={1.2} /></g>)}
        <g opacity={go} transform={`translate(1150 ${GROUND - 450})`}><path d="M -34,-60 L 34,-60 L 26,48 L -26,48 Z" fill="#cfeaff" stroke={INK} strokeWidth={7} /><path d="M -30,-20 L 30,-20" stroke="#8fd0ff" strokeWidth={8} /></g>
        <You x={420} y={GROUND} s={2} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[12, 4]} armR={keys(F, [[596, 10], [606, 70], [630, 20]])} />
      </g>
    );
  } },
  // 6d · and give your eyes a break: you put the phone down, look out the warm window, eyes closed
  { from: 640, to: 698, z0: 1.02, z1: 1.08, fx: 720, fy: 1200, render: (f) => {
    const F = f + 640;
    const closed = F > 662;
    const [lx, ly] = eyeAt(620, GROUND, 2, 1, -1, [0, -6]);
    const [rx, ry] = eyeAt(620, GROUND, 2, 1, 1, [0, -6]);
    return (
      <g transform={hand(F, 3)}>
        <Room f={F} warm={0.8} />
        <You x={620} y={GROUND} s={2} facing={1} blink={1} mood="happy" look={[0, -6]} armL={-20} armR={20} />
        {closed && <><ClosedEye ex={lx} ey={ly} s={2} /><ClosedEye ex={rx} ey={ry} s={2} /></>}
        <g transform={`translate(1020 ${GROUND - 20}) rotate(90)`}><Phone /></g>
        <Glint x={1070} y={520} t={ramp(F, 664, 684)} r={50} />
      </g>
    );
  } },
  // 7 · but if it lasts weeks, or your eye closes… see a doctor: calendar flips, the eye shuts, your friend in a lab coat
  { from: 698, to: 826, z0: 1.02, z1: 1.07, fx: 720, fy: 1200, render: (f) => {
    const F = f + 698;
    const flips = [712, 719, 726, 733];
    const n = 1 + flips.filter((t) => F >= t + 6).length * 7;
    const cur = flips.find((t) => F >= t && F < t + 6);
    const shut = F > 756;
    const doc = eout(ramp(F, 788, 806));
    const [rx, ry] = eyeAt(500, GROUND, 1.9, 1, 1, [6, 0]);
    return (
      <g transform={hand(F)}>
        <Room f={F} />
        {F < 790 && <Calendar x={720} y={560} n={n} flip={cur !== undefined ? ramp(F, cur, cur + 6) : 0} />}
        <You x={500} y={GROUND} s={1.9} facing={1} blink={blinkAt(F, 1)} mood={shut ? "worried" : "neutral"} look={[6, 0]} sweat={shut ? 0.6 : 0} />
        {shut && <ClosedEye ex={rx} ey={ry} s={1.9} />}
        {!shut && <LidTwitch ex={rx} ey={ry} s={1.9} j={twitch(F, [[700, 750]])} />}
        {doc > 0 && <g transform={`translate(${lerp(1700, 1080, doc)} 0)`}>
          <Friend x={0} y={GROUND} s={1.9} facing={-1} labCoat glasses blink={blinkAt(F, 3)} mood="happy" look={[10, 0]} armR={keys(F, [[800, 10], [810, 120], [826, 100]])} />
        </g>}
        {doc > 0 && <Badge x={1080} y={560} t={pop(F, 796, 10)}><path d="M -20,-60 L 20,-60 L 20,-20 L 60,-20 L 60,20 L 20,20 L 20,60 L -20,60 L -20,20 L -60,20 L -60,-20 L -20,-20 Z" fill={RED} stroke={INK} strokeWidth={6} /></Badge>}
      </g>
    );
  } },
  // 8 · close-up: you wink at the viewer. Has it happened to you too?
  { from: 826, to: MIO_FRAMES, z0: 1.02, z1: 1.08, fx: 720, fy: 900, render: (f) => {
    const F = f + 826;
    const x = 720, y = 2250, s = 3.4;
    const wink = F > 846 && F < 870;
    const [ex, ey] = eyeAt(x, y, s, -1, 1);
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={1.5} cx={720} cy={1300}><Room f={F} warm={1} /></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={0.2} />
        <You x={x} y={y} s={s} facing={-1} blink={blinkAt(F, 1)} mood="happy" look={[0, 0]} armR={F > 836 ? 160 : 10} elbowR={F > 836 ? -40 : 0} />
        {wink && <ClosedEye ex={ex} ey={ey} s={s} />}
        <Glint x={1100} y={600} t={ramp(F, 848, 868)} r={50} />
      </g>
    );
  } },
];

export const MioquimiaFilm: React.FC = () => (
  <ShortFrame slug="mioquimia" total={MIO_FRAMES} voiceEnd={VOICE_END} shots={SHOTS} sfx={SFX} bg="#3a4566" words={WORDS} chunks={CHUNKS} />
);
