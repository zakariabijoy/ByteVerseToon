// ByteVerseToon tech explainer runner.
// node run.cjs <film> stills t1,t2 [--safe] | sheet <step|t1,t2> [--safe] | audit <step> | video <out.mp4>
// Playwright: set BVT_PLAYWRIGHT to the playwright package folder if `require('playwright')` does not resolve.
// BVT_SECONDS=6 exports only the first 6 seconds (quick encode check).
// Render scale: main films render at 2560x1440 by default (see index.html); BVT_SCALE=1 gives quick 1080p drafts.
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { chromium } = require(process.env.BVT_PLAYWRIGHT || 'playwright');
const [, , film, mode, arg, ...flags] = process.argv, root = __dirname, safe = flags.includes('--safe');
const scale = process.env.BVT_SCALE || '';
// Export settings (production/quality-profile.json "export"). CRF 16 + tune animation + aq-mode 3 keeps
// flat navy gradients from banding; JPEG frames at q .98 avoid adding blocking before x264.
// GOP of half the frame rate with 2 B-frames follows YouTube's recommended upload settings.
const FRAME_Q = 0.98, CRF = process.env.BVT_CRF || '16', PRESET = process.env.BVT_PRESET || 'slow';
const mt = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(root)) { r.writeHead(403); r.end(); return; } fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': mt[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); });
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const b = await chromium.launch({ channel: process.env.BVT_CHROME_CHANNEL || 'chrome', headless: true });
  const open = async (s = safe) => { const p = await b.newPage(); p.on('pageerror', e => console.error('PAGE', e.message)); await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?f=${film}${process.env.BVT_QS || ''}${s ? '&safe=1' : ''}${scale ? '&scale=' + scale : ''}`); return [p, await p.evaluate(() => window.ready)]; };
  const grab = (p, t, type = 'image/jpeg', q = FRAME_Q, w = 0) => p.evaluate(([t, type, q, w]) => { render(t); let c = document.getElementById('film'); if (w) { const k = document.createElement('canvas'); k.width = w; k.height = Math.round(c.height * w / c.width); const x = k.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, k.width, k.height); c = k; } return c.toDataURL(type, q).split(',')[1]; }, [t, type, q, w]).then(s => Buffer.from(s, 'base64'));
  const [p, info] = await open(); fs.mkdirSync('work', { recursive: true }); fs.writeFileSync(`work/${film}-info.json`, JSON.stringify(info));
  if (mode === 'stills') for (const t of arg.split(',')) fs.writeFileSync(`work/${film}-${t}${safe ? '-safe' : ''}.png`, await grab(p, +t, 'image/png'));
  if (mode === 'sheet') {
    const ts = arg.includes(',') ? arg.split(',').map(Number) : Array.from({ length: Math.floor(info.duration / +arg) + 1 }, (_, i) => i * +arg), d = `work/sheet-${film}`; fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d);
    let i = 0; for (const t of ts) fs.writeFileSync(`${d}/${String(i++).padStart(4, '0')}.jpg`, await grab(p, t, 'image/jpeg', .9, info.W > info.H ? 640 : 320)); console.log(i, 'frames');
  }
  if (mode === 'audit') { // text leaving the frame, colliding, too small to read on a phone, or inside the Shorts UI zones
    const out = await p.evaluate(([step, dur]) => {
      window.LOGTEXT = 1; const R = {}, port = cfg.H > cfg.W, minPx = port ? 34 : 36, Z = SHORTS, add = (k, t) => (R[k] ??= []).push(+t.toFixed(1));
      for (let t = 0; t < dur; t += step) {
        render(t); const L = TEXTLOG.filter(x => x.al > .6 && x.s && x.s.trim() && x.s !== 'ByteVerseToon');
        for (const a of L) {
          if (a.x < 24 || a.x + a.w > cfg.W - 24 || a.y < 0 || a.y + a.h > cfg.H) add('OUT ' + a.s, t);
          if (a.size < minPx) add(`SMALL(${Math.round(a.size)}px) ` + a.s, t);
          if (port && (a.y < Z.safeTop * .6 || a.y + a.h > Z.safeBottom || (a.x + a.w > Z.safeRight && a.y + a.h > Z.safeRightFrom))) add('UI-ZONE ' + a.s, t);
        }
        for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y); if (ox > 4 && oy > 6) add('HIT ' + a.s + ' | ' + b.s, t); }
      }
      return R;
    }, [+arg, info.duration]);
    for (const [k, v] of Object.entries(out)) console.log(k, v[0], '-', v[v.length - 1], 'x' + v.length);
    if (!Object.keys(out).length) console.log('audit clean');
  }
  if (mode === 'video') {
    const dur = Math.min(info.duration, +process.env.BVT_SECONDS || Infinity), N = Math.round(dur * 30), K = 4, pages = [p]; while (pages.length < K) pages.push((await open(false))[0]);
    if (safe) console.log('note: --safe overlay is never burned into a video export');
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-i', `work/${film}-mix.wav`,
      '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int', '-c:v', 'libx264', '-preset', PRESET, '-crf', CRF, '-tune', 'animation', '-x264-params', 'aq-mode=3',
      '-profile:v', 'high', '-g', '15', '-bf', '2', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
      '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-t', String(dur), '-movflags', '+faststart', arg], { stdio: ['pipe', 'inherit', 'inherit'] });
    const t0 = Date.now(); for (let i = 0; i < N; i += K) { const bs = await Promise.all(pages.map((q, k) => i + k < N ? grab(q, (i + k) / 30) : null)); for (const x of bs) if (x && !ff.stdin.write(x)) await new Promise(r => ff.stdin.once('drain', r)); if (i % 600 === 0) console.log(i, '/', N, ((Date.now() - t0) / 1000).toFixed(0) + 's'); }
    ff.stdin.end(); const code = await new Promise(r => ff.on('close', r)); if (code) throw Error('ffmpeg exited ' + code); console.log('done', info.W + 'x' + info.H);
  }
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
