// node tools/shots.mjs <samples> <outdir> t1 t2 ... -> JPEG stills rendered with the kit
import { createRequire } from 'node:module'; import fs from 'node:fs';
import { serve, openPage } from './serve.mjs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const [samples, out, ...times] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const srv = await serve(8765);
const t0 = Date.now();
const { browser, page } = await openPage(chromium, `http://localhost:8765/${process.env.PAGE || 'dev.html'}?${process.env.PAGE ? 'render&' : ''}samples=${samples}`);
console.log('ready in', ((Date.now() - t0) / 1000).toFixed(1), 's');
for (const t of times) {
  const s0 = Date.now();
  const data = await page.evaluate(async (t) => { window.seek(+t); await new Promise((r) => requestAnimationFrame(r)); return document.getElementById('c').toDataURL('image/jpeg', 0.9); }, t);
  fs.writeFileSync(`${out}/t${(+t).toFixed(2)}.jpg`, Buffer.from(data.split(',')[1], 'base64'));
  console.log('t', t, ((Date.now() - s0) / 1000).toFixed(1), 's');
}
await browser.close(); srv.close();
