import React from "react";
import { Sfx } from "./kit";
import { VersusConfig, VersusFilm } from "./versus";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "Dos estudiantes" (16:9, Spanish) — "Dos caminos" series: same class, same exam in a month. One says there's plenty of time and
// scrolls, games, sleeps late and panics the night before; the other studies twenty minutes a day, understands it by week three and
// sleeps calmly. Exam day: a red cross vs a green tick. The staircase under the worker grows a step each stage.
// Key frames: "Dos estudiantes" f20–27 · "Uno dice" f169 · "El otro abre el libro" f248–274 · "Semana uno" f353 · "Semana tres" f461 ·
// "La noche antes" f598 · "El examen" f739 · "treinta días" f826 · "Entonces" f868 · "eres hoy" f921–927.
export const FILM_FRAMES = VOICE_END + 100;
const SFX: Sfx[] = [
  [20, "sfx_whoosh", 0.12], [169, "sfx_phone_buzz", 0.25], [262, "sfx_page", 0.4], [353, "sfx_whoosh", 0.15], [431, "sfx_pencil", 0.3],
  [461, "sfx_whoosh", 0.15], [567, "sfx_heart_chime", 0.25], [598, "sfx_clock_tick", 0.4], [739, "sfx_reveal_hit", 0.3], [764, "sfx_heart_chime", 0.3],
  [826, "sfx_reveal_hit", 0.15], [921, "sfx_heart_chime", 0.25],
];
const CFG: VersusConfig = {
  slug: "dos-estudiantes", voiceEnd: VOICE_END, words: WORDS, chunks: CHUNKS, sfx: SFX, introTo: 165, outroFrom: 865, finalStairs: 5,
  stages: [
    { from: 165, to: 245, L: "phone", R: "stand", Lmood: "sly", focus: 1 },
    { from: 245, to: 350, L: "phone", R: "study", focus: 2, stairs: [0, 1] },
    { from: 350, to: 458, L: "game", R: "study", flash: true, stairs: [0, 2], night: [0.7, 0.4] },
    { from: 458, to: 595, L: "sleep", R: "study", Rmood: "happy", flash: true, stairs: [0, 3], night: [0, 0.2] },
    { from: 595, to: 735, L: "panic", R: "sleepCalm", flash: true, stairs: [0, 4], night: [1, 1] },
    { from: 735, to: 865, L: "examBad", R: "examGood", flash: true, stairs: [0, 5], night: [0.2, 0] },
  ],
};
export const DosEstudiantesFilm: React.FC = () => <VersusFilm cfg={CFG} total={FILM_FRAMES} />;
