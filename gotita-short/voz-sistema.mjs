#!/usr/bin/env node
// Makes the 7 narration lines (voz/voz1.wav … voz7.wav) with the computer's own Spanish voice, no download and no
// account: `say` on macOS, System.Speech on Windows, espeak-ng on Linux. It sounds plainer than a VoiceStudio voice,
// but it is instant. Existing files in voz/ are replaced.
//
//   npm run voz-sistema                    picks a Spanish voice by itself
//   node voz-sistema.mjs --listar          lists the Spanish voices on this computer
//   node voz-sistema.mjs --voz="Mónica"    uses that voice
//   node voz-sistema.mjs --velocidad=0.9   slower (0.7–1.2)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const arg = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, ...v] = a.replace(/^--/, '').split('='); return [k, v.length ? v.join('=') : true]; }));
const speed = Math.min(1.2, Math.max(0.7, +(arg.velocidad || 0.92)));
const dir = path.join(here, 'voz');
fs.mkdirSync(dir, { recursive: true });

// the lines come from voz/guion.txt: "vozN.wav  (… s)  text"
const lines = fs.readFileSync(path.join(dir, 'guion.txt'), 'utf8').split('\n')
  .map((l) => /^(voz\d+)\.wav\s+\(([\d,]+) s\)\s+(.+)$/.exec(l.trim())).filter(Boolean)
  .map((m) => ({ file: m[1], max: +m[2].replace(',', '.'), text: m[3] }));
if (lines.length !== 7) throw new Error('No encuentro las 7 frases en voz/guion.txt');

const sh = (cmd, args, input) => execFileSync(cmd, args, { encoding: 'utf8', input, stdio: [input ? 'pipe' : 'ignore', 'pipe', 'pipe'] });
const platform = os.platform();
let voices = [], speakTo;

if (platform === 'darwin') {
  // `say -v ?` prints: "Mónica   es_ES   # Hola, me llamo Mónica…"
  voices = sh('say', ['-v', '?']).split('\n').map((l) => /^(.+?)\s{2,}(es_[A-Z]{2}|es-[A-Z]{2})\s/.exec(l)).filter(Boolean).map((m) => ({ name: m[1].trim(), lang: m[2] }));
  speakTo = (v, text, out) => sh('say', ['-v', v.name, '-r', String(Math.round(175 * speed)), '--file-format=WAVE', '--data-format=LEI16@44100', '-o', out, text]);
} else if (platform === 'win32') {
  const ps = (script) => sh('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', '-'], script);
  const list = ps(`Add-Type -AssemblyName System.Speech; $s = New-Object System.Speech.Synthesis.SpeechSynthesizer; $s.GetInstalledVoices() | % { $_.VoiceInfo.Name + '|' + $_.VoiceInfo.Culture.Name }`);
  voices = list.split(/\r?\n/).map((l) => l.split('|')).filter(([n, c]) => n && /^es/i.test(c || '')).map(([name, lang]) => ({ name, lang }));
  const q = (x) => `'${String(x).replace(/'/g, "''")}'`;
  speakTo = (v, text, out) => ps(`Add-Type -AssemblyName System.Speech; $s = New-Object System.Speech.Synthesis.SpeechSynthesizer; $s.SelectVoice(${q(v.name)}); $s.Rate = ${Math.round((speed - 1) * 10)}; $s.SetOutputToWaveFile(${q(out)}); $s.Speak(${q(text)}); $s.Dispose()`);
} else {
  voices = [{ name: 'es+m3', lang: 'es' }, { name: 'es', lang: 'es' }, { name: 'es-419', lang: 'es-419' }];
  speakTo = (v, text, out) => sh('espeak-ng', ['-v', v.name, '-s', String(Math.round(150 * speed)), '-w', out, text]);
}

if (!voices.length) {
  console.log('Este ordenador no tiene ninguna voz en español instalada.');
  if (platform === 'win32') console.log('Añádela en Configuración → Hora e idioma → Idioma → Español → Opciones → Voz.');
  if (platform === 'darwin') console.log('Añádela en Ajustes del Sistema → Accesibilidad → Contenido leído → Voz del sistema → Gestionar voces → Español.');
  process.exit(1);
}
if (arg.listar) { voices.forEach((v) => console.log(`${v.name}  (${v.lang})`)); process.exit(0); }

// by default a man's voice (known male names: Jorge, Diego, Juan on a Mac; Pablo, Raúl on Windows), then the better
// "enhanced/premium" ones, then Spain or Mexico
const MALE = /jorge|diego|juan|pablo|carlos|[aá]lvaro|ra[uú]l|enrique|tom[aá]s|jos[eé]|gonzalo|dar[ií]o|eddy|reed|rocko|grandpa|andr[eé]s|gerardo|jaime|federico|antonio|sergio|francisco|mateo|alonso|emilio/i;
const rank = (v) => (v.name === 'es+m3' ? -4 : 0) + (MALE.test(v.name) ? -4 : 0) + (/premium|mejorad|enhanced/i.test(v.name) ? -2 : 0) + (/es[_-](ES|MX)/i.test(v.lang) ? -1 : 0);
const voice = arg.voz ? voices.find((v) => v.name.toLowerCase().includes(String(arg.voz).toLowerCase())) : [...voices].sort((a, b) => rank(a) - rank(b))[0];
if (!voice) { console.log(`No encuentro la voz "${arg.voz}". Estas son las que hay:`); voices.forEach((v) => console.log(`  ${v.name}  (${v.lang})`)); process.exit(1); }

console.log(`Voz: ${voice.name} (${voice.lang}), velocidad ${speed}`);
for (const l of lines) {
  const out = path.join(dir, `${l.file}.wav`);
  for (const e of ['mp3', 'm4a', 'ogg', 'flac']) fs.rmSync(path.join(dir, `${l.file}.${e}`), { force: true });   // the .wav is the one that counts now
  speakTo(voice, l.text.replace(/…/g, '...'), out);
  console.log(`  ${l.file}.wav  ${l.text}`);
}
console.log('Listo. Escucha la mezcla con:  npm run probar-voz');
