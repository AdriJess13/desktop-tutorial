// Time-warp between the narration the shots were timed to (OLD_WORDS) and the current narration (WORDS).
// warp(f): composition frame → the frame the shots were written for. unwarp(f): the other way (for SFX).
import { OLD_VOICE_END, OLD_WORDS, VOICE_END, WORDS } from "./words";
const pairs: [number, number][] = [[0, 0]];
WORDS.forEach((w, i) => { const o = OLD_WORDS[i][0]; if (w[0] > pairs[pairs.length - 1][0] && o > pairs[pairs.length - 1][1]) pairs.push([w[0], o]); });
pairs.push([VOICE_END, OLD_VOICE_END]);
const interp = (f: number, A: [number, number][], from: 0 | 1) => {
  const to = 1 - from;
  if (f <= A[0][from]) return f;
  for (let k = 0; k < A.length - 1; k++) if (f <= A[k + 1][from]) {
    const t = (f - A[k][from]) / Math.max(1e-6, A[k + 1][from] - A[k][from]);
    return A[k][to] + t * (A[k + 1][to] - A[k][to]);
  }
  return A[A.length - 1][to] + (f - A[A.length - 1][from]);
};
export const warp = (f: number) => Math.round(interp(f, pairs, 0) * 100) / 100;
export const unwarp = (f: number) => Math.round(interp(f, pairs, 1));
