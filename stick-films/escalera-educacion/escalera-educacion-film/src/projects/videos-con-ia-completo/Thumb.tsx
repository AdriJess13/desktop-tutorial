import React from "react";
import { AbsoluteFill } from "remotion";
import { INK, VH, VW } from "../el-samurai/kit";
import { Bulb, ChatScreen, Defs, Desk, GOLD, GROUND, Laptop, Mic, Phone, ScriptPage, Studio, You } from "../_tuto/set";
// thumbnail for the full 4-step guide
export const VideosConIaThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#2e2840" }}>
    <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
      <Defs />
      <g transform="translate(0 200)"><Studio f={0} warm={1} /><Desk x={1700} w={1200} /><Laptop x={1850} s={1.2}><ChatScreen F={400} at={255} lines={10} pick={4} /></Laptop><Mic x={1250} y={1230 - 330} s={1.1} on={1} /></g>
      <You x={650} y={GROUND + 200} s={2.3} facing={1} blink={1} mood="happy" look={[14, -6]} armR={95} elbowR={-40} holdR={<g transform="translate(60 -80) scale(0.6)"><ScriptPage x={0} y={0} F={2000} at={0} n={8} /></g>} />
      <Bulb x={260} y={560} k={1} s={0.9} />
      <g transform="translate(2350 900) scale(0.55)"><Phone x={0} y={0} /></g>
      <text x={1280} y={210} textAnchor="middle" fontFamily="InterLocal" fontWeight={800} fontSize={190} transform="rotate(-2 1280 210)" fill={GOLD} stroke={INK} strokeWidth={22} paintOrder="stroke" strokeLinejoin="round">VÍDEOS CON IA</text>
      <text x={1280} y={370} textAnchor="middle" fontFamily="InterLocal" fontWeight={800} fontSize={120} fill="#ffffff" stroke={INK} strokeWidth={16} paintOrder="stroke" strokeLinejoin="round">GUÍA COMPLETA · 4 PASOS</text>
    </svg>
  </AbsoluteFill>
);
