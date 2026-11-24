// arma un reproductor autónomo por historia: kits + estilo de juguete + historia, con la voz incrustada
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const esc = (s) => s.replace(/<\/script/gi, '<\\/script');
const STORIES = [
  { id: 'lego', title: 'Las piezas perdidas en el mar', file: 'estilo/lego.js', key: 'VO_LEGO' },
  { id: 'zapatillas', title: 'Las zapatillas perdidas', file: 'estilo/zapatillas.js', key: 'VO_ZAP' },
  { id: 'burbujas', title: 'El plástico de burbujas', file: 'estilo/burbujas.js', key: 'VO_BURBUJAS' },
  { id: 'postit', title: 'Las notas adhesivas', file: 'estilo/postit.js', key: 'VO_POSTIT' },
];
const only = process.argv[2];
for (const st of STORIES) {
  if (only && st.id !== only) continue;
  if (!fs.existsSync(path.join(ROOT, st.file))) { console.log('falta', st.file); continue; }
  const vo = JSON.parse(read(`voz/${st.id}.json`));
  // la pista de voz: cada frase en su sitio
  const mp3 = path.join(ROOT, `voz/${st.id}-narracion.mp3`);
  const inputs = [], filt = [];
  vo.lines.forEach((l, i) => { inputs.push('-i', path.join(ROOT, 'voz', l.file)); const ms = Math.max(0, Math.round(l.place * 1000)); filt.push(`[${i}]aresample=48000,adelay=${ms}|${ms}[v${i}]`); });
  const eq = 'highpass=f=70,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3000:t=q:w=1.4:g=3,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=150';
  filt.push(vo.lines.map((_, i) => `[v${i}]`).join('') + `amix=inputs=${vo.lines.length}:normalize=0,${eq},apad,atrim=0:${vo.duration}[out]`);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...inputs, '-filter_complex', filt.join(';'), '-map', '[out]', '-ar', '48000', path.join(ROOT, `voz/${st.id}-voz.wav`)]);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', path.join(ROOT, `voz/${st.id}-voz.wav`), '-ac', '1', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '112k', mp3]);
  const style = read('estilo/toy-kit.js') + '\n' + read(st.file).replace(`/*@@${st.key}@@*/`, () => JSON.stringify(vo));
  let html = read('player.template.html');
  html = html.replace('/*@@STAGE@@*/', () => esc(read('lib/stage.js'))).replace('/*@@SOUND@@*/', () => esc(read('lib/sound.js'))).replace('/*@@STYLE@@*/', () => esc(style));
  html = html.replace('/*@@VOICE@@*/', () => fs.readFileSync(mp3).toString('base64')).replace('/*@@TITLE@@*/', st.title);
  const out = `${st.id}.html`;
  fs.writeFileSync(path.join(ROOT, out), html.replaceAll('/*@@W@@*/', 1080).replaceAll('/*@@H@@*/', 1920));
  console.log(out, (html.length / 1024).toFixed(0), 'KB, duración', vo.duration, 's');
}
