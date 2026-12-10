import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Sfx, Soundtrack } from "../mariposas/kit";
import { Captions9x16, ramp } from "./kit3d";

// Vertical 3D film shell: one ThreeCanvas, shots chosen by frame (each renders its own scene + camera), narration/music/SFX mix,
// big captions and fades. Every shot gets its local frame F (frames since the film start, not since the shot start).
export type Shot3D = { from: number; to: number; bg?: string; render: (F: number, t: number) => React.ReactNode };
export const W9 = 1080, H9 = 1920;
export const Film3D: React.FC<{ slug: string; total: number; voiceEnd: number; words: [number, number, string][]; chunks: [number, number][]; sfx: Sfx[]; shots: Shot3D[]; overlay?: (f: number) => React.ReactNode; music?: string; amb?: string }> =
  ({ slug, total, voiceEnd, words, chunks, sfx, shots, overlay, music = "music_hope", amb = "amb_room_tone" }) => {
    const f = useCurrentFrame();
    const sh = shots.find((s) => f >= s.from && f < s.to) ?? shots[shots.length - 1];
    const t = ramp(f, sh.from, sh.to);
    const fade = Math.max(1 - ramp(f, 0, 8), ramp(f, total - 16, total - 1));
    const cut = Math.max(0, 1 - (f - sh.from) / 4) * (sh.from > 0 ? 0.6 : 0);
    return (
      <AbsoluteFill style={{ backgroundColor: sh.bg ?? "#1b1624" }}>
        <Soundtrack total={total} voice={staticFile(`projects/${slug}/narration.wav`)} voiceEnd={voiceEnd} music={music} musicLen={total} amb={amb} ambVol={0.35} sfx={sfx} />
        <ThreeCanvas width={W9} height={H9} shadows camera={{ fov: 40, near: 0.05, far: 200 }} gl={{ antialias: true }}>
          <color attach="background" args={[sh.bg ?? "#1b1624"]} />
          {sh.render(f, t)}
        </ThreeCanvas>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(5,7,13,0.55) 100%)" }} />
        {overlay?.(f)}
        <Captions9x16 f={f} words={words} chunks={chunks} />
        <AbsoluteFill style={{ backgroundColor: "#fff", opacity: cut * 0.25 }} />
        <AbsoluteFill style={{ backgroundColor: "#000", opacity: fade }} />
      </AbsoluteFill>
    );
  };
