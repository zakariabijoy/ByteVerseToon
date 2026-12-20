// ByteVerseToon visual-upgrades runner (same plumbing as templates/tech-explainer/kit/run.cjs).
// node run.cjs <page.html> video <out.mp4>          render the whole page (size and length from window.FILM)
// node run.cjs <page.html> stills 1.5,4,9           JPEG stills into work/
// node run.cjs "thumbnail.html?ep=sd" thumb <out.jpg>   one still at t=0
// Env: BVT_PLAYWRIGHT (playwright package folder), BVT_CHROME_CHANNEL (default chrome), BVT_CRF (16), BVT_PRESET (slow), BVT_SECONDS (cut length for a quick check).
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { chromium } = require(process.env.BVT_PLAYWRIGHT || 'playwright');
const [, , pageArg, mode, arg] = process.argv, root = __dirname;
const mt = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.ttf': 'font/ttf', '.jpg': 'image/jpeg', '.png': 'image/png' };
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(root)) { r.writeHead(403); r.end(); return; } fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': mt[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); });
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const b = await chromium.launch({ channel: process.env.BVT_CHROME_CHANNEL || 'chrome', headless: true });
  const p = await b.newPage(); p.on('pageerror', e => console.error('PAGE', e.message));
  await p.goto(`http://127.0.0.1:${srv.address().port}/${pageArg}`);
  await p.waitForFunction('window.READY === true', null, { timeout: 60000 });
  const F = await p.evaluate(() => window.FILM); await p.setViewportSize({ width: F.W, height: F.H });
  const grab = (t, q) => p.evaluate(([t, q]) => { render(t); return document.querySelector('canvas').toDataURL('image/jpeg', q).split(',')[1]; }, [t, q]).then(s => Buffer.from(s, 'base64'));
  fs.mkdirSync('work', { recursive: true });
  if (mode === 'stills') for (const t of arg.split(',')) fs.writeFileSync(`work/${path.basename(pageArg).replace(/[?=&]/g, '_')}-${t}.jpg`, await grab(+t, .92));
  if (mode === 'thumb') fs.writeFileSync(arg, await grab(0, .95));
  if (mode === 'video') {
    const fps = 30, dur = +(process.env.BVT_SECONDS || F.dur), N = Math.round(dur * fps);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', process.env.BVT_PRESET || 'slow', '-crf', process.env.BVT_CRF || '16', '-tune', 'animation', '-x264-params', 'aq-mode=3', '-g', '15', '-bf', '2', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', arg], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < N; i++) { const buf = await grab(i / fps, .98); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (i % 90 === 0) process.stdout.write(`${i}/${N} `); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('\nvideo', arg);
  }
  await b.close(); srv.close();
})();
