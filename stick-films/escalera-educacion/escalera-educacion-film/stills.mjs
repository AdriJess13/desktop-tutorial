// node stills.mjs <slug> <outdir> <frame,frame,...> — renders PNG stills at 0.375 scale (960x540) and a contact sheet
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { execSync } from "child_process";
const [slug, out, frames] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: `src/projects/${slug}/entry.tsx`, publicDir: "public" });
const comp = await selectComposition({ serveUrl, id: `${slug}-FILM`, browserExecutable: "/opt/pw-browsers/chromium_headless_shell", chromiumOptions: { gl: "swangle" } });
execSync(`mkdir -p ${out}`);
const fs = frames.split(",").map(Number);
for (const [i, frame] of fs.entries()) {
  await renderStill({ composition: comp, serveUrl, frame, output: `${out}/s${String(i).padStart(2, "0")}_${frame}.png`, scale: 0.375, browserExecutable: "/opt/pw-browsers/chromium_headless_shell", chromiumOptions: { gl: "swangle" } });
}
execSync(`ffmpeg -v error -y -pattern_type glob -i '${out}/s*.png' -vf tile=3x${Math.ceil(fs.length / 3)}:padding=6 -frames:v 1 ${out}/sheet.jpg`);
console.log("ok", fs.length);
