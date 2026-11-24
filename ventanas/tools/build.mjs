// une los kits y el estilo en un reproductor autónomo: index.html (1920x1080)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let html = read('player.template.html');
for (const [tag, file] of [['STAGE', 'lib/stage.js'], ['SOUND', 'lib/sound.js'], ['STYLE', 'styles/ventanas.js']]) html = html.replace(`/*@@${tag}@@*/`, () => read(file).replace(/<\/script/gi, '<\\/script'));
fs.writeFileSync(path.join(ROOT, 'index.html'), html.replaceAll('/*@@W@@*/', 1920).replaceAll('/*@@H@@*/', 1080));
console.log('index.html', (html.length / 1024).toFixed(0), 'KB');
