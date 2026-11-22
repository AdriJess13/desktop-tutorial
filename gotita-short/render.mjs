#!/usr/bin/env node
// Renders gotita.html (or historia.html) into an MP4: 1080 x 1920, 30 fps, H.264, with its sound mixed to about -15 LUFS.
//
//   npm install            (once: installs Playwright, its Chromium and ffmpeg)
//   npm run render         (writes gotita.mp4 next to this file)
//
// Options: --page=historia.html renders the story version (writes historia.mp4), --seconds=5 renders only the first 5 seconds (a quick test), --samples=8 uses fewer samples per frame
// (faster, a little rougher), --out=name.mp4 changes the output file, --headed opens a visible browser window.
import { chromium } from 'playwright';
import ffmpegPath from 'ffmpeg-static';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const arg = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const FPS = 30;
const pageFile = arg.page || 'gotita.html';   // gotita.html (first version) or historia.html (the story)
const out = path.resolve(here, arg.out || pageFile.replace(/\.html$/, '.mp4'));
const tmpVideo = out.replace(/\.mp4$/, '') + '.video-tmp.mp4', tmpAudio = out.replace(/\.mp4$/, '') + '.audio-tmp.f32';
const ffmpeg = process.env.FFMPEG_PATH || ffmpegPath;

function run(args, { input } = {}) {
  return new Promise((resolve, reject) => {
    const p = spawn(ffmpeg, args, { stdio: [input ? 'pipe' : 'ignore', 'ignore', 'pipe'] });
    let err = ''; p.stderr.on('data', (d) => { err += d; });
    p.on('close', (code) => (code === 0 ? resolve(err) : reject(new Error('ffmpeg failed:\n' + err.slice(-2000)))));
    if (input) input(p.stdin);
  });
}

const SOFT = /swiftshader|llvmpipe|software|basic render/i;

async function launch(headed, software) {
  const args = ['--ignore-gpu-blocklist', '--enable-gpu', '--enable-gpu-rasterization', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'];
  if (software) args.push('--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader');
  const opts = { headless: !headed, args };
  if (process.env.CHROME_PATH) return chromium.launch({ ...opts, executablePath: process.env.CHROME_PATH });
  for (const channel of ['chrome', 'msedge', 'chromium']) { try { return await chromium.launch({ ...opts, channel }); } catch (e) { /* try the next one */ } }
  return chromium.launch(opts);
}

// opens the page and waits until the scene is built; fails fast if WebGL cannot start
async function open(headed, software) {
  const browser = await launch(headed, software);
  try {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    let failed = null;
    page.on('pageerror', (e) => { console.error('  [página] ' + e.message); if (/WebGL/i.test(e.message)) failed = e.message; });
    page.on('console', (m) => { if (m.type() === 'error' && /WebGL/i.test(m.text())) failed = m.text(); });
    if (process.env.THREE_LOCAL) await page.route('https://cdn.jsdelivr.net/npm/three@0.187.0/build/**', (r) => r.fulfill({ path: path.join(process.env.THREE_LOCAL, path.basename(new URL(r.request().url()).pathname)), contentType: 'text/javascript' }));
    await page.goto(pathToFileURL(path.join(here, pageFile)).href + '?render');
    for (let waited = 0; ; waited += 250) {
      if (await page.evaluate(() => window.ready === true)) break;
      if (failed) throw new Error(failed);
      if (waited > 180000) throw new Error('la escena no terminó de cargar (¿hay conexión a internet? la página carga three.js y la letra desde internet)');
      await new Promise((r) => setTimeout(r, 250));
    }
    if (arg.samples) await page.evaluate((n) => { window.S.samples = n; }, +arg.samples);
    const gpu = await page.evaluate(() => { const gl = window.S.renderer.getContext(), d = gl.getExtension('WEBGL_debug_renderer_info'); return d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : 'desconocido'; });
    return { browser, page, gpu };
  } catch (e) { await browser.close(); throw e; }
}

const t0 = Date.now();
console.log('Abriendo la escena…');
// try in order: without a window, with a window (some systems only give the graphics card to a visible window),
// and last, the software renderer (works everywhere, but slowly)
const attempts = arg.cpu ? [[false, true]] : arg.headed ? [[true, false], [true, true]] : [[false, false], [true, false], [true, true]];
let browser, page, gpu;
for (const [i, [headed, software]] of attempts.entries()) {
  try {
    ({ browser, page, gpu } = await open(headed, software));
    const last = i === attempts.length - 1;
    if (SOFT.test(gpu) && !software && !last) { console.log(`  Este modo no usa la tarjeta gráfica (${gpu}); pruebo de otra forma…`); await browser.close(); continue; }
    break;
  } catch (e) {
    if (i === attempts.length - 1) throw e;
    console.log(`  No se pudo ${headed ? 'con ventana' : 'sin ventana'} (${e.message.split('\n')[0]}); pruebo de otra forma…`);
  }
}
if (attempts.length > 1 && gpu && !SOFT.test(gpu)) console.log('  Si se abre una ventana del navegador, déjala abierta hasta que termine.');
console.log('  Tarjeta gráfica: ' + gpu);
if (SOFT.test(gpu)) console.log('  Aviso: sin tarjeta gráfica el render es muy lento (unos 50 s por fotograma).');

const DURATION = await page.evaluate(() => window.DURATION);
const seconds = Math.min(DURATION, arg.seconds ? +arg.seconds : DURATION);
const frames = Math.round(seconds * FPS);

// ---- picture: every frame rendered on its own clock, captured from the canvas and piped into ffmpeg
console.log(`Renderizando ${frames} fotogramas…`);
const started = Date.now();
await run(['-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', String(FPS), tmpVideo], {
  input: async (stdin) => {
    for (let i = 0; i < frames; i++) {
      const b64 = await page.evaluate(async (t) => {
        window.seek(t);
        const blob = await new Promise((r) => document.getElementById('c').toBlob(r, 'image/png'));
        const bytes = new Uint8Array(await blob.arrayBuffer()); let s = '';
        for (let k = 0; k < bytes.length; k += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(k, k + 0x8000));
        return btoa(s);
      }, i / FPS);
      if (!stdin.write(Buffer.from(b64, 'base64'))) await new Promise((r) => stdin.once('drain', r));
      const done = i + 1, per = (Date.now() - started) / done / 1000, left = Math.round(per * (frames - done));
      process.stdout.write(`\r  ${done}/${frames}  (${per.toFixed(2)} s por fotograma, quedan ~${Math.floor(left / 60)} min ${left % 60} s)   `);
    }
    stdin.end();
  },
});
process.stdout.write('\n');

// ---- sound: the same score the player uses, rendered offline
console.log('Renderizando el sonido…');
const audio = await page.evaluate(async (dur) => {
  const r = await window.SOUND.renderOffline((k) => window.style.sound(k), dur, 48000, { voiceover: false });
  const bytes = new Uint8Array(r.inter.buffer); let s = '';
  for (let k = 0; k < bytes.length; k += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(k, k + 0x8000));
  return btoa(s);
}, seconds);
fs.writeFileSync(tmpAudio, Buffer.from(audio, 'base64'));
await browser.close();

// ---- mix: measure loudness, then bring it to -15 LUFS in one clean linear step, and join it to the picture
console.log('Uniendo imagen y sonido…');
const raw = ['-f', 'f32le', '-ar', '48000', '-ac', '2', '-i', tmpAudio];
const limit = 'alimiter=limit=0.33:attack=4:release=60:level=disabled';   // tame the few loud hits first, so the level can come up cleanly
const measured = await run(['-hide_banner', ...raw, '-af', `${limit},loudnorm=I=-15:TP=-1.5:LRA=11:print_format=json`, '-f', 'null', '-']);
const m = JSON.parse(measured.slice(measured.lastIndexOf('{'), measured.lastIndexOf('}') + 1));
const ok = [m.input_i, m.input_tp, m.input_lra, m.input_thresh, m.target_offset].every((v) => Number.isFinite(+v)) && +m.input_i > -70;   // a clip too short to measure keeps its level
const norm = ok ? `${limit},loudnorm=I=-15:TP=-1.5:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,aresample=48000` : limit;
await run(['-y', '-i', tmpVideo, ...raw, '-af', norm, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]);
fs.rmSync(tmpVideo, { force: true }); fs.rmSync(tmpAudio, { force: true });
console.log(`Listo: ${out}  (${((Date.now() - t0) / 60000).toFixed(1)} min en total)`);
