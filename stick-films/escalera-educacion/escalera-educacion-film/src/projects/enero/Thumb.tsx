import React from "react";
import { AbsoluteFill } from "remotion";
import { CAPTION_FONT, Figure, INK, VH, VW } from "./kit";
import { Icon } from "./Film";

// YouTube thumbnail for "Enero": you buried under a toppling tower of resolutions, "¿OTRA VEZ EN FEBRERO?".
const GOLD = "#ffcf5a";
const GROUND = 1340;
const Outline: React.FC<{ x: number; y: number; size: number; fill: string; children: string; rotate?: number }> = ({ x, y, size, fill, children, rotate = 0 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={size} transform={`rotate(${rotate} ${x} ${y})`}
    fill={fill} stroke={INK} strokeWidth={size * 0.12} paintOrder="stroke" strokeLinejoin="round" style={{ letterSpacing: -2 }}>{children}</text>
);
export const EneroThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#2a2433" }}>
    <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
      <defs><radialGradient id="w"><stop offset="0" stopColor="#ffcf7a" stopOpacity="0.5" /><stop offset="1" stopColor="#ffcf7a" stopOpacity="0" /></radialGradient></defs>
      <rect width={VW} height={VH} fill="#2a2433" />
      <circle cx={1280} cy={900} r={900} fill="url(#w)" />
      <rect y={GROUND} width={VW} height={VH - GROUND} fill="#0a0d1a" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={10} />
      <Figure x={1280} y={GROUND} s={2.0} facing={1} coat="#1fae9c" hair="tuft" mood="surprised" sweat={1} look={[0, -14]} blink={1} armR={150} armL={-150} />
      {[0, 1, 2, 3].map((k) => <Icon key={k} kind={k} x={1280 + (k % 2 ? 1 : -1) * (60 + k * 40)} y={560 - k * 0} s={2.2} />).slice(0, 0)}
      <Icon kind={0} x={1180} y={600} s={2.4} />
      <Icon kind={1} x={1420} y={520} s={2.4} />
      <Icon kind={2} x={1700} y={700} s={2.4} />
      <Icon kind={3} x={860} y={760} s={2.4} />
      <Outline x={1280} y={250} size={190} fill={GOLD} rotate={-2}>¿OTRA VEZ EN FEBRERO?</Outline>
    </svg>
  </AbsoluteFill>
);
