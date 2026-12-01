import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { blinkAt, CAPTION_FONT, eio, eout, Figure, FigureProps, Glint, INK, keys, lerp, mix, pop, ramp, rnd, Sfx, Soundtrack, VH, VW } from "./kit";
import { Coin, GOLD, Pct, RED } from "./common";
import { CHUNKS, VOICE_END, WORDS } from "./words-mismo-sueldo";

// "Mismo sueldo" (9:16, Spanish): a split-screen comparison. Two people, same pay, one difference: 50 € a month.
// Top panel puts 50 € in a jar on payday; bottom "saves what's left" (nothing). Month 8 the washing machine breaks for both:
// top pays from the jar and stays calm, bottom uses the credit card and drags a % ball. Full-screen night walk at the end.
// Monochrome look, gold/red as the only accents; captions on top with the key word boxed; a month counter between panels.
// Key frames: "sueldo" f75 · "diferencia" f159 · "cincuenta euros" f193–214 · "aparta" f279 · "cobra" f305 · "abajo" f382 ·
// "sobre" f439 · "Mes uno" f473 · "bote" f548 · "nada" f615 · "Mes cuatro" f653 · "doscientos" f706 · "cenas" f769 ·
// "caprichos" f797 · "Mes ocho" f838 · "rompe" f874 · "lavadora" f893 · "paga" f973 · "tranquila" f1030 · "tarjeta" f1085 ·
// "intereses" f1160 · "Mismo sueldo" f1186 · "cambia" f1306 · "calma" f1460 · "¿Y tú" f1484 · end f1565.
export const MISMO_FRAMES = VOICE_END + 90;

const SFX: Sfx[] = [
  [66, "sfx_cash", 0.35], [193, "sfx_reveal_hit", 0.2], [282, "sfx_coin", 0.45], [292, "sfx_coin", 0.45], [420, "sfx_phone_buzz", 0.25],
  [473, "sfx_clock_tick", 0.4], [530, "sfx_coin", 0.4], [605, "sfx_whoosh", 0.15], [653, "sfx_clock_tick", 0.4], [690, "sfx_coin", 0.35], [710, "sfx_coin", 0.35],
  [769, "sfx_hand", 0.3], [797, "sfx_hand", 0.3], [838, "sfx_clock_tick", 0.4], [876, "sfx_crumple", 0.45], [893, "sfx_reveal_hit", 0.3],
  [975, "sfx_coin", 0.4], [990, "sfx_coin", 0.4], [1030, "sfx_heart_chime", 0.25], [1088, "sfx_cash", 0.35], [1160, "sfx_reveal_hit", 0.3],
  [1190, "sfx_whoosh", 0.25], [1460, "sfx_heart_chime", 0.3], [1530, "sfx_heart_chime", 0.2],
];

// ---------- palette (monochrome + gold/red accents) ----------
const BG = "#0d0d10", PANEL = "#2b2b31", PANEL2 = "#232328", FLOOR = "#18181c", WALL_LINE = "#3a3a42", TXT = "#f2f2f2", DIM = "#9a9aa4";
const TOP_COAT = "#e6e6e6", BOT_COAT = "#8e8e96";
const Top: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={TOP_COAT} hair="bun" hairColor="#cfcfd4" />;
const Bot: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={BOT_COAT} hair="tuft" />;

// ---------- layout ----------
const PW = 1320, PH = 720, PX = 60, PY_TOP = 590, PY_BOT = 1400, FLOOR_Y = 610;
const FONT = { fontFamily: CAPTION_FONT, fontWeight: 800 } as const;

// key words get a white box, like a highlighter
const KEY = new Set(["cincuenta", "aparta", "sobre.", "bote.", "nada.", "caprichos.", "lavadora.", "tranquila.", "crédito.", "intereses.", "cambia...", "calma.", "arriba", "abajo?"]);
const TopCaption: React.FC<{ f: number }> = ({ f }) => {
  const c = CHUNKS.find(([a, b], k) => f >= WORDS[a][0] - 2 && f < (CHUNKS[k + 1] ? Math.min(WORDS[CHUNKS[k + 1][0]][0] - 2, WORDS[b][1] + 24) : WORDS[b][1] + 24));
  if (!c) return null;
  const words = WORDS.slice(c[0], c[1] + 1);
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: 330, textAlign: "center", ...FONT, fontSize: 84, lineHeight: 1.25, color: TXT }}>
      {words.map(([s, , w], k) => {
        const on = f >= s;
        const key = KEY.has(w.toLowerCase().replace(/^[¿¡]/, "")) || KEY.has(w.toLowerCase());
        return (
          <span key={k} style={{ opacity: on ? 1 : 0.35, marginRight: 22, padding: key && on ? "0 14px" : 0, border: key && on ? "5px solid #f2f2f2" : "none", borderRadius: 10, display: "inline-block" }}>{w}</span>
        );
      })}
    </div>
  );
};

// a panel: dark room with a label, its contents drawn in local 1320x720 space
const Panel: React.FC<{ y: number; id: string; label: string; sub: string; dark?: number; children: React.ReactNode }> = ({ y, id, label, sub, dark = 0, children }) => (
  <g transform={`translate(${PX} ${y})`}>
    <clipPath id={id}><rect width={PW} height={PH} rx={22} /></clipPath>
    <g clipPath={`url(#${id})`}>
      <rect width={PW} height={PH} fill={mix(PANEL, "#141418", dark)} />
      <rect x={760} y={90} width={300} height={260} rx={8} fill={PANEL2} stroke={WALL_LINE} strokeWidth={8} />
      <path d="M 760,220 L 1060,220 M 910,90 L 910,350" stroke={WALL_LINE} strokeWidth={6} />
      <rect y={FLOOR_Y} width={PW} height={PH - FLOOR_Y} fill={FLOOR} />
      <line x1={0} y1={FLOOR_Y} x2={PW} y2={FLOOR_Y} stroke="#050507" strokeWidth={6} />
      {children}
      <rect width={PW} height={PH} fill="#000" opacity={dark * 0.35} />
    </g>
    <rect width={PW} height={PH} rx={22} fill="none" stroke="#3c3c44" strokeWidth={4} />
    <text x={36} y={64} {...FONT} fontSize={46} fill={TXT}>{label}</text>
    <text x={36} y={104} {...FONT} fontSize={28} fill={DIM}>{sub}</text>
  </g>
);
// the savings jar with a € amount tag
const Jar: React.FC<{ x: number; level: number; amount?: string }> = ({ x, level, amount }) => (
  <g>
    <rect x={x - 80} y={FLOOR_Y - 250} width={160} height={250} rx={30} fill="#3a3f48" stroke="#c9ccd4" strokeWidth={6} opacity={0.95} />
    {level > 0 && <rect x={x - 66} y={FLOOR_Y - 14 - 220 * level} width={132} height={220 * level} rx={18} fill={GOLD} opacity={0.9} />}
    {level > 0 && Array.from({ length: Math.ceil(level * 5) }, (_, k) => <circle key={k} cx={x - 40 + (k % 3) * 40} cy={FLOOR_Y - 30 - k * 36} r={12} fill="#ffe08a" opacity={0.8} />)}
    <rect x={x - 70} y={FLOOR_Y - 280} width={140} height={36} rx={8} fill="#6a6d76" stroke="#c9ccd4" strokeWidth={5} />
    {amount && <g><rect x={x - 82} y={FLOOR_Y - 360} width={164} height={64} rx={14} fill={TXT} /><text x={x} y={FLOOR_Y - 315} textAnchor="middle" {...FONT} fontSize={40} fill={INK}>{amount}</text></g>}
  </g>
);
// washing machine; broken 0..1 shakes it and puffs smoke
const Washer: React.FC<{ x: number; F: number; broken: number }> = ({ x, F, broken }) => {
  const sh = broken > 0 && broken < 1 ? Math.sin(F * 2.2) * 10 : 0;
  return (
    <g transform={`translate(${x + sh} 0)`}>
      <rect x={-110} y={FLOOR_Y - 280} width={220} height={280} rx={16} fill="#d8d8dc" stroke={INK} strokeWidth={7} />
      <rect x={-110} y={FLOOR_Y - 280} width={220} height={56} rx={16} fill="#bfbfc6" stroke={INK} strokeWidth={7} />
      <circle cx={0} cy={FLOOR_Y - 120} r={70} fill="#4a5060" stroke={INK} strokeWidth={8} />
      {broken >= 1 && <path d="M -40,-160 L -6,-120 L -24,-104 L 14,-70" transform={`translate(0 ${FLOOR_Y})`} stroke="#fbfbf8" strokeWidth={6} fill="none" />}
      {broken > 0 && [0, 1, 2].map((k) => <circle key={k} cx={40 + k * 20} cy={FLOOR_Y - 300 - ((F * 3 + k * 20) % 90)} r={18 + k * 6} fill="#8e8e96" opacity={0.6 * Math.min(1, broken * 2)} />)}
    </g>
  );
};
const MoneyPile: React.FC<{ x: number; t: number }> = ({ x, t }) => t <= 0 ? null : (
  <g transform={`translate(${x} ${FLOOR_Y - 160}) scale(${Math.min(1, t * 1.2)})`}>
    {[0, 1, 2, 3, 4].map((k) => <Coin key={k} x={(k % 3) * 46 - 46} y={-Math.floor(k / 3) * 40} s={0.9} />)}
  </g>
);
const Bubble: React.FC<{ x: number; y: number; t: number; children: React.ReactNode }> = ({ x, y, t, children }) => t <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${Math.min(1, t * 1.2)})`}>
    <circle r={80} fill={TXT} stroke={INK} strokeWidth={6} />
    <circle cx={-70} cy={90} r={16} fill={TXT} stroke={INK} strokeWidth={5} /><circle cx={-96} cy={124} r={9} fill={TXT} stroke={INK} strokeWidth={4} />
    {children}
  </g>
);
const DebtBall: React.FC<{ x: number; t: number }> = ({ x, t }) => t <= 0 ? null : (
  <g opacity={Math.min(1, t * 2)}>
    <path d={`M ${x + 220},${FLOOR_Y - 20} Q ${x + 120},${FLOOR_Y + 10} ${x + 40},${FLOOR_Y - 60}`} fill="none" stroke="#6a6d76" strokeWidth={8} strokeDasharray="18 8" />
    <circle cx={x} cy={FLOOR_Y - 70} r={70 * Math.min(1, t * 1.3)} fill="#3a3f48" stroke="#c9ccd4" strokeWidth={6} />
    <Pct x={x} y={FLOOR_Y - 70} s={1} color={RED} />
  </g>
);
const Timer: React.FC<{ f: number }> = ({ f }) => {
  const m = f < 473 ? 0 : f < 653 ? 1 : f < 838 ? 4 : 8;
  const flash = [473, 653, 838].some((t) => f >= t && f < t + 10) ? 1.12 : 1;
  return (
    <g transform={`translate(${VW / 2} ${(PY_TOP + PH + PY_BOT) / 2}) scale(${flash})`}>
      <rect x={-130} y={-46} width={260} height={92} rx={46} fill={BG} stroke={TXT} strokeWidth={6} />
      <text x={0} y={16} textAnchor="middle" {...FONT} fontSize={46} fill={TXT}>MES {m}</text>
    </g>
  );
};

// ---------- the split-screen part (f < 1186) ----------
const Split: React.FC<{ f: number }> = ({ f }) => {
  // TOP: saves 50 € on payday
  const pay = pop(f, 66, 12);
  const jarLevel = f < 285 ? 0 : f < 473 ? 0.12 : f < 653 ? 0.12 : f < 690 ? 0.12 : f < 975 ? lerp(0.12, 0.55, eio(ramp(f, 690, 712))) : lerp(0.55, 0.12, eio(ramp(f, 975, 1000)));
  const jarAmt = f < 285 ? undefined : f < 690 ? "50 €" : f < 975 ? "200 €" : f < 1000 ? undefined : "50 €";
  const topLabel = f < 140 ? "PERSONA A" : "50 € AL MES";
  const topSub = f < 255 ? "MISMO SUELDO" : f < 473 ? "APARTA 50 € AL COBRAR" : f < 838 ? "AHORRA PRIMERO" : f < 956 ? "SE ROMPE LA LAVADORA" : "PAGA CON EL BOTE";
  const botLabel = f < 140 ? "PERSONA B" : "SI SOBRA";
  const botSub = f < 255 ? "MISMO SUELDO" : f < 473 ? "AHORRARÁ LO QUE SOBRE" : f < 653 ? "NO SOBRÓ NADA" : f < 838 ? "CENAS, CAPRICHOS" : f < 1061 ? "SE ROMPE LA LAVADORA" : "TARJETA DE CRÉDITO";
  const broke = ramp(f, 870, 895);
  const showWasher = f >= 838;
  const topCalm = f > 1000;
  const botWorry = f > 1085;
  const spendIcons = [[769, "plate"], [797, "bag"]] as const;
  return (
    <g>
      <Panel y={PY_TOP} id="pt" label={topLabel} sub={topSub}>
        <MoneyPile x={420} t={pay * (1 - ramp(f, 380, 400))} />
        {f >= 274 && f < 300 && <Coin x={lerp(420, 700, ramp(f, 274, 296))} y={lerp(FLOOR_Y - 200, FLOOR_Y - 260, ramp(f, 274, 296)) - Math.sin(ramp(f, 274, 296) * Math.PI) * 80} spin={f * 0.4} />}
        {f >= 685 && f < 712 && [0, 1, 2].map((k) => <Coin key={k} x={lerp(420, 700, ramp(f, 685 + k * 6, 700 + k * 6))} y={FLOOR_Y - 260 - Math.sin(ramp(f, 685 + k * 6, 700 + k * 6) * Math.PI) * 80} s={0.8} spin={f * 0.4} />)}
        {f >= 970 && f < 1004 && [0, 1, 2].map((k) => { const t = ramp(f, 972 + k * 8, 990 + k * 8); return t > 0 && t < 1 ? <Coin key={k} x={lerp(700, 1120, t)} y={FLOOR_Y - 280 - Math.sin(t * Math.PI) * 90} s={0.8} spin={f * 0.4} /> : null; })}
        <Jar x={700} level={jarLevel} amount={jarAmt} />
        {showWasher && <Washer x={1120} F={f} broken={f < 975 ? broke : 1 - ramp(f, 1000, 1020)} />}
        <Top x={260} y={FLOOR_Y} s={1.15} facing={1} blink={blinkAt(f, 2)} look={[10, 4]}
          mood={f > 874 && f < 975 ? "surprised" : topCalm ? "happy" : f > 285 ? "happy" : "neutral"}
          armR={keys(f, [[255, 10], [272, 80], [296, 80], [310, 10], [680, 10], [690, 80], [712, 10], [965, 10], [975, 80], [1004, 10]])} elbowR={-10} />
        {topCalm && <Glint x={420} y={FLOOR_Y - 470} t={ramp(f, 1030, 1050)} r={36} />}
      </Panel>
      <Panel y={PY_BOT} id="pb" label={botLabel} sub={botSub} dark={ramp(f, 1061, 1180) * 0.6}>
        <MoneyPile x={420} t={pay * (1 - ramp(f, 560, 600))} />
        <Jar x={700} level={0} amount={f >= 572 && f < 838 ? "0 €" : undefined} />
        {showWasher && <Washer x={1120} F={f} broken={broke} />}
        <Bubble x={420} y={170} t={ramp(f, 400, 412) * (1 - ramp(f, 465, 470))}>
          <rect x={-34} y={-46} width={68} height={92} rx={14} fill="none" stroke={INK} strokeWidth={6} strokeDasharray="12 8" />
          <text x={0} y={18} textAnchor="middle" {...FONT} fontSize={56} fill={INK}>?</text>
        </Bubble>
        {spendIcons.map(([at, kind], k) => {
          const t = pop(f, at - 4, 10) * (1 - ramp(f, 830, 838));
          if (t <= 0) return null;
          return (
            <g key={k} transform={`translate(${470 + k * 170} 150) scale(${t})`}>
              <circle r={70} fill={TXT} stroke={INK} strokeWidth={6} />
              {kind === "plate" ? <g><ellipse cx={0} cy={6} rx={46} ry={26} fill="#fbfbf8" stroke={INK} strokeWidth={5} /><path d="M -60,-30 L -60,30 M 60,-30 L 60,30" stroke={INK} strokeWidth={6} /></g>
                : <g><path d="M -34,-20 L 34,-20 L 40,42 L -40,42 Z" fill={GOLD} stroke={INK} strokeWidth={5} /><path d="M -16,-20 Q -16,-46 0,-46 Q 16,-46 16,-20" fill="none" stroke={INK} strokeWidth={5} /></g>}
            </g>
          );
        })}
        {f >= 1080 && f < 1100 && <g transform={`translate(${lerp(380, 1120, ramp(f, 1080, 1096))} ${FLOOR_Y - 330}) rotate(-12)`}><rect x={-60} y={-38} width={120} height={76} rx={10} fill="#3b6fd8" stroke={INK} strokeWidth={5} /><rect x={-44} y={-16} width={22} height={16} rx={3} fill={GOLD} /></g>}
        <DebtBall x={560} t={ramp(f, 1140, 1165)} />
        <Bot x={260} y={FLOOR_Y} s={1.15} facing={1} blink={blinkAt(f, 1)} look={[10, f > 600 ? 10 : 2]}
          mood={f > 874 && f < 1085 ? "surprised" : botWorry ? "sad" : f > 600 ? "worried" : "neutral"} sweat={botWorry ? 1 : 0}
          armR={keys(f, [[1060, 10], [1078, 80], [1100, 20]])} armL={f > 596 && f < 620 ? -70 : -10} headTilt={botWorry ? 12 : 0} bob={botWorry ? -10 : 0} />
      </Panel>
      <Timer f={f} />
    </g>
  );
};

// ---------- the night walk (f ≥ 1186): side by side, A upright and light, B slumped dragging the % ball ----------
const Walk: React.FC<{ f: number }> = ({ f }) => {
  const F = f - 1186;
  const z = lerp(1, 1.08, eio(ramp(f, 1186, 1480)));
  const close = ramp(f, 1478, 1500);
  return (
    <g transform={`translate(${VW / 2} ${VH / 2}) scale(${z}) translate(${-VW / 2} ${-VH / 2})`}>
      <rect width={VW} height={VH} fill="#141418" />
      {Array.from({ length: 9 }, (_, k) => {
        const w = 140 + rnd("cw" + k) * 120, h = 600 + rnd("ch" + k) * 700, x = ((k * 170 - F * 2) % 1700 + 1700) % 1700 - 160;
        return <g key={k}><rect x={x} y={1880 - h} width={w} height={h} fill="#1f1f25" />
          {Array.from({ length: 12 }, (_, j) => rnd("lw" + k + j) > 0.55 ? <rect key={j} x={x + 20 + (j % 3) * 40} y={1880 - h + 40 + Math.floor(j / 3) * 120} width={18} height={26} fill="#e8e8e8" opacity={0.35} /> : null)}</g>;
      })}
      {[300, 1140].map((lx, k) => <g key={k}><path d={`M ${lx},1880 L ${lx},1200 L ${lx + 70},1200`} stroke="#3a3a42" strokeWidth={14} fill="none" /><circle cx={lx + 70} cy={1210} r={16} fill="#fff6d6" /><circle cx={lx + 70} cy={1300} r={260} fill="#fff6d6" opacity={0.06} /></g>)}
      <rect y={1880} width={VW} height={VH - 1880} fill="#0a0a0d" />
      <line x1={0} y1={1880} x2={VW} y2={1880} stroke="#2a2a30" strokeWidth={8} />
      <g opacity={1 - close}>
        <DebtWalk F={F} />
        <Top x={960} y={1880} s={1.5} facing={1} walk={F * 0.3} blink={blinkAt(f, 2)} mood="happy" look={[10, -4]} />
      </g>
      {close > 0 && <g opacity={close}>
        <Top x={520} y={2350} s={2.6} facing={1} blink={blinkAt(f, 2)} mood="happy" look={[6, 0]} />
        <Bot x={1000} y={2350} s={2.6} facing={-1} blink={blinkAt(f, 1)} mood="worried" look={[6, 0]} />
        <Glint x={720} y={1250} t={ramp(f, 1520, 1540)} r={50} />
      </g>}
    </g>
  );
};
const DebtWalk: React.FC<{ F: number }> = ({ F }) => (
  <g>
    <path d={`M 470,1866 Q 340,1900 230,1820`} fill="none" stroke="#6a6d76" strokeWidth={9} strokeDasharray="18 8" />
    <circle cx={200} cy={1800} r={80} fill="#3a3f48" stroke="#c9ccd4" strokeWidth={6} />
    <Pct x={200} y={1800} s={1.1} color={RED} />
    <Bot x={480} y={1880} s={1.5} facing={1} walk={F * 0.16} blink={blinkAt(F, 1)} mood="sad" sweat={0.8} look={[6, 14]} headTilt={18} bob={-26} />
  </g>
);

export const MismoSueldoFilm: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, MISMO_FRAMES - 16, MISMO_FRAMES - 1));
  const cut = Math.max(0, 1 - Math.abs(f - 1186) / 6); // quick dip at the cut to the walk
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Soundtrack total={MISMO_FRAMES} voice={staticFile("projects/mismo-sueldo/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={MISMO_FRAMES} amb="amb_room_tone" ambVol={0.3} sfx={SFX} />
      <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{ position: "absolute", inset: 0 }}>
        <rect width={VW} height={VH} fill={BG} />
        {f < 1186 ? <Split f={f} /> : <Walk f={f} />}
      </svg>
      <TopCaption f={f} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: Math.max(fade, cut) }} />
    </AbsoluteFill>
  );
};
