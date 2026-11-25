// inline the kits and the style into one self-contained player: index.html
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let html = read('player.template.html');
for (const [tag, file] of [['STAGE', 'lib/stage.js'], ['SOUND', 'lib/sound.js'], ['STYLE', 'styles/tierra.js']]) html = html.replace(`/*@@${tag}@@*/`, () => read(file).replace(/<\/script/gi, '<\\/script'));
const voice = process.env.VOICE_MP3 ? fs.readFileSync(process.env.VOICE_MP3).toString('base64') : '';
html = html.replace('/*@@VOICE@@*/', () => voice);
for (const [name, w, h] of [['index.html', 1920, 1080], ['index-short.html', 1080, 1920]]) {
  fs.writeFileSync(path.join(ROOT, name), html.replaceAll('/*@@W@@*/', w).replaceAll('/*@@H@@*/', h));
  console.log(name, w + 'x' + h);
}
console.log('index.html', (html.length / 1024).toFixed(0), 'KB');
