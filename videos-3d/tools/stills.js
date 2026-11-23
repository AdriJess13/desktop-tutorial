// Render stills of a style: node tools/stills.js <style> <samples> <outdir> t1 t2 ...
// Files are served straight from disk through Playwright's request routing (no web server).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.json': 'application/json' };
async function serve(page) {
  await page.route('http://diorama.local/**', (route) => {
    const rel = decodeURIComponent(new URL(route.request().url()).pathname).replace(/^\/+/, '');
    const file = path.join(ROOT, rel);
    if (!file.startsWith(ROOT) || !fs.existsSync(file)) return route.fulfill({ status: 404, body: 'not found' });
    route.fulfill({ status: 200, contentType: TYPES[path.extname(file)] || 'application/octet-stream', body: fs.readFileSync(file) });
  });
}
(async () => {
  const [style, samples, outdir, ...times] = process.argv.slice(2);
  fs.mkdirSync(outdir, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const p = await b.newPage({ viewport: { width: 540, height: 960 } });
  p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text().slice(0, 300)); });
  p.on('pageerror', (e) => console.log('[pageerror]', e.message));
  await serve(p);
  await p.goto(`http://diorama.local/render.html?style=${style}&samples=${samples}&w=${process.env.W || 1080}&h=${process.env.H || 1920}`);
  await p.waitForFunction(() => window.ready || window.failed, null, { timeout: 600000 });
  const f = await p.evaluate(() => window.failed);
  if (f) { console.log('FAILED', f); process.exit(1); }
  for (const t of times) {
    const t0 = Date.now();
    const url = await p.evaluate((t) => { window.seek(t); return document.getElementById('c').toDataURL('image/png'); }, +t);
    fs.writeFileSync(`${outdir}/t${(+t).toFixed(2)}.png`, Buffer.from(url.split(',')[1], 'base64'));
    console.log('frame', t, (Date.now() - t0) / 1000 + 's');
  }
  await b.close();
})();
