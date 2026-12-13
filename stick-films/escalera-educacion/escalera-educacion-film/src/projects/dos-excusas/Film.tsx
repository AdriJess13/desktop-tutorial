import React from "react";
import { Sfx } from "./kit";
import { VersusConfig, VersusFilm } from "./versus";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "Dos excusas" (16:9, Spanish) — "Dos caminos" series: two people want to learn English. One says "I don't have time" and
// scrolls; the other learns ten words on the bus (word bubbles float from the phone). Month one: one watches series, the other watches
// them with language bubbles. Month six: one still has no time; the other orders a coffee abroad in front of a red double-decker bus.
// Same twenty-four hours: excuses vs ten minutes.
// Key frames: "Dos personas" f20–27 · "Una dice" f94 · "no tengo tiempo" f125–140 · "La otra aprende" f169–190 · "autobús" f233 ·
// "Mes uno" f269 · "en inglés" f385–389 · "Mes seis" f421 · "sin tiempo" f478–483 · "café en Londres" f543–553 ·
// "veinticuatro horas" f632–651 · "excusas" f698 · "diez minutos" f759–766 · "Entonces" f803 · "tiempo, o ganas" f881–910.
export const FILM_FRAMES = VOICE_END + 100;
const SFX: Sfx[] = [
  [94, "sfx_phone_buzz", 0.25], [190, "sfx_page", 0.35], [233, "sfx_whoosh", 0.12], [269, "sfx_whoosh", 0.15], [389, "sfx_heart_chime", 0.25],
  [421, "sfx_whoosh", 0.15], [543, "sfx_heart_chime", 0.3], [632, "sfx_clock_tick", 0.35], [698, "sfx_reveal_hit", 0.15], [766, "sfx_heart_chime", 0.25],
  [910, "sfx_heart_chime", 0.25],
];
const CFG: VersusConfig = {
  slug: "dos-excusas", voiceEnd: VOICE_END, words: WORDS, chunks: CHUNKS, sfx: SFX, introTo: 92, outroFrom: 800, finalStairs: 5,
  stages: [
    { from: 92, to: 166, L: "phone", R: "stand", Lmood: "sly", focus: 1 },
    { from: 166, to: 266, L: "phone", R: "words", focus: 2, stairs: [0, 1] },
    { from: 266, to: 418, L: "tv", R: "tvLearn", flash: true, night: [0.6, 0.6], stairs: [0, 2] },
    { from: 418, to: 506, L: "phone", R: "tvLearn", flash: true, focus: 1, night: [0.4, 0.4], stairs: [0, 3] },
    { from: 506, to: 583, L: "phone", R: "travel", focus: 2, night: [0.4, 0], stairs: [0, 4] },
    { from: 583, to: 727, L: "think", R: "words", night: [0.3, 0.2], stairs: [0, 4] },
    { from: 727, to: 800, L: "sad", R: "win", stairs: [0, 5] },
  ],
};
export const DosExcusasFilm: React.FC = () => <VersusFilm cfg={CFG} total={FILM_FRAMES} />;
