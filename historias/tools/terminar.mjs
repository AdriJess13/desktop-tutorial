// node tools/terminar.mjs [lego|zapatillas]
// Termina los Shorts: renderiza los trozos de 150 fotogramas que falten en render/<id>/,
// los une y les pone el audio ya mezclado (render/<id>-audio.flac) -> <id>-short.mp4
// Necesita: Node 18+, `npm i playwright` (+ `npx playwright install chromium`) y ffmpeg en el PATH.
// En un ordenador con tarjeta gráfica: GPU=1 node tools/terminar.mjs  (abre una ventana de Chromium; no la cierres)
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const STORIES = { lego: { page: 'lego.html', vo: 'voz/lego.json' }, zapatillas: { page: 'zapatillas.html', vo: 'voz/zapatillas.json' }, burbujas: { page: 'burbujas.html', vo: 'voz/burbujas.json' }, postit: { page: 'postit.html', vo: 'voz/postit.json' } };
const only = process.argv[2]; const CH = 150, FPS = 30, SAMPLES = process.env.SAMPLES || '6';
const run = (cmd, args, env = {}) => { const r = spawnSync(cmd, args, { cwd: ROOT, stdio: 'inherit', env: { ...process.env, ...env } }); if (r.status !== 0) throw new Error(`${cmd} ${args.join(' ')} falló`); };
for (const [id, s] of Object.entries(STORIES)) {
  if (only && only !== id) continue;
  const total = Math.round(JSON.parse(fs.readFileSync(path.join(ROOT, s.vo))).duration * FPS);
  const dir = path.join(ROOT, 'render', id); fs.mkdirSync(dir, { recursive: true });
  for (let a = 0; a < total; a += CH) {
    const out = path.join(dir, `c${String(a).padStart(5, '0')}.mp4`); if (fs.existsSync(out)) continue;
    const tmp = path.join(dir, 'tmp.mp4'); console.log(`== ${id}: fotogramas ${a}-${Math.min(a + CH, total)} de ${total}`);
    run('node', ['tools/render.mjs', SAMPLES, tmp, String(a), String(Math.min(a + CH, total))], { PAGE: s.page }); fs.renameSync(tmp, out);
  }
  const list = path.join(dir, 'list.txt');
  fs.writeFileSync(list, fs.readdirSync(dir).filter((f) => /^c\d+\.mp4$/.test(f)).sort().map((f) => `file '${path.join(dir, f).replace(/\\/g, '/')}'`).join('\n'));
  run('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-i', path.join(ROOT, 'render', `${id}-audio.flac`), '-map', '0:v', '-map', '1:a',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', `${id}-short.mp4`]);
  console.log(`LISTO: historias/${id}-short.mp4`);
}
