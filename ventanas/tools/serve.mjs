// tiny static server + helpers to open the page in headless Chromium with three.js served locally
import http from 'node:http'; import { fileURLToPath } from 'node:url'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const THREE_DIR = process.env.THREE_DIR;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg' };
export function serve(port = 8765) {
  const srv = http.createServer((req, res) => {
    const u = decodeURIComponent(new URL(req.url, 'http://x').pathname); const f = path.join(ROOT, u === '/' ? 'dev.html' : u);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  });
  return new Promise((ok) => srv.listen(port, () => ok(srv)));
}
export async function openPage(chromium, url, { width = 1920, height = 1080 } = {}) {
  // GPU=1 -> usa la tarjeta gráfica del ordenador; si no, SwiftShader (CPU)
  const gpu = process.env.GPU === '1';
  const args = gpu ? ['--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--autoplay-policy=no-user-gesture-required'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'];
  // CHANNEL=msedge (o chrome) -> usa el navegador instalado si Windows bloquea el Chromium de Playwright
  const channel = process.env.CHANNEL;
  const browser = await chromium.launch({ args, ...(gpu ? { headless: false } : {}), ...(channel ? { channel } : {}) });
  const page = await browser.newPage({ viewport: { width, height } });
  if (THREE_DIR) await page.route('https://cdn.jsdelivr.net/npm/three@0.187.0/build/**', (route) => { const f = path.join(THREE_DIR, path.basename(new URL(route.request().url()).pathname)); route.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(f) }); });
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.type(), m.text().slice(0, 400)); });
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  await page.goto(url); await page.waitForFunction(() => window.READY === true, null, { timeout: 600000 });
  return { browser, page };
}
