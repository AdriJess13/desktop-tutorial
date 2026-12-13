import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, CAPTION_FONT, eio, eout, Figure, FigureProps, Glint, INK, keys, lerp, mix, pop, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt, clamp01 } from "./kit";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "Tu página uno" (16:9, Spanish): comparing yourself on social media, acted out. Same cast: you (teal + tuft), your friend (orange + bun).
// The phone feed shows everyone at their best (a trophy, sparkles, confetti); you shrink in its blue glow. But that's only their best moment:
// your friend poses inside a camera viewfinder, then the frame pulls back to show the falls and the crumpled attempts around it.
// Two books: yours open at page 1, theirs thick at page 100 (the only in-scene text: the page numbers, timed to "uno" / "cien").
// Everyone writes their own book under their own lamp; yours is just beginning. You end holding a pencil out to the viewer. Story only.
// Narration: ElevenLabs eleven_v4, voice Brian (paid plan), muxed at +15 frames.
// Key frames: "celular" f32 · "Todos" f65 · "listos" f135 · "guapos" f166 · "felices" f197 · "Y tú" f236–241 · "mismo" f285 · "Pero" f313 ·
// "mejor momento" f370–377 · "caídas" f425 · "intentos" f461 · "página uno" f527–541 · "página cien" f569–581 · "libro" f653 ·
// "tuyo" f682 · "empieza" f721 · "Entonces" f755 · "escribir" f796 · "página" f820 · end f838.
export const FILM_FRAMES = VOICE_END + 100;

const SFX: Sfx[] = [
  [30, "sfx_phone_buzz", 0.3], [130, "sfx_scroll", 0.35], [161, "sfx_scroll", 0.35], [192, "sfx_scroll", 0.35],
  [240, "sfx_whoosh", 0.12], [310, "sfx_reveal_hit", 0.4], [372, "sfx_heart_chime", 0.2],
  [425, "sfx_book", 0.45], [461, "sfx_crumple", 0.45], [527, "sfx_page", 0.45], [569, "sfx_page", 0.45], [583, "sfx_book", 0.35],
  [630, "sfx_pencil", 0.35], [685, "sfx_page", 0.45], [721, "sfx_heart_chime", 0.35], [800, "sfx_pencil", 0.3],
];

const TEAL = "#1fae9c", ORANGE = "#ee8a2a", WARM = "#ffcf7a", PAPER = "#f6f1e6", SCREEN = "#6fa8ff", GOLD = "#f2c14e";
const GROUND = 1230;
const BOOKC = ["#8a4b4b", "#4b6a8a", "#5d7d5a", "#8a7a4b", "#6b5a8a", "#4b8a82", "#7d5f4a"];
const COATS = ["#6f8fb5", "#8a7a5c", "#5d8c74", "#9a6b8a", "#a58a5a", "#7c7c88"];

const hand = (F: number, a = 7) =>
  `translate(${Math.sin(F * 0.051) * a + Math.sin(F * 0.131 + 1) * a * 0.4} ${Math.cos(F * 0.043) * a * 0.6 + Math.sin(F * 0.097) * a * 0.3}) rotate(${Math.sin(F * 0.031) * 0.25} ${VW / 2} ${VH / 2})`;
const Scaled: React.FC<{ k: number; cx: number; cy: number; children: React.ReactNode }> = ({ k, cx, cy, children }) => (
  <g transform={`translate(${VW / 2} ${VH / 2}) scale(${k}) translate(${-cx} ${-cy})`}>{children}</g>
);
const Motes: React.FC<{ f: number; n?: number; x: number; y: number; w: number; h: number; color?: string; seed?: string }> = ({ f, n = 22, x, y, w, h, color = "#fff3d6", seed = "m" }) => (
  <g style={{ mixBlendMode: "screen" }}>
    {Array.from({ length: n }, (_, k) => {
      const px = x + ((rnd(seed + k) * w + f * (0.6 + rnd(seed + "v" + k) * 0.8)) % w);
      const py = y + ((rnd(seed + "y" + k) * h - f * (0.4 + rnd(seed + "u" + k) * 0.7) + h * 10) % h);
      return <circle key={k} cx={px} cy={py} r={2 + rnd(seed + "r" + k) * 3.5} fill={color} opacity={0.25 + 0.35 * Math.abs(Math.sin(f * 0.05 + k))} />;
    })}
  </g>
);
const You: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={TEAL} hair="tuft" />;
const Friend: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={ORANGE} hair="bun" hairColor="#3b2a22" />;

// ---------- props ----------
const Trophy = (
  <g><path d="M -30,-80 L 30,-80 L 24,-30 Q 0,-10 -24,-30 Z" fill={GOLD} stroke={INK} strokeWidth={5} /><rect x={-6} y={-24} width={12} height={20} fill={GOLD} stroke={INK} strokeWidth={4} /><rect x={-24} y={-6} width={48} height={12} rx={3} fill={GOLD} stroke={INK} strokeWidth={4} /></g>
);
// one card of the feed: a tiny happy figure with a prop and a colour background
const Card: React.FC<{ kind: 0 | 1 | 2; f: number }> = ({ kind, f }) => (
  <g>
    <rect x={-130} y={-150} width={260} height={300} rx={18} fill={["#2f4a7a", "#7a3f6a", "#3f7a5a"][kind]} stroke={INK} strokeWidth={6} />
    <clipPath id={`card${kind}`}><rect x={-124} y={-144} width={248} height={288} rx={14} /></clipPath>
    <g clipPath={`url(#card${kind})`}>
      {kind === 2 && Array.from({ length: 16 }, (_, k) => <rect key={k} x={-120 + rnd("c" + k) * 240} y={-140 + ((rnd("cy" + k) * 280 + f * 3) % 280)} width={10} height={16} fill={["#f5c331", "#e5674a", "#6fd0c0", "#ffffff"][k % 4]} transform={`rotate(${k * 37})`} />)}
      {kind === 1 && Array.from({ length: 5 }, (_, k) => <path key={k} transform={`translate(${-90 + k * 45} ${-110 + (k % 2) * 40}) scale(${0.6 + 0.4 * Math.abs(Math.sin(f * 0.2 + k))})`} d="M 0,-14 L 4,-4 L 14,0 L 4,4 L 0,14 L -4,4 L -14,0 L -4,-4 Z" fill="#fff6c8" />)}
      <Figure x={0} y={130} s={0.55} facing={1} coat={COATS[kind + 2]} hair={kind === 1 ? "bun" : "tuft"} hairColor="#4a3a30" mood="happy" blink={1} glasses={kind === 0}
        armR={kind === 2 ? 160 : 70} armL={kind === 2 ? -160 : -10} elbowR={kind === 0 ? -50 : 0} holdR={kind === 0 ? Trophy : undefined} />
    </g>
    <path d="M -100,170 l 0,0" />
    <path d={`M -100,176 q 10,-14 20,0 q 10,-14 20,0`} fill="none" stroke="#ff6a8a" strokeWidth={0} />
  </g>
);
const Heart: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => k <= 0.01 ? null : (
  <path transform={`translate(${x} ${y}) scale(${k})`} d="M 0,24 C -40,0 -30,-30 0,-12 C 30,-30 40,0 0,24 Z" fill="#ff5a7a" stroke={INK} strokeWidth={4} />
);
const Phone: React.FC<{ s?: number; children?: React.ReactNode }> = ({ s = 1, children }) => (
  <g transform={`scale(${s})`}>
    <rect x={-210} y={-400} width={420} height={800} rx={50} fill="#1c1d26" stroke={INK} strokeWidth={12} />
    <clipPath id="screen"><rect x={-180} y={-360} width={360} height={720} rx={24} /></clipPath>
    <g clipPath="url(#screen)"><rect x={-180} y={-360} width={360} height={720} fill="#141a30" />{children}</g>
  </g>
);
// a book seen from the side as a block, thickness = pages; `num` shown on the open page
const OpenBookFront: React.FC<{ thick: number; num?: string; numK?: number; c: number; glow?: number }> = ({ thick, num, numK = 0, c, glow = 0 }) => (
  <g>
    {glow > 0.01 && <circle cx={0} cy={-60} r={320} fill="url(#pageGlow)" opacity={glow} style={{ mixBlendMode: "screen" }} />}
    {/* left stack (pages read) and right stack (pages to come) */}
    <path d={`M -300,0 L -10,20 L -10,${20 + thick} L -300,${thick} Z`} fill="#efe8d8" stroke={INK} strokeWidth={6} />
    <path d={`M 300,0 L 10,20 L 10,${20 + 18} L 300,18 Z`} fill="#efe8d8" stroke={INK} strokeWidth={6} />
    <path d={`M -310,${thick + 4} L 0,${thick + 26} L 310,22 L 310,40 L 0,${thick + 44} L -310,${thick + 22} Z`} fill={BOOKC[c]} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {[-1, 1].map((d) => <path key={d} d={`M 0,20 Q ${d * 150},-40 ${d * 300},-20 L ${d * 300},${d < 0 ? 0 : 0} Q ${d * 150},-20 0,20 Z`} fill={PAPER} stroke={INK} strokeWidth={6} strokeLinejoin="round" />)}
    {[-1, 1].map((d) => <path key={d} d={`M ${d * 300},-20 L ${d * 300},-380 Q ${d * 150},-400 0,-340 L 0,20 Q ${d * 150},-40 ${d * 300},-20 Z`} fill={PAPER} stroke={INK} strokeWidth={6} strokeLinejoin="round" />)}
    {Array.from({ length: 6 }, (_, k) => <path key={k} d={`M ${-260},${-300 + k * 46} Q -150,${-318 + k * 46} -40,${-282 + k * 46}`} fill="none" stroke="#d4cbb6" strokeWidth={6} opacity={num === "100" ? 1 : 0} />)}
    {num && numK > 0.01 && <text x={150} y={-80} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={120 * numK} fill="#3a3440" opacity={numK}>{num}</text>}
  </g>
);
const Crumple: React.FC<{ x: number; y: number; k: number; r?: number }> = ({ x, y, k, r = 0 }) => k <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${k}) rotate(${r})`}><path d="M -50,-10 q 10,-40 50,-40 q 50,10 46,50 q -6,46 -50,44 q -50,-6 -46,-54 z" fill={PAPER} stroke={INK} strokeWidth={6} /><path d="M -20,-20 l 30,14 l -10,26 M 10,-30 l 16,30" stroke="#c9bfa8" strokeWidth={4} fill="none" /></g>
);

// ---------- sets ----------
const Room: React.FC<{ f: number; blue?: number; lamp?: number }> = ({ f, blue = 1, lamp = 0 }) => (
  <g>
    <rect width={VW} height={VH} fill={mix("#15131f", "#2c2433", lamp)} />
    {Array.from({ length: 14 }, (_, k) => <line key={k} x1={k * 190 + 40} y1={0} x2={k * 190 + 40} y2={VH} stroke={mix("#1a1726", "#31283a", lamp)} strokeWidth={10} />)}
    <rect x={1900} y={220} width={520} height={360} fill="#0f1326" stroke={INK} strokeWidth={12} />
    <circle cx={2280} cy={310} r={34} fill="#cfd8ff" opacity={0.85} />
    <path d="M 2160,220 L 2160,580 M 1900,400 L 2420,400" stroke={INK} strokeWidth={9} />
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#14111b" />
    <line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <g style={{ mixBlendMode: "screen" }} opacity={blue}><circle cx={1250} cy={760} r={700} fill="url(#bluePool)" /></g>
    <g style={{ mixBlendMode: "screen" }} opacity={lamp}><circle cx={1250} cy={760} r={800} fill="url(#lampPool)" /></g>
    <Motes f={f} x={600} y={300} w={1400} h={800} n={14} seed="room" color="#c9d4ff" />
  </g>
);
const Dark: React.FC<{ f: number; warm?: boolean }> = ({ f, warm }) => (
  <g>
    <rect width={VW} height={VH} fill={warm ? "#2a2230" : "#161a2c"} />
    <rect y={GROUND} width={VW} height={VH - GROUND} fill={warm ? "#1e1824" : "#0f1220"} />
    <line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <Motes f={f} x={0} y={200} w={VW} h={1000} n={20} seed="dark" />
  </g>
);
const PHONE_HOLD = { armR: 70, elbowR: -70 };

const SHOTS: ShotDef[] = [
  // 1 · night: you open the phone; everyone seems better than you
  { from: 0, to: 125, z0: 1.02, z1: 1.08, fx: 1250, fy: 760, render: (f) => (
    <g transform={hand(f)}>
      <Room f={f} blue={keys(f, [[20, 0.2], [34, 1]])} />
      <You x={1250} y={GROUND} s={1.4} facing={1} blink={blinkAt(f, 1) * 0.85} mood={f < 70 ? "neutral" : "worried"} look={[10, 12]} {...PHONE_HOLD}
        holdR={<g transform="translate(0 -40) scale(0.16)"><Phone><Card kind={(Math.floor(f / 20) % 3) as 0 | 1 | 2} f={f} /></Phone></g>} />
    </g>
  ) },
  // 2 · insert, the feed: smarter (a trophy), better looking (sparkles), happier (confetti); likes pop
  { from: 125, to: 232, z0: 1.0, z1: 1.06, fx: 1280, fy: 700, render: (f) => {
    const F = f + 125;
    const idx = F < 160 ? 0 : F < 192 ? 1 : 2;
    const at = [129, 160, 192][idx];
    const slide = eout(ramp(F, at, at + 8));
    return (
      <g transform={hand(F, 4)}>
        <Room f={F} />
        <g transform="translate(1280 720) scale(1.6)">
          <Phone>
            {idx > 0 && <g transform={`translate(0 ${-slide * 700})`}><g transform="scale(1.3)"><Card kind={(idx - 1) as 0 | 1} f={F} /></g></g>}
            <g transform={`translate(0 ${(1 - slide) * 700})`}><g transform="scale(1.3)"><Card kind={idx as 0 | 1 | 2} f={F} /></g></g>
            <Heart x={110} y={260} k={pop(F, at + 8, 8)} />
          </Phone>
        </g>
        {[0, 1, 2].map((k) => <Heart key={k} x={1650 + k * 90} y={500 - ramp(F, at + 10 + k * 3, at + 40) * 260} k={(1 - ramp(F, at + 30, at + 40)) * pop(F, at + 10 + k * 3, 6)} />)}
      </g>
    );
  } },
  // 3 · close-up: and you… still the same. You shrink in the blue glow
  { from: 232, to: 310, z0: 1.04, z1: 1.12, fx: 1250, fy: 600, render: (f) => {
    const F = f + 232;
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.6} cx={1250} cy={700}><Room f={F} /></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={keys(F, [[232, 0.1], [300, 0.4]])} />
        <You x={1250} y={1640} s={2.6} facing={1} blink={blinkAt(F, 1)} mood="sad" look={[8, 14]} headTilt={keys(F, [[240, 0], [290, 10]])} bob={-keys(F, [[240, 0], [290, -14]])} {...PHONE_HOLD}
          holdR={<g transform="translate(0 -40) scale(0.16)"><Phone><Card kind={2} f={F} /></Phone></g>} />
      </g>
    );
  } },
  // 4 · but what you see is only their best moment: your friend poses inside a camera viewfinder; flash
  { from: 310, to: 405, z0: 1.0, z1: 1.04, fx: 1280, fy: 720, render: (f) => {
    const F = f + 310;
    const flash = F > 372 && F < 380 ? 1 - ramp(F, 372, 380) : 0;
    return (
      <g transform={hand(F, 4)}>
        <Dark f={F} />
        <g transform="translate(1280 760)">
          <rect x={-420} y={-560} width={840} height={1000} fill="#ffe9b0" />
          <circle cx={0} cy={-120} r={520} fill="url(#lampPool)" style={{ mixBlendMode: "screen" }} />
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], k) => <path key={k} d={`M ${sx * 420},${sy * (sy < 0 ? 560 : 440) - sy * 90} L ${sx * 420},${sy * (sy < 0 ? 560 : 440)} L ${sx * 330},${sy * (sy < 0 ? 560 : 440)}`} fill="none" stroke="#ffffff" strokeWidth={14} strokeLinecap="round" />)}
          <circle cx={360} cy={-500} r={16} fill="#e5674a" opacity={Math.floor(F / 10) % 2 ? 1 : 0.3} />
        </g>
        <Friend x={1280} y={GROUND - 30} s={1.6} facing={1} mood="happy" blink={1} look={[-4, -2]} armR={160} elbowR={10} armL={-60} elbowL={60} />
        <Glint x={1560} y={360} t={ramp(F, 372, 392)} r={70} />
        {flash > 0 && <rect width={VW} height={VH} fill="#ffffff" opacity={flash * 0.8} />}
      </g>
    );
  } },
  // 5 · you don't see their falls, nor their attempts: the frame pulls back — your friend fell, crumpled pages pile up
  { from: 405, to: 495, z0: 1.0, z1: 1.03, fx: 1280, fy: 760, render: (f) => {
    const F = f + 405;
    const k = lerp(1, 0.55, eio(ramp(F, 405, 430)));
    return (
      <g transform={hand(F, 4)}>
        <Dark f={F} />
        <Scaled k={k} cx={1280} cy={760}>
          <g transform="translate(1280 760)">
            <rect x={-420} y={-560} width={840} height={1000} fill="#ffe9b0" />
            {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], j) => <path key={j} d={`M ${sx * 420},${sy * (sy < 0 ? 560 : 440) - sy * 90} L ${sx * 420},${sy * (sy < 0 ? 560 : 440)} L ${sx * 330},${sy * (sy < 0 ? 560 : 440)}`} fill="none" stroke="#ffffff" strokeWidth={14} strokeLinecap="round" />)}
          </g>
          <Friend x={1280} y={GROUND - 30} s={1.6} facing={1} mood="happy" blink={1} look={[-4, -2]} armR={160} elbowR={10} armL={-60} elbowL={60} />
          {/* outside the frame: the falls */}
          {F > 420 && <g transform={`translate(-300 ${GROUND - 40}) rotate(${-80 * eout(ramp(F, 420, 432))})`}><Friend x={0} y={0} s={1.4} facing={1} mood="surprised" blink={1} armR={120} armL={-120} /></g>}
          {F > 420 && <g transform={`translate(${-60} ${GROUND - 20}) rotate(80)`} opacity={0.6}><Friend x={0} y={0} s={1.2} facing={-1} mood="sad" blink={1} /></g>}
          {/* … and the attempts */}
          {Array.from({ length: 12 }, (_, j) => <Crumple key={j} x={2000 + rnd("cx" + j) * 900} y={GROUND - 30 - rnd("cy" + j) * 40 - (j > 8 ? 60 : 0)} k={pop(F, 456 + j * 2, 6) * 1.3} r={j * 40} />)}
          <Friend x={2350} y={GROUND} s={1.4} facing={-1} mood="worried" sweat={1} blink={blinkAt(F, 3)} look={[10, 10]} armR={60} elbowR={-50} />
        </Scaled>
      </g>
    );
  } },
  // 6 · you compare your page one with their page one hundred: two open books, yours thin, theirs thick
  { from: 495, to: 605, z0: 1.0, z1: 1.06, fx: 1280, fy: 700, render: (f) => {
    const F = f + 495;
    return (
      <g transform={hand(F, 4)}>
        <rect width={VW} height={VH} fill="#5a4636" />
        {Array.from({ length: 10 }, (_, k) => <line key={k} x1={0} y1={k * 150} x2={VW} y2={k * 150 + 40} stroke="#4e3c2f" strokeWidth={8} />)}
        <g style={{ mixBlendMode: "screen" }}><circle cx={1280} cy={600} r={1000} fill="url(#lampPool)" /></g>
        <g transform="translate(680 900) scale(1.1)"><OpenBookFront thick={6} num="1" numK={pop(F, 530, 10)} c={1} /></g>
        <g transform="translate(1900 900) scale(1.1)" opacity={keys(F, [[495, 0.4], [560, 1]])}><OpenBookFront thick={150} num="100" numK={pop(F, 573, 10)} c={0} /></g>
        <Figure x={680} y={1640} s={1.4} facing={1} coat={TEAL} hair="tuft" mood="neutral" blink={blinkAt(F, 1)} look={[0, -10]} />
      </g>
    );
  } },
  // 7 · each one writes their own book: a row of people at their desks, each under their own lamp
  { from: 605, to: 672, z0: 1.0, z1: 1.05, fx: 1280, fy: 760, render: (f) => {
    const F = f + 605;
    const xs = [330, 700, 1070, 1490, 1860, 2230];
    return (
      <g transform={hand(F, 4)}>
        <Dark f={F} warm />
        {xs.map((x, k) => (
          <g key={k}>
            <g style={{ mixBlendMode: "screen" }}><path d={`M ${x + 60},420 L ${x + 120},420 L ${x + 260},${GROUND} L ${x - 80},${GROUND} Z`} fill="url(#warmCone)" opacity={pop(F, 608 + k * 5, 8)} /></g>
            <path d={`M ${x + 90},380 L ${x + 90},420`} stroke={INK} strokeWidth={6} /><path d={`M ${x + 60},420 L ${x + 120},420 L ${x + 110},450 L ${x + 70},450 Z`} fill="#3d5a52" stroke={INK} strokeWidth={4} />
            <rect x={x + 10} y={1010} width={200} height={14} rx={4} fill="#6b5442" stroke={INK} strokeWidth={5} />
            <path d={`M ${x + 30},1024 L ${x + 30},${GROUND} M ${x + 190},1024 L ${x + 190},${GROUND}`} stroke={INK} strokeWidth={7} />
            <rect x={x + 70} y={996} width={90} height={14} rx={3} fill={PAPER} stroke={INK} strokeWidth={4} />
            <Figure x={x} y={GROUND} s={0.95} facing={1} coat={k === 2 ? TEAL : k === 4 ? ORANGE : COATS[k]} hair={k % 2 ? "bun" : "tuft"} hairColor="#4a3a30" mood="happy" blink={blinkAt(F, k + 2)} look={[10, 14]}
              armR={64 + Math.sin(F * 0.8 + k) * 6} elbowR={-30} />
          </g>
        ))}
      </g>
    );
  } },
  // 8 · and yours is only beginning: you open a new book; the first page lights up
  { from: 672, to: 752, z0: 1.03, z1: 1.09, fx: 1280, fy: 640, render: (f) => {
    const F = f + 672;
    const open = eout(ramp(F, 680, 700));
    return (
      <g transform={hand(F, 4)}>
        <rect width={VW} height={VH} fill="#5a4636" />
        {Array.from({ length: 10 }, (_, k) => <line key={k} x1={0} y1={k * 150} x2={VW} y2={k * 150 + 40} stroke="#4e3c2f" strokeWidth={8} />)}
        <g style={{ mixBlendMode: "screen" }}><circle cx={1280} cy={600} r={1000} fill="url(#lampPool)" /></g>
        <g transform={`translate(1280 920) scale(${1.4 * (0.6 + 0.4 * open)} 1.4)`}><OpenBookFront thick={4} c={4} glow={ramp(F, 712, 730)} /></g>
        <Glint x={1480} y={520} t={ramp(F, 718, 740)} r={80} />
        <Motes f={F} x={700} y={200} w={1200} h={800} n={24} seed="page" />
      </g>
    );
  } },
  // 9 · close-up: you hold a pencil out to the viewer. What will you write on your page today?
  { from: 752, to: FILM_FRAMES, z0: 1.02, z1: 1.08, fx: 1250, fy: 620, render: (f) => {
    const F = f + 752;
    const up = eout(ramp(F, 784, 798));
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.6} cx={1250} cy={700}><Room f={F} blue={0} lamp={1} /></Scaled>
        <You x={1450} y={1640} s={2.6} facing={-1} blink={blinkAt(F, 1)} mood={F < 780 ? "neutral" : "happy"} look={F < 776 ? [10, -4] : [0, 0]}
          armR={lerp(20, 92, up)} elbowR={lerp(0, -30, up)} holdR={up > 0.05 ? <g transform={`scale(${up * 1.4}) rotate(-30)`}><rect x={-6} y={-60} width={12} height={70} rx={3} fill="#e8b84a" stroke={INK} strokeWidth={3} /><path d="M -6,10 L 0,24 L 6,10 Z" fill="#f6dcb0" stroke={INK} strokeWidth={3} /></g> : undefined} />
        <Glint x={1000} y={520} t={ramp(F, 798, 818)} r={60} />
      </g>
    );
  } },
];

export const PaginaFilm: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, FILM_FRAMES - 18, FILM_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#15131f" }}>
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/tu-pagina-uno/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={FILM_FRAMES} amb="amb_room_tone" ambVol={0.5} sfx={SFX} />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <radialGradient id="bluePool"><stop offset="0" stopColor={SCREEN} stopOpacity="0.35" /><stop offset="1" stopColor={SCREEN} stopOpacity="0" /></radialGradient>
          <radialGradient id="lampPool"><stop offset="0" stopColor={WARM} stopOpacity="0.3" /><stop offset="1" stopColor={WARM} stopOpacity="0" /></radialGradient>
          <linearGradient id="warmCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={WARM} stopOpacity="0.45" /><stop offset="1" stopColor={WARM} stopOpacity="0.06" /></linearGradient>
          <radialGradient id="pageGlow"><stop offset="0" stopColor="#fff2c4" stopOpacity="0.8" /><stop offset="1" stopColor={WARM} stopOpacity="0" /></radialGradient>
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
