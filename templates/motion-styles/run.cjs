// ByteVerseToon motion-styles runner (same plumbing as templates/visual-upgrades/run.cjs, plus Three.js pages).
// node run.cjs <page.html> video <out.mp4>          silent render of the whole page (size and length from window.FILM)
// node run.cjs <page.html> stills 1.5,4,9           JPEG stills into work/
// Pages 7-8-9 and classy-* also take ?t0=8.5 (start time), so with BVT_SECONDS a long page can be rendered in parts.
// Env: BVT_PLAYWRIGHT (playwright package folder), BVT_CHROME_CHANNEL (default chrome), BVT_CRF (16), BVT_PRESET (slow),
//      BVT_SECONDS (cut length for a quick check), BVT_NODE_MODULES (folder holding three/; default: ./node_modules, then
//      ../remotion-three/node_modules), BVT_SOFTWARE_GL=1 (render 3D on the CPU when the machine has no GPU).
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { chromium } = require(process.env.BVT_PLAYWRIGHT || 'playwright');
const [, , pageArg, mode, arg] = process.argv, root = __dirname;
const modules = [process.env.BVT_NODE_MODULES, path.join(root, 'node_modules'), path.join(root, '../remotion-three/node_modules')].find(d => d && fs.existsSync(path.join(d, 'three')));
const mt = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.ttf': 'font/ttf', '.jpg': 'image/jpeg', '.png': 'image/png' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), dep = u.startsWith('/node_modules/'), base = dep ? modules : root;
  const p = base && path.join(base, dep ? u.slice('/node_modules'.length) : u);
  if (!p || !p.startsWith(path.resolve(base) + path.sep)) { r.writeHead(404); r.end(); return; }
  fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': mt[path.extname(p)] || 'application/octet-stream' }); r.end(b); });
});
(async () => {
  if (fs.readFileSync(path.join(root, pageArg.split('?')[0]), 'utf8').includes('"three"') && !modules) throw new Error('Three.js not found: run npm ci in templates/remotion-three or set BVT_NODE_MODULES');
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const gl = process.env.BVT_SOFTWARE_GL ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] : [];
  const b = await chromium.launch({ channel: process.env.BVT_CHROME_CHANNEL || 'chrome', headless: true, args: gl });
  const p = await b.newPage(); p.on('pageerror', e => console.error('PAGE', e.message));
  await p.goto(`http://127.0.0.1:${srv.address().port}/${pageArg}`);
  await p.waitForFunction('window.READY === true', null, { timeout: 60000 });
  const F = await p.evaluate(() => window.FILM); await p.setViewportSize({ width: F.W, height: F.H });
  const grab = (t, q) => p.evaluate(([t, q]) => { render(t); return document.querySelector('canvas').toDataURL('image/jpeg', q).split(',')[1]; }, [t, q]).then(s => Buffer.from(s, 'base64'));
  fs.mkdirSync('work', { recursive: true });
  if (mode === 'stills') for (const t of arg.split(',')) fs.writeFileSync(`work/${path.basename(pageArg).replace(/[?=&]/g, '_')}-${t}.jpg`, await grab(+t, .92));
  if (mode === 'video') {
    const fps = 30, t0 = F.t0 || 0, dur = +(process.env.BVT_SECONDS || F.dur - t0), N = Math.round(dur * fps);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', process.env.BVT_PRESET || 'slow', '-crf', process.env.BVT_CRF || '16', '-tune', 'animation', '-x264-params', 'aq-mode=3', '-g', '15', '-bf', '2', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', arg], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < N; i++) { const buf = await grab(t0 + i / fps, .98); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (i % 90 === 0) process.stdout.write(`${i}/${N} `); }
    ff.stdin.end(); const code = await new Promise(r => ff.on('close', r)); if (code) throw new Error(`ffmpeg exited with ${code}`); console.log('\nvideo', arg);
  }
  await b.close(); srv.close();
})().catch(e => { console.error(e.message); process.exit(1); });
