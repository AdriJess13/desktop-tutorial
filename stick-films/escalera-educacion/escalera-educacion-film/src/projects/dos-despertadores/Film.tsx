import React from "react";
import { Sfx } from "./kit";
import { VersusConfig, VersusFilm } from "./versus";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "Dos despertadores" (16:9, Spanish) — "Dos caminos" series: six a.m., two alarms ring. One hits snooze and arrives late, running,
// no breakfast; the other gets up, cold water, goes running, arrives early and calm. A year on: one still says "tomorrow" (a calendar
// flipping), the other wakes before the alarm. It's not the alarm, it's what you do when it rings.
// Key frames: "Seis de la mañana" f22–37 · "Suenan dos despertadores" f68–87 · "Uno lo apaga" f128–137 · "El otro se levanta" f219–236 ·
// "Sale a correr" f303–313 · "Uno llega tarde" f339–353 · "El otro llega temprano" f440–459 · "Un año después" f553–566 ·
// "El otro ya no necesita" f675–705 · "No es el despertador" f759 · "Entonces" f871 · "a las seis" f923–929.
export const FILM_FRAMES = VOICE_END + 100;
const SFX: Sfx[] = [
  [68, "sfx_phone_buzz", 0.45], [128, "sfx_hand", 0.4], [169, "sfx_breath", 0.3], [236, "sfx_whoosh", 0.15], [265, "sfx_page", 0.0],
  [303, "sfx_whoosh", 0.15], [339, "sfx_clock_fast", 0.4], [440, "sfx_heart_chime", 0.25], [553, "sfx_whoosh", 0.15], [632, "sfx_paper", 0.3],
  [705, "sfx_heart_chime", 0.3], [838, "sfx_phone_buzz", 0.25], [929, "sfx_heart_chime", 0.25],
].filter((s) => (s[2] as number) > 0) as Sfx[];
const CFG: VersusConfig = {
  slug: "dos-despertadores", voiceEnd: VOICE_END, words: WORDS, chunks: CHUNKS, sfx: SFX, introTo: 120, outroFrom: 868, finalStairs: 5,
  stages: [
    { from: 120, to: 215, L: "snooze", R: "snooze", Rmood: "neutral", focus: 1, night: [0.8, 0.8] },
    { from: 215, to: 335, L: "sleep", R: "rise", focus: 2, night: [0.7, 0.6], stairs: [0, 1] },
    { from: 335, to: 438, L: "rush", R: "run", flash: true, night: [0.2, 0.4], stairs: [0, 2] },
    { from: 438, to: 550, L: "rush", R: "calm", night: [0.1, 0.1], stairs: [0, 3] },
    { from: 550, to: 672, L: "wait", R: "run", flash: true, night: [0.3, 0.2], stairs: [0, 4] },
    { from: 672, to: 868, L: "sleep", R: "win", night: [0.6, 0.1], stairs: [0, 5] },
  ],
};
export const DosDespertadoresFilm: React.FC = () => <VersusFilm cfg={CFG} total={FILM_FRAMES} />;
