// node tools/audio.mjs out.wav -> the style's score rendered offline (48 kHz stereo, 16-bit)
import { createRequire } from 'node:module'; import fs from 'node:fs';
import { serve, openPage } from './serve.mjs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const srv = await serve(8790);
const { browser, page } = await openPage(chromium, `http://localhost:8790/${process.env.PAGE || 'index.html'}?render&samples=1`);
const { b64, frames, sr } = await page.evaluate((vo) => window.renderAudio(vo), process.argv[3] === 'vo');
const pcm = Buffer.from(b64, 'base64'), h = Buffer.alloc(44);
h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8); h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(sr, 24); h.writeUInt32LE(sr * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
fs.writeFileSync(process.argv[2], Buffer.concat([h, pcm])); console.log('wav', frames, 'frames @', sr);
await browser.close(); srv.close();
