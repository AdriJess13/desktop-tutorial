// une los kits, el estilo y la voz en un reproductor autónomo: index.html (1080x1920, vertical para Shorts)
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const esc = (s) => s.replace(/<\/script/gi, '<\\/script');
const vo = JSON.parse(read('voz/ventanas.json'));
// la pista de voz: cada frase en su sitio
const inputs = [], filt = [];
vo.lines.forEach((l, i) => { inputs.push('-i', path.join(ROOT, 'voz', l.file)); const ms = Math.max(0, Math.round(l.place * 1000)); filt.push(`[${i}]aresample=48000,adelay=${ms}|${ms}[v${i}]`); });
const eq = 'highpass=f=70,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3000:t=q:w=1.4:g=3,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=150';
filt.push(vo.lines.map((_, i) => `[v${i}]`).join('') + `amix=inputs=${vo.lines.length}:normalize=0,${eq},apad,atrim=0:${vo.duration}[out]`);
const wav = path.join(ROOT, 'voz/ventanas-voz.wav'), mp3 = path.join(ROOT, 'voz/ventanas-narracion.mp3');
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...inputs, '-filter_complex', filt.join(';'), '-map', '[out]', '-ar', '48000', wav]);
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', wav, '-ac', '1', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '112k', mp3]);
let html = read('player.template.html');
html = html.replace('/*@@STAGE@@*/', () => esc(read('lib/stage.js'))).replace('/*@@SOUND@@*/', () => esc(read('lib/sound.js')))
  .replace('/*@@STYLE@@*/', () => esc(read('styles/ventanas.js').replace('/*@@VO@@*/', () => JSON.stringify(vo))))
  .replace('/*@@VOICE@@*/', () => fs.readFileSync(mp3).toString('base64')).replace('/*@@TITLE@@*/', 'Ventanas redondas');
fs.writeFileSync(path.join(ROOT, 'index.html'), html.replaceAll('/*@@W@@*/', 1080).replaceAll('/*@@H@@*/', 1920));
console.log('index.html', (html.length / 1024).toFixed(0), 'KB, duración', vo.duration, 's');
