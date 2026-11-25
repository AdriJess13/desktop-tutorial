// node tools/render.mjs <samples> <out.mp4> [fromFrame toFrame]  -> frames from index.html piped into ffmpeg (video only)
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process';
import { serve, openPage } from './serve.mjs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const [samples, out, a, b] = process.argv.slice(2); const PAGE = process.env.PAGE || 'index.html'; const FPS = 30;
const port = 8800 + Math.floor(Math.random() * 100);
const srv = await serve(port);
const { browser, page } = await openPage(chromium, `http://localhost:${port}/${PAGE}?render&samples=${samples}`);
const D = await page.evaluate(() => window.DURATION);
const f0 = a ? +a : 0, f1 = b ? +b : Math.round(D * FPS);
const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '15', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
const start = Date.now();
for (let f = f0; f < f1; f++) {
  const data = await page.evaluate(async (t) => { window.seek(t); return document.getElementById('c').toDataURL('image/jpeg', 0.97); }, f / FPS);
  if (!ff.stdin.write(Buffer.from(data.split(',')[1], 'base64'))) await new Promise((r) => ff.stdin.once('drain', r));
  if (f % 30 === 0) console.log(`frame ${f}/${f1} ${((Date.now() - start) / 1000 / (f - f0 + 1)).toFixed(2)} s/frame`);
}
ff.stdin.end(); await new Promise((r) => ff.on('close', r));
await browser.close(); srv.close(); console.log('done', out);
