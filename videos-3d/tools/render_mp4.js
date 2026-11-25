// Render a style to MP4 in headless Chrome: node tools/render_mp4.js <style> <samples> <out.mp4> [w h]
// Every frame is window.seek(i / 30) captured from the canvas and piped into ffmpeg; the sound is the style's own score
// rendered with SOUND.renderOffline and muxed in at about -15 LUFS. Rendered at w x h and scaled to 1080 x 1920.
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2' };
const FPS = 30;

(async () => {
  const [style, samples, out, w = 1080, h = 1920] = process.argv.slice(2);
  const tmp = out.replace(/\.mp4$/, '');
  const b = await chromium.launch({ args: process.env.GPU ? ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=default'] : ['--use-gl=angle', '--use-angle=swiftshader'] });
  const p = await b.newPage({ viewport: { width: 540, height: 960 } });
  p.on('pageerror', (e) => console.log('[pageerror]', e.message));
  await p.route('http://diorama.local/**', (route) => {
    const file = path.join(ROOT, decodeURIComponent(new URL(route.request().url()).pathname).replace(/^\/+/, ''));
    if (!file.startsWith(ROOT) || !fs.existsSync(file)) return route.fulfill({ status: 404, body: '' });
    route.fulfill({ status: 200, contentType: TYPES[path.extname(file)] || 'application/octet-stream', body: fs.readFileSync(file) });
  });
  await p.goto(`http://diorama.local/render.html?style=${style}&samples=${samples}&w=${w}&h=${h}`);
  await p.waitForFunction(() => window.ready || window.failed, null, { timeout: 600000 });
  const failed = await p.evaluate(() => window.failed);
  if (failed) { console.log('FAILED', failed); process.exit(1); }
  const D = await p.evaluate(() => window.DURATION);
  const voice = await p.evaluate(() => window.STYLE.voice || null);   // a film with a voiceover: { file, lines }

  // sound: the score rendered offline, written as 32-bit float WAV
  const snd = await p.evaluate(async (D) => {
    const r = await SOUND.renderOffline((k) => window.STYLE.sound(k), D, 48000, { voiceover: !!window.STYLE.voice });
    let s = ''; const u8 = new Uint8Array(r.inter.buffer); for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
    return btoa(s);
  }, D);
  const pcm = Buffer.from(snd, 'base64'), hdr = Buffer.alloc(44);
  hdr.write('RIFF', 0); hdr.writeUInt32LE(36 + pcm.length, 4); hdr.write('WAVEfmt ', 8); hdr.writeUInt32LE(16, 16); hdr.writeUInt16LE(3, 20); hdr.writeUInt16LE(2, 22);
  hdr.writeUInt32LE(48000, 24); hdr.writeUInt32LE(48000 * 8, 28); hdr.writeUInt16LE(8, 32); hdr.writeUInt16LE(32, 34); hdr.write('data', 36); hdr.writeUInt32LE(pcm.length, 40);
  fs.writeFileSync(tmp + '.wav', Buffer.concat([hdr, pcm]));

  // picture: every frame is kept on disk as a JPEG, so a render that is cut off resumes where it stopped
  // VIDEO_FROM=<film.mp4>: keep that film's picture and only redo the sound (for a new voice)
  const n = process.env.VIDEO_FROM ? 0 : Math.round(D * FPS), dir = tmp + '.frames', video = process.env.VIDEO_FROM || tmp + '.video.mp4';
  fs.mkdirSync(dir, { recursive: true });
  const t0 = Date.now(); let made = 0;
  for (let i = 0; i < n; i++) {
    const f = path.join(dir, String(i).padStart(5, '0') + '.jpg');
    if (fs.existsSync(f) && fs.statSync(f).size > 1000) continue;
    const url = await p.evaluate((t) => { window.seek(t); return document.getElementById('c').toDataURL('image/jpeg', 0.95); }, i / FPS);
    fs.writeFileSync(f + '.part', Buffer.from(url.split(',')[1], 'base64')); fs.renameSync(f + '.part', f); made++;
    if (i % 15 === 0) console.log(`${style} ${i}/${n} ${((Date.now() - t0) / 1000 / made).toFixed(1)}s/frame`);
  }
  if (!process.env.VIDEO_FROM) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, '%05d.jpg'),
    '-vf', 'scale=1080:1920:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-pix_fmt', 'yuv420p', tmp + '.video.mp4']);
  await b.close();

  // mux, with the sound brought to about -15 LUFS
  if (voice) {
    // the voice on top (levelled on its own), the effects score under it, then the whole mix to about -15 LUFS
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', video, '-i', tmp + '.wav', '-i', path.join(ROOT, voice.file), '-filter_complex',
      '[2:a]aresample=48000,pan=stereo|c0=c0|c1=c0,loudnorm=I=-16:TP=-2[v];[1:a]volume=-5dB[f];[v][f]amix=inputs=2:normalize=0:duration=longest,loudnorm=I=-15:TP=-1.5:LRA=11,alimiter=limit=0.89:level=false[a]',
      '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', out]);
  } else execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', video, '-i', tmp + '.wav', '-af', 'loudnorm=I=-15:TP=-1:LRA=11', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', out]);
  if (!process.env.VIDEO_FROM) fs.unlinkSync(video); fs.unlinkSync(tmp + '.wav'); fs.rmSync(dir, { recursive: true, force: true });
  console.log('done', out);
})();
