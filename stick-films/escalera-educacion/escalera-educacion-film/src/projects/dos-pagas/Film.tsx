import React from "react";
import { Sfx } from "./kit";
import { VersusConfig, VersusFilm } from "./versus";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "Dos pagas" (16:9, Spanish) — "Dos caminos" series: two friends, the same allowance. One spends it all the first weekend (bags,
// coins flying off); the other keeps a part in a piggy bank. A year on: a grey pile of things never used vs a full piggy bank. Five
// years on: empty pockets, asking to borrow vs stacks of coins and a choice. Same money; the habit changed.
// Key frames: "Dos amigos" f20–27 · "misma paga" f63–75 · "Uno se lo gasta" f121–135 · "El otro guarda" f205–221 · "Solo una parte" f262–284 ·
// "Un año después" f317–329 · "El otro, una hucha llena" f425–464 · "Cinco años" f497–512 · "pide prestado" f560–567 · "El otro elige" f598–620 ·
// "Tenían lo mismo" f682–700 · "hábito" f761 · "Entonces" f800 · "próxima paga" f857–871.
export const FILM_FRAMES = VOICE_END + 100;
const SFX: Sfx[] = [
  [75, "sfx_coin", 0.4], [135, "sfx_cash", 0.35], [149, "sfx_cash", 0.3], [221, "sfx_coin", 0.45], [284, "sfx_coin", 0.4],
  [317, "sfx_whoosh", 0.15], [381, "sfx_paper", 0.3], [453, "sfx_heart_chime", 0.3], [497, "sfx_whoosh", 0.15], [560, "sfx_unfold", 0.3],
  [620, "sfx_cash", 0.35], [761, "sfx_reveal_hit", 0.2], [871, "sfx_coin", 0.35],
];
const CFG: VersusConfig = {
  slug: "dos-pagas", voiceEnd: VOICE_END, words: WORDS, chunks: CHUNKS, sfx: SFX, introTo: 118, outroFrom: 797, finalStairs: 5,
  stages: [
    { from: 118, to: 202, L: "spend", R: "stand", focus: 1 },
    { from: 202, to: 314, L: "spend", R: "save", focus: 2, stairs: [0, 1] },
    { from: 314, to: 422, L: "junk", R: "save", flash: true, stairs: [0, 2] },
    { from: 422, to: 494, L: "junk", R: "piggy", stairs: [0, 3] },
    { from: 494, to: 595, L: "borrow", R: "piggy", flash: true, focus: 1, stairs: [0, 4] },
    { from: 595, to: 680, L: "borrow", R: "rich", focus: 2, stairs: [0, 5] },
    { from: 680, to: 797, L: "sad", R: "win", stairs: [0, 5] },
  ],
};
export const DosPagasFilm: React.FC = () => <VersusFilm cfg={CFG} total={FILM_FRAMES} />;
