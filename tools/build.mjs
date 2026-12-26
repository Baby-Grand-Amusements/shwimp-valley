// Bundles the whole game into one double-clickable HTML file. --serve runs a dev server instead.
import { build } from 'esbuild'; import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http';
const root = path.resolve(import.meta.dirname, '..'), types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json' };
if (process.argv.includes('--serve')) {
  const port = process.env.PORT || 5188;
  http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)), f = p.endsWith(path.sep) ? p + 'index.html' : p; if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(r); }).listen(port, '127.0.0.1', () => console.log(`Shwimp Valley: http://localhost:${port}/`));
} else {
  const A = path.join(root, 'src/assets'), uri = f => `data:${types[path.extname(f)]};base64,${fs.readFileSync(f).toString('base64')}`, assets = {};
  for (const f of fs.readdirSync(A, { recursive: true })) { const full = path.join(A, f); if (/\.(png|webp)$/.test(f)) assets[f.split(path.sep).join('/')] = uri(full); } assets['world.json'] = JSON.parse(fs.readFileSync(A + '/world.json'));
  const js = (await build({ entryPoints: [root + '/src/main.js'], bundle: true, write: false, format: 'iife', target: 'es2022' })).outputFiles[0].text, safe = s => s.replaceAll('</script', '<\\/script'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
  const html = read('index.html').replace('src/assets/cards/icon.png', () => assets['cards/icon.png']).replace('<link rel="stylesheet" href="src/style.css">', () => `<style>${read('src/style.css').replace('assets/jersey10.woff2', uri(A + '/jersey10.woff2'))}</style>`)
    .replace('<script src="vendor/phaser.min.js"></script>', () => `<script>${safe(read('vendor/phaser.min.js'))}</script>`).replace('<script type="module" src="src/main.js"></script>', () => `<script>globalThis.SV_ASSETS=${safe(JSON.stringify(assets))}</script><script>${safe(js)}</script>`);
  fs.mkdirSync(root + '/dist', { recursive: true }); fs.writeFileSync(root + '/dist/shwimp-valley.html', html); console.log('dist/shwimp-valley.html', (html.length / 1e6).toFixed(1) + ' MB');
}
