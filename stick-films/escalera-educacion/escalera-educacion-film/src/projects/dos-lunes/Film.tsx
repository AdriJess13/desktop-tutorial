import React from "react";
import { Sfx } from "./kit";
import { VersusConfig, VersusFilm } from "./versus";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "Dos lunes" (16:9, Spanish) — "Dos caminos" series: two friends want to get fit. One says "I'll start on Monday"; the other does ten
// push-ups today. Monday passes, and another, and another (calendar pages flip): one is still waiting for the perfect Monday, the other
// now does fifty and climbs the stairs without getting tired. The best Monday to start is today.
// Key frames: "Dos amigos" f20–27 · "el lunes empiezo" f118–133 · "El otro hace diez flexiones hoy" f161–211 · "Solo diez" f232–238 ·
// "Pasa un lunes" f267–279 · "otro" f310 · "otro" f341 · "esperando el lunes perfecto" f389–413 · "cincuenta" f469 ·
// "sube las escaleras" f507–524 · "sin cansarse" f536–542 · "El mejor lunes" f581–596 · "es hoy" f645–650 · "Entonces" f680 · "tu lunes" f725–729.
export const FILM_FRAMES = VOICE_END + 100;
const SFX: Sfx[] = [
  [118, "sfx_paper", 0.3], [197, "sfx_breath", 0.35], [238, "sfx_breath", 0.3], [267, "sfx_paper", 0.35], [310, "sfx_paper", 0.35],
  [341, "sfx_paper", 0.35], [469, "sfx_breath", 0.3], [507, "sfx_whoosh", 0.15], [542, "sfx_heart_chime", 0.3], [650, "sfx_heart_chime", 0.35],
  [729, "sfx_heart_chime", 0.25],
];
const CFG: VersusConfig = {
  slug: "dos-lunes", voiceEnd: VOICE_END, words: WORDS, chunks: CHUNKS, sfx: SFX, introTo: 85, outroFrom: 678, finalStairs: 5,
  stages: [
    { from: 85, to: 158, L: "wait", R: "stand", Lmood: "sly", focus: 1 },
    { from: 158, to: 262, L: "phone", R: "pushup", focus: 2, stairs: [0, 1] },
    { from: 262, to: 372, L: "wait", R: "gym", flash: true, stairs: [0, 2] },
    { from: 372, to: 440, L: "wait", R: "gym", focus: 1, stairs: [0, 3] },
    { from: 440, to: 500, L: "tv", R: "pushup", focus: 2, flash: true, night: [0.5, 0.3], stairs: [0, 4] },
    { from: 500, to: 578, L: "sad", R: "stairsUp", stairs: [0, 0] },
    { from: 578, to: 678, L: "think", R: "win", stairs: [0, 5] },
  ],
};
export const DosLunesFilm: React.FC = () => <VersusFilm cfg={CFG} total={FILM_FRAMES} />;
