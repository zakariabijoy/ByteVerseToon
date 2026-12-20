/* ByteVerseToon tech explainer kit: shared deterministic canvas drawing + film runtime.
   Copy this folder into a new episode, then add kit.js (episode props) and film-*.js.
   cfg.scale  : render scale. Author in 1920x1080 / 1080x1920 logical units; index.html
                renders main films at 4/3 (2560x1440, so YouTube uses its better codec).
   cfg.stage  : extra zoom applied to every scene around (cx, cy); cfg.stageDy moves the
                scene down. Use them to make the subject fill the frame (Shorts: centre the
                stage on SHORTS.stageCy) instead of authoring small props.
   SHORTS     : vertical layout and Shorts/Reels UI safe zones, see style guide. */
let g = null, TH = null, RS = 1;
// Canvas shadows ignore the transform, so scale them with RS to keep the same look at any render scale.
for (const k of ['shadowBlur', 'shadowOffsetX', 'shadowOffsetY']) { const d = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, k); Object.defineProperty(CanvasRenderingContext2D.prototype, k, { get() { return d.get.call(this) / RS; }, set(v) { d.set.call(this, v * RS); }, configurable: true }); }
const SHORTS = { W: 1080, H: 1920, titleY: 300, stageTop: 470, stageBottom: 1300, stageCy: 885, capY: 1365, safeTop: 150, safeBottom: 1440, safeRight: 930, safeRightFrom: 860 };
const C = { bg: '#071029', cyan: '#27dcef', blue: '#1269e8', lime: '#a6f51c', purple: '#a57bff', white: '#f4fbff', muted: '#a6b7cf', ink: '#0b1f3f', heat: '#ff8a3c', hot: '#ff5f4a', sun: '#ffd24a', metal: '#b9c3cf' };
const DARK = { ink: C.white, sub: C.muted, key: C.lime, accent: C.cyan, p1: '#20375cdd', p2: '#0b1631ee', edge: C.cyan, shadow: '#000a', track: '#2b3f60', dark: true };
const LIGHT = { ink: C.ink, sub: '#46617f', key: '#1269e8', accent: '#1269e8', p1: '#ffffff', p2: '#e6f4fb', edge: '#7fb9e6', shadow: '#0b1f3f33', track: '#c9dbe8', dark: false };
const S = x => Math.max(0, Math.min(1, x)), E = x => 1 - (1 - S(x)) ** 3, IO = x => { x = S(x); return x * x * (3 - 2 * x); };
const BACK = x => { x = S(x); const c = 1.5; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
const L = (a, b, p) => a + (b - a) * p, TAU = Math.PI * 2;
const prog = (t, a, d = .5) => S((t - a) / d);
const BN = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
const avatar = new Image(); avatar.src = 'assets/byteversetoon-profile.jpg';

function rr(x, y, w, h, r, fill, stroke, lw = 1) { g.beginPath(); g.roundRect(x, y, Math.max(0, w), Math.max(0, h), r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } }
function circ(x, y, r, fill, stroke, lw = 1) { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } }
function poly(pts, fill, stroke, lw = 1) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } }
function line(pts, col, lw = 4) { g.save(); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); g.restore(); }
function lg(x, y, w, h, a, b) { const z = g.createLinearGradient(x, y, x + w, y + h); z.addColorStop(0, a); z.addColorStop(1, b); return z; }
function at(x, y, s, fn, rot = 0, al = 1) { if (s <= 0 || al <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.globalAlpha *= al; fn(); g.restore(); }
function glow(col, b, fn) { g.save(); g.shadowColor = col; g.shadowBlur = b; fn(); g.restore(); }
function pop(t, t0, x, y, fn, s = 1) { const p = prog(t, t0, .45); if (p > 0) at(x, y, s * (.6 + .4 * BACK(p)), fn, 0, S(p * 2.5)); }
const TEXTLOG = [];
function txt(s, x, y, size = 40, col = null, weight = 700, align = 'center', max = 0) {
  g.font = `${weight} ${size}px Bangla`; let w = g.measureText(s).width;
  if (max && w > max) { size *= max / w; g.font = `${weight} ${size}px Bangla`; w = max; }
  g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = col || TH.ink; g.fillText(s, x, y);
  if (window.LOGTEXT) { const m = g.getTransform(), x0 = align === 'center' ? x - w / 2 : align === 'left' ? x : x - w; const a = m.a / RS, d = m.d / RS; TEXTLOG.push({ s, size: size * d, x: a * x0 + m.e / RS, y: d * (y - size * .55) + m.f / RS, w: w * a, h: size * 1.1 * d, al: g.globalAlpha }); }
  return w;
}
function tw(s, size, weight = 700) { g.font = `${weight} ${size}px Bangla`; return g.measureText(s).width; }
function panel(x, y, w, h, r = 26, edge = null, lw = 2) { g.save(); g.shadowColor = TH.shadow; g.shadowBlur = 28; g.shadowOffsetY = 12; rr(x, y, w, h, r, lg(x, y, w, h, TH.p1, TH.p2)); g.restore(); rr(x, y, w, h, r, null, edge || TH.edge + '88', lw); }
function badge(s, x, y, col = null, size = 34) { const w = tw(s, size) + 56; panel(x - w / 2, y - size * .95, w, size * 1.9, size * .6, col || TH.edge, 2.5); txt(s, x, y + 2, size, TH.dark ? (col || C.cyan) : TH.ink); return w; }
function stamp(s, x, y, t, t0, size = 120, col = null) { const p = prog(t, t0, .28); if (p <= 0) return; at(x, y, L(1.9, 1, E(p)), () => { g.save(); g.lineJoin = 'round'; if (!TH.dark) { } else { g.shadowColor = '#0008'; g.shadowBlur = 18; } txt(s, 0, 0, size, col || TH.key, 850); g.restore(); }, 0, p); }

/* ---------- characters ---------- */
function face(x, y, s, mood = 'happy', t = 0, col = '#0b1f3f') {
  at(x, y, s, () => {
    const blink = (t * .37 + x * .01) % 1 > .96 ? .12 : 1; g.lineCap = 'round';
    for (const k of [-1, 1]) {
      if (mood === 'happy2') { g.strokeStyle = col; g.lineWidth = 6; g.beginPath(); g.arc(k * 20, 0, 9, Math.PI, 0); g.stroke(); }
      else { g.save(); g.translate(k * 20, 0); g.scale(1, blink); circ(0, 0, 9, col); circ(3, -3, 3, '#fff'); g.restore(); }
      if (mood === 'worry' || mood === 'sad') line([[k * 12, -20], [k * 30, -14]], col, 4.5);
      if (mood === 'angry') line([[k * 10, -13], [k * 30, -22]], col, 5);
    }
    g.strokeStyle = col; g.lineWidth = 5; g.beginPath();
    if (mood === 'talk') { g.ellipse(0, 22, 9, 3 + 8 * Math.abs(Math.sin(t * 11)), 0, 0, TAU); g.fillStyle = col; g.fill(); }
    else if (mood === 'worry') { g.moveTo(-13, 25); g.quadraticCurveTo(-6, 17, 0, 24); g.quadraticCurveTo(6, 31, 13, 23); g.stroke(); }
    else if (mood === 'sad') { g.arc(0, 32, 13, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
    else if (mood === 'angry') { g.moveTo(-12, 25); g.lineTo(12, 25); g.stroke(); }
    else { g.arc(0, 13, 13, .15 * Math.PI, .85 * Math.PI); g.stroke(); }
  });
}
function ion(x, y, r, mood = 'happy', t = 0, metal = 0) {
  g.save(); if (!metal && TH.dark) { g.shadowColor = C.cyan; g.shadowBlur = 14; }
  const z = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); z.addColorStop(0, metal ? '#eef2f6' : '#b9fbff'); z.addColorStop(1, metal ? '#7f8b9a' : '#16b8d6'); circ(x, y, r, z, metal ? '#5d6875' : '#0a7f9e', r * .07); g.restore();
  if (r > 13) face(x, y - r * .08, r / 50, mood, t);
  if (!metal && r > 13) { circ(x + r * .72, y - r * .72, r * .34, C.lime); txt('+', x + r * .72, y - r * .7, r * .62, '#143000', 900); }
}
function bolt(x, y, s, col = C.lime) { at(x, y, s, () => poly([[8, -50], [-28, 8], [-4, 8], [-10, 50], [28, -12], [4, -12]], col)); }

/* ---------- devices ---------- */
function batt(x, y, s, pct, o = {}) { // horizontal battery 320x150
  at(x, y, s, () => {
    const col = o.col || C.lime, cap = o.cap ?? 1; g.save(); if (TH.dark) { g.shadowColor = col; g.shadowBlur = 16; }
    rr(-160, -75, 320, 150, 26, TH.dark ? lg(-160, -75, 320, 150, '#263d58', '#0a1228') : lg(-160, -75, 320, 150, '#24405f', '#10233f'), col, 5); rr(163, -26, 18, 52, 7, col); g.restore();
    const W = 290; if (cap < 1) { g.save(); g.beginPath(); g.roundRect(-145, -60, W, 120, 15); g.clip(); g.fillStyle = '#75839c55'; g.fillRect(-145 + W * cap, -60, W, 120); for (let i = 0; i < 12; i++) line([[-145 + W * cap + i * 22, 70], [-100 + W * cap + i * 22, -70]], '#9fb0c855', 4); g.restore(); }
    g.save(); g.beginPath(); g.roundRect(-145, -60, W, 120, 15); g.clip(); g.fillStyle = lg(-145, -60, W, 120, col, o.col2 || '#59c70c'); g.fillRect(-145, -60, W * cap * pct / 100, 120); g.restore();
    if (o.face) face(0, -8, 1.25, o.face, o.t || 0, '#06182e'); if (o.text) txt(o.text, 0, 3, 62, C.white, 850);
  }, o.rot || 0);
}
function phone(x, y, s, o = {}) { // body 250x500
  const t = o.t || 0;
  at(x, y, s, () => {
    g.save(); g.shadowColor = o.hot ? C.heat : (TH.dark ? '#000c' : '#0b1f3f55'); g.shadowBlur = o.hot ? 30 + 35 * o.hot : 34; g.shadowOffsetY = o.hot ? 0 : 16; rr(-125, -250, 250, 500, 40, lg(-125, -250, 250, 500, '#6f8fb0', '#17263f')); g.restore();
    rr(-125, -250, 250, 500, 40, null, o.hot ? C.heat : '#9fd0e6', 3);
    rr(-111, -236, 222, 472, 30, lg(-111, -236, 222, 472, o.hot ? '#4b2a2b' : '#173a5c', '#081428')); rr(-34, -226, 68, 14, 7, '#030814');
    g.save(); g.beginPath(); g.roundRect(-111, -236, 222, 472, 30); g.clip(); const m = o.screen || 'charge', pct = o.pct ?? 60;
    if (m === 'charge') {
      g.strokeStyle = '#ffffff22'; g.lineWidth = 15; g.beginPath(); g.arc(0, -60, 78, 0, TAU); g.stroke();
      g.strokeStyle = o.hot ? C.heat : C.lime; g.lineCap = 'round'; g.beginPath(); g.arc(0, -60, 78, -Math.PI / 2, -Math.PI / 2 + TAU * pct / 100); g.stroke();
      txt(BN(Math.round(pct)) + '%', 0, -56, 50, C.white, 850); if (o.sub) txt(o.sub, 0, 62, 27, o.hot ? '#ffc79e' : C.cyan, 700, 'center', 200); else bolt(0, 70, .62, o.hot ? C.heat : C.lime);
      if (o.face) face(0, 148, 1.35, o.face, t, C.white);
    }
    if (m === 'face') { face(0, -30, 2.1, o.face || 'happy', t, C.white); if (o.sub) txt(o.sub, 0, 110, 38, C.lime, 850, 'center', 205); }
    if (m === 'xray') { rr(-70, -130, 140, 250, 20, '#0d2138', o.col || C.lime, 4); rr(-26, -146, 52, 14, 5, o.col || C.lime); const h = 226 * pct / 100; rr(-58, 108 - h, 116, h, 12, lg(0, -120, 0, 230, o.col || C.lime, '#3d8f0b')); if (o.face) face(0, -15, 1.6, o.face, t, '#fff'); }
    if (m === 'game') { // little racing game
      g.fillStyle = '#215b3a'; g.fillRect(-111, -190, 222, 430); poly([[-30, -190], [30, -190], [100, 240], [-100, 240]], '#3a4658'); for (let i = 0; i < 6; i++) { const f = (i / 6 + t * .9) % 1, yy = -190 + 430 * f * f; rr(-3 - 4 * f, yy, 6 + 8 * f, 16 + 34 * f, 3, '#f4fbff'); }
      const cx = Math.sin(t * 2.3) * 42; rr(cx - 28, 110, 56, 84, 16, '#1fa2ff'); rr(cx - 19, 126, 38, 24, 8, '#d8f5ff'); for (const k of [-1, 1]) { rr(cx + k * 30 - 5, 122, 10, 22, 4, '#101820'); rr(cx + k * 30 - 5, 164, 10, 22, 4, '#101820'); }
      rr(-96, -180, 92, 34, 10, '#0008'); txt(BN(1200 + Math.floor(t * 37) % 900), -50, -162, 22, C.sun, 800); bolt(84, -163, .34, C.lime);
    }
    if (m === 'stop') { circ(0, -70, 70, null, C.heat, 12); rr(-26, -100, 17, 60, 5, C.heat); rr(9, -100, 17, 60, 5, C.heat); txt(o.sub || 'চার্জিং থেমে আছে', 0, 45, 27, C.white, 700, 'center', 200); if (o.face) face(0, 130, 1.35, o.face, t, C.white); }
    if (m === 'off') txt('', 0, 0);
    g.restore(); rr(-40, 222, 80, 5, 2, '#cfe6f5');
  }, o.rot || 0, o.al ?? 1);
}
function charger(x, y, s, w, o = {}) { // brick 210x220, output on the right
  at(x, y, s, () => {
    const dull = o.dull; for (const k of [-1, 1]) rr(-150, k * 42 - 12, 52, 24, 5, lg(-150, 0, 52, 0, '#dfe8ef', '#8897a8'));
    g.save(); g.shadowColor = TH.dark ? '#000b' : '#0b1f3f44'; g.shadowBlur = 26; g.shadowOffsetY = 12; rr(-105, -110, 210, 220, 36, dull ? lg(-105, -110, 210, 220, '#c9c2b4', '#8d8678') : lg(-105, -110, 210, 220, '#ffffff', '#b9cbdc')); g.restore();
    rr(-105, -110, 210, 220, 36, null, o.col || (dull ? '#6d675b' : C.cyan), 4); rr(96, 22, 18, 46, 6, '#3c5068');
    txt(w, 0, o.face ? -56 : -6, w.length > 5 ? 46 : 56, dull ? '#4a4436' : C.ink, 900, 'center', 178); if (o.face) face(0, 22, 1.35, o.face, o.t || 0, C.ink); else bolt(0, 64, .5, dull ? '#8a6d2a' : C.blue);
  }, o.rot || 0, o.al ?? 1);
}
function bez(a, b, c, d, f) { const u = 1 - f; return [u * u * u * a[0] + 3 * u * u * f * b[0] + 3 * u * f * f * c[0] + f * f * f * d[0], u * u * u * a[1] + 3 * u * u * f * b[1] + 3 * u * f * f * c[1] + f * f * f * d[1]]; }
function cable(a, d, t, power, o = {}) { // power 0..1 sets size and count of energy packets
  const b = o.b || [a[0] + (o.dx ?? 200), a[1]], c = o.c || [d[0], d[1] + (o.dy ?? 130)], end = o.end ?? 1;
  g.save(); g.lineCap = 'round'; const pts = []; for (let i = 0; i <= 50 * end; i++) pts.push(bez(a, b, c, d, i / 50)); if (pts.length > 1) { line(pts, TH.dark ? '#0a1a30' : '#21405f', 20); line(pts, TH.dark ? '#33557c' : '#8fb4d2', 10); }
  if (power > 0 && end >= 1) { const n = Math.round(4 + power * 14), col = o.col || C.lime; for (let i = 0; i < n; i++) { const f = (t * (o.sp || .55) + i / n) % 1, p = bez(a, b, c, d, f); glow(col, TH.dark ? 14 : 4, () => circ(p[0], p[1], 5 + power * 8, col)); } }
  if (end < 1 && pts.length) { const p = pts[pts.length - 1]; rr(p[0] - 14, p[1] - 22, 28, 44, 7, '#dfe8ef', '#3c5068', 3); } g.restore();
}
const portP = (x, y, s) => [x, y + 250 * s], portC = (x, y, s) => [x + 114 * s, y + 45 * s];
function bubble(s, x, y, t, t0, o = {}) { // speech bubble, tail: 'l' | 'r' | 'd'
  const size = o.size || 42, lines = Array.isArray(s) ? s : [s], w = Math.max(...lines.map(q => tw(q, size, 750))) + 64, h = lines.length * size * 1.35 + 36, p = prog(t, t0, .35); if (p <= 0) return;
  at(x, y, .5 + .5 * BACK(p), () => { const col = o.col || '#ffffff'; g.save(); g.shadowColor = TH.shadow; g.shadowBlur = 20; g.shadowOffsetY = 8; g.fillStyle = col; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 28); g.fill(); g.restore(); const k = o.tail === 'l' ? -1 : 1, tx = o.tx ?? 0; poly([[tx + k * 6, h / 2 - 4], [tx + k * 46, h / 2 - 4], [tx + k * 50, h / 2 + 34]], col); lines.forEach((q, i) => txt(q, 0, (i - (lines.length - 1) / 2) * size * 1.35 + 2, size, C.ink, 750)); }, 0, S(p * 2));
}
function thermo(x, y, s, temp, o = {}) { // scale 20..45 C
  at(x, y, s, () => { const f = S((temp - 20) / 25), H = 330, col = temp >= 35 ? C.hot : temp > 30 ? C.heat : C.cyan; rr(-30, -200, 60, 400, 30, TH.dark ? '#e9f4fb' : '#ffffff', TH.dark ? '#9fc4da' : '#4d7ba5', 5); circ(0, 215, 56, TH.dark ? '#e9f4fb' : '#ffffff', TH.dark ? '#9fc4da' : '#4d7ba5', 5); rr(-14, -180, 28, 380, 14, '#c9d8e4'); glow(col, TH.dark ? 18 : 0, () => { circ(0, 215, 42, col); rr(-14, 170 - H * f, 28, 60 + H * f, 12, col); }); for (let i = 0; i <= 5; i++) line([[36, 170 - H * i / 5], [54, 170 - H * i / 5]], TH.sub, 4); if (o.mark !== false) { const my = 170 - H * 15 / 25; line([[-60, my], [60, my]], C.sun, 6); txt('৩৫°C', 78, my, 44, TH.dark ? C.sun : '#a65b00', 850, 'left'); } if (o.face) face(0, 208, .95, o.face, o.t || 0, '#fff'); });
}
function heatWaves(x, y, w, t, n = 4, col = C.heat, al = .8) { for (let i = 0; i < n; i++) { const f = (t * .45 + i / n) % 1, xx = x - w / 2 + w * (i + .5) / n; g.save(); g.globalAlpha *= al * Math.sin(f * Math.PI); g.strokeStyle = col; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); for (let k = 0; k <= 12; k++) { const yy = y - f * 90 - k * 6, q = xx + Math.sin(k * .8 + t * 3) * 10; k ? g.lineTo(q, yy) : g.moveTo(q, yy); } g.stroke(); g.restore(); } }
function sunIcon(x, y, r, t, mood) { glow(C.sun, TH.dark ? 40 : 6, () => circ(x, y, r, C.sun)); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + t * .25; line([[x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25], [x + Math.cos(a) * r * 1.6, y + Math.sin(a) * r * 1.6]], TH.dark ? C.sun : '#f2a900', r * .13); } if (mood) face(x, y - r * .06, r / 46, mood, t); }
function moonIcon(x, y, r) { g.save(); g.beginPath(); g.arc(x, y, r, .6, TAU - 1.1); g.arc(x + r * .48, y - r * .12, r * .78, TAU - 1.25, .75, true); g.closePath(); g.fillStyle = '#cfe0ff'; g.fill(); g.restore(); }
function tick(x, y, s, p = 1, col = null) { col = col || (TH.dark ? C.lime : '#2fa80b'); const q = S(p); at(x, y, s, () => { const a = [-32, 2], b = [-8, 28], c = [38, -30]; const f1 = S(q * 2.2), f2 = S((q - .45) * 1.9); if (q > 0) line([a, [L(a[0], b[0], f1), L(a[1], b[1], f1)]], col, 15); if (f2 > 0) line([b, [L(b[0], c[0], f2), L(b[1], c[1], f2)]], col, 15); }); }
function cross(x, y, s, p = 1, col = C.hot) { at(x, y, s, () => { const a = S(p * 2), b = S(p * 2 - 1); if (a > 0) line([[-50, -50], [-50 + 100 * a, -50 + 100 * a]], col, 17); if (b > 0) line([[50, -50], [50 - 100 * b, -50 + 100 * b]], col, 17); }); }
function shield(x, y, s, al = 1) { at(x, y, s, () => { glow(C.cyan, 24, () => { g.beginPath(); g.moveTo(0, -150); g.quadraticCurveTo(70, -110, 135, -105); g.quadraticCurveTo(140, 60, 0, 155); g.quadraticCurveTo(-140, 60, -135, -105); g.quadraticCurveTo(-70, -110, 0, -150); g.closePath(); g.fillStyle = TH.dark ? '#27dcef2e' : '#1269e82a'; g.fill(); g.strokeStyle = TH.dark ? C.cyan : C.blue; g.lineWidth = 7; g.stroke(); }); }, 0, al); }
function pillow(x, y, w, h) { g.save(); g.shadowColor = TH.shadow; g.shadowBlur = 22; g.shadowOffsetY = 10; g.beginPath(); g.moveTo(x - w / 2, y - h / 2); g.quadraticCurveTo(x, y - h * .78, x + w / 2, y - h / 2); g.quadraticCurveTo(x + w * .56, y, x + w / 2, y + h / 2); g.quadraticCurveTo(x, y + h * .72, x - w / 2, y + h / 2); g.quadraticCurveTo(x - w * .56, y, x - w / 2, y - h / 2); g.fillStyle = lg(x - w / 2, y - h / 2, w, h, '#e4dcff', '#9c8be0'); g.fill(); g.restore(); for (let i = -1; i <= 1; i++) line([[x + i * w * .25 - 18, y - 6], [x + i * w * .25 + 18, y + 6]], '#7c69c8', 5); }

/* ---------- mechanisms ---------- */
function bus(x, y, s, o) { // cols x 2 seats. o: n seated count timeline via seat(i)->progress 0..1
  const cols = o.cols, cw = 104, W = cols * cw + 190, H = 400, t = o.t;
  at(x, y, s, () => {
    const x0 = -W / 2, y0 = -H / 2; g.save(); g.shadowColor = TH.dark ? '#000b' : '#0b1f3f44'; g.shadowBlur = 30; g.shadowOffsetY = 16; rr(x0, y0, W, H, 54, lg(x0, y0, W, H, '#18a558', '#0b6b3c')); g.restore(); rr(x0, y0, W, H, 54, null, '#bff5d2', 4);
    rr(x0 + 16, y0 + 296, W - 32, 22, 8, '#e33b3b'); rr(x0 + W - 46, y0 + 320, 26, 34, 9, '#ffe27a'); txt('ঢাকা সিটি', x0 + W * .56, y0 + 348, 40, '#f4fbff', 800);
    rr(x0 + 110, y0 + 30, W - 142, 252, 24, '#0b2233'); // open cutaway
    rr(x0 + 24, y0 + 52, 70, 318, 14, '#0b2233', '#bff5d2', 3); // door
    for (const wx of [x0 + W * .22, x0 + W * .8]) { circ(wx, y0 + H, 50, '#0d1420', '#4d5c72', 8); circ(wx, y0 + H, 18, '#b9cbdc'); }
    const seat = i => { const c = Math.floor(i / 2), r = i % 2; return [x0 + W - 92 - c * cw, y0 + 92 + r * 122]; };
    for (let i = 0; i < cols * 2; i++) { const [sx, sy] = seat(i); rr(sx - 38, sy + 12, 76, 34, 12, '#2f6fe0'); rr(sx + 22, sy - 36, 20, 76, 9, '#2459ba'); }
    const r = 33; const path = (i, p) => { const [sx, sy] = seat(i), q = [[x0 - 70 - (i % 5) * 72, y0 + 250], [x0 + 60, y0 + 235], [x0 + 130, y0 + 150], [sx - 6, y0 + 150], [sx - 6, sy - 6]], d = q.slice(1).map((a, k) => Math.hypot(a[0] - q[k][0], a[1] - q[k][1])), T = d.reduce((a, b) => a + b, 0); let m = T * S(p), k = 0; while (k < d.length - 1 && m > d[k]) m -= d[k++]; const f = d[k] ? m / d[k] : 1; return [L(q[k][0], q[k + 1][0], f), L(q[k][1], q[k + 1][1], f)]; };
    for (let i = 0; i < cols * 2; i++) { const p = o.seat(i); if (p === null || p === undefined) continue; const [px, py] = path(i, p), mv = p > 0 && p < 1; ion(px, py - (mv ? Math.abs(Math.sin(t * 11 + i)) * 12 : 0), r, o.mood ? o.mood(i, p) : 'happy', t + i); }
    if (o.extra) o.extra(x0, y0, W, H, r);
  });
}
function cell(x, y, w, h, t, o) { // battery inside: ions travel left -> graphite (right)
  const jam = o.jam || 0, fill = o.fill ?? .9; panel(x, y, w, h, 30, TH.edge); const ax = x + w * .66, aw = w * .28; const cy0 = y + h * .12, ch = h * .7;
  rr(x + w * .05, cy0, w * .1, ch, 14, lg(x, cy0, w * .1, ch, '#8b6df0', '#46309c')); for (let i = 0; i < 6; i++) rr(ax, cy0 + i * ch / 5 - 9, aw, 18, 8, TH.dark ? '#56667f' : '#3f5068');
  const r = Math.min(26, ch / 5 * .36), slots = 5 * 5; for (let i = 0; i < slots; i++) { const row = i % 5, c = Math.floor(i / 5); if ((c * 5 + (row * 2) % 5) / slots < fill) ion(ax + aw - r * 1.3 - c * (aw - r * 1.6) / 5, cy0 + (row + .5) * ch / 5, r, 'happy', t + i); }
  const n = o.n ?? 7; for (let i = 0; i < n; i++) { const f = (t * (o.sp || .22) + i / n) % 1, xx = L(x + w * .18, ax - r * (jam ? 3.6 : 1), f), yy = cy0 + ch * (((i * 2) % 5) + .5) / 5 + Math.sin(t * 2 + i) * 6; g.save(); g.globalAlpha *= S(f * 6) * S((1 - f) * 7); ion(xx, yy, r, jam ? 'worry' : 'happy', t + i); g.restore(); }
  const m = Math.round(jam * 14); for (let i = 0; i < m; i++) { const row = i % 7, c = Math.floor(i / 7); ion(ax - r * 1.1 - c * r * 1.7, cy0 + ch * (row + .5) / 7 + (c ? 8 : 0), r * .95, 'sad', t + i, 1); }
  const ls = o.ls || 30; if (o.labels !== false) { txt(o.short ? 'অ্যানোড' : 'অ্যানোড (গ্রাফাইট)', ax + aw / 2, y + h * .915, ls, TH.ink, 700, 'center', w * .34); txt('ক্যাথোড', x + w * .12, y + h * .915, ls, TH.ink, 700, 'center', w * .2); if (m > 2) txt('ধাতব লিথিয়াম', ax - w * .13, y + h * .915, ls, TH.dark ? '#e3ebf3' : '#1269e8', 800, 'center', w * .25); }
}
const rate = q => q < .5 ? 1 : 1 - .86 * IO((q - .5) / .5); // illustrative charging-speed curve
function curve(x, y, w, h, p, o = {}) { // speed against charge level
  panel(x, y, w, h, 30, TH.edge); const X = f => x + w * .13 + f * w * .77, Y = v => y + h * .8 - v * h * .58; line([[X(0), y + h * .14], [X(0), Y(0)], [X(1), Y(0)]], TH.sub, 5); const ls = o.ls || 32;
  txt('চার্জের গতি', X(0) + 16, y + h * .1, ls, TH.ink, 750, 'left'); ['০%', '৫০%', '১০০%'].forEach((s, i) => txt(s, X(i / 2), Y(0) + ls * 1.1, ls, TH.sub, 700)); const pts = []; for (let i = 0; i <= 80 * p; i++) pts.push([X(i / 80), Y(rate(i / 80))]);
  if (pts.length > 1) { g.save(); g.beginPath(); g.moveTo(X(0), Y(0)); pts.forEach(q => g.lineTo(...q)); g.lineTo(pts[pts.length - 1][0], Y(0)); g.closePath(); g.fillStyle = TH.dark ? '#a6f51c2c' : '#1269e822'; g.fill(); g.restore(); line(pts, TH.dark ? C.lime : C.blue, 10); const e = pts[pts.length - 1]; ion(e[0], e[1], o.r || 34, p > .75 ? 'worry' : 'happy', o.t || 0); }
}
function bars(x, y, w, h, t, t0, t2, o) { // two level capacity columns with a magnified gap
  const bw = w * .24; [[-1, o.a, C.lime, t0], [1, o.b, C.cyan, t2]].forEach(([k, lab, col, q]) => { const p = E(prog(t, q, 1.2)); const bx = x + k * w * .3 - bw / 2, H = h * .74; rr(bx, y - h / 2, bw, H, 20, TH.track); const v = H * .9 * p; glow(col, TH.dark ? 14 : 0, () => rr(bx, y - h / 2 + H - v, bw, v, 20, lg(bx, y - h / 2, 0, H, col, col === C.lime ? '#4fae0a' : '#0d86c9'))); txt(lab, bx + bw / 2, y + h * .34, o.ls || 46, TH.ink, 800); }); const ly = y - h / 2 + h * .74 * .1; if (t > Math.max(t0, t2) + 1.2) { g.save(); g.setLineDash([16, 12]); line([[x - w * .5, ly], [x + w * .5, ly]], TH.dark ? C.white : C.ink, 4); g.restore(); }
}
function counter(x, y, t, t0, t1, size = 120) { const n = Math.round(500 * S((t - t0) / (t1 - t0))); txt(BN(n), x, y, size, TH.key, 900); txt('চার্জ সাইকেল', x, y + size * .82, size * .34, TH.ink, 700); return n; }

/* ---------- film runtime ---------- */
function makeFilm(cfg) {
  const { W, H } = cfg, words = cfg.words, caps = []; let grp = [];
  const len = a => a.map(w => w.text).join(' ').length, phr = [];
  for (const w of words) { if (grp.length && (w.p !== grp[0].p || /[।?!,]$|\.\.\.$/.test(grp[grp.length - 1].text))) { phr.push(grp); grp = []; } grp.push(w); } phr.push(grp);
  for (const ph of phr) { let k = Math.max(Math.ceil(ph.length / cfg.capWords), Math.ceil(len(ph) / cfg.capChars)), parts; for (; ; k++) { parts = []; const target = len(ph) / k; let cur = []; for (const w of ph) { if (cur.length && parts.length < k - 1 && len(cur) + (w.text.length + 1) / 2 > target) { parts.push(cur); cur = []; } cur.push(w); } parts.push(cur); if (k >= ph.length || parts.every(a => a.length <= cfg.capWords && len(a) <= cfg.capChars)) break; } caps.push(...parts); }
  RS = cfg.scale || 1; const PW = Math.round(W * RS), PH = Math.round(H * RS);
  const layers = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = PW; c.height = PH; return c.getContext('2d'); });
  const main = document.getElementById('film').getContext('2d');
  const idx = (a, t) => { let k = 0; for (let i = 0; i < a.length; i++) if (t >= a[i][0]) k = i; return k; };
  function scene(ctx, i, t) { g = ctx; g.setTransform(RS, 0, 0, RS, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, W, H); const t0 = cfg.scenes[i][0], t1 = (cfg.scenes[i + 1] || [cfg.duration])[0], f = S((t - t0) / (t1 - t0)), z = (cfg.stage || 1) * L(1, 1.025, f); g.save(); g.translate(cfg.cx, cfg.cy + (cfg.stageDy || 0)); g.scale(z, z); g.translate(-cfg.cx, -cfg.cy); cfg.scenes[i][1](t, t - t0); g.restore(); }
  return function render(t) {
    TEXTLOG.length = 0; TH = cfg.theme; g = main; g.setTransform(RS, 0, 0, RS, 0, 0); g.globalAlpha = 1; cfg.bg(t); const i = idx(cfg.scenes, t), u = t - cfg.scenes[i][0], D = .32;
    if (i && u < D) { const p = IO(u / D), lg0 = window.LOGTEXT; window.LOGTEXT = 0; scene(layers[0], i - 1, t); window.LOGTEXT = lg0; scene(layers[1], i, t); g = main; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1 - p; g.translate(-PW * .05 * p, 0); g.drawImage(layers[0].canvas, 0, 0); g.restore(); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = p; g.translate(PW * .05 * (1 - p), 0); g.drawImage(layers[1].canvas, 0, 0); g.restore(); }
    else { scene(layers[1], i, t); g = main; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(layers[1].canvas, 0, 0); g.restore(); }
    const ti = idx(cfg.titles, t), T = cfg.titles[ti]; if (T[1] && t >= T[0]) cfg.title(T[1], E(prog(t, T[0], .35)), T[2]);
    if (t < cfg.capEnd) { let k = -1; caps.forEach((c, j) => { if (t >= c[0].start - .04) k = j; }); if (k >= 0) cfg.caption(caps[k], t); }
    if (window.SAFE && H > W) safeOverlay();
  };
}
function safeOverlay() { // review aid only (?safe=1): areas Shorts/Reels/TikTok UI covers
  g.save(); g.globalAlpha = 1; g.fillStyle = '#ff203066'; g.fillRect(0, 0, SHORTS.W, SHORTS.safeTop); g.fillRect(0, SHORTS.safeBottom, SHORTS.W, SHORTS.H - SHORTS.safeBottom); g.fillRect(SHORTS.safeRight, SHORTS.safeRightFrom, SHORTS.W - SHORTS.safeRight, SHORTS.safeBottom - SHORTS.safeRightFrom);
  g.strokeStyle = '#ff2030'; g.lineWidth = 4; g.setLineDash([18, 12]); g.strokeRect(2, SHORTS.stageTop, SHORTS.W - 4, SHORTS.stageBottom - SHORTS.stageTop); g.restore(); }
function capBox(arr, t, cx, y, size, maxW, h) {
  g.font = `750 ${size}px Bangla`; let gap = size * .32, ws = arr.map(w => g.measureText(w.text).width), full = ws.reduce((a, b) => a + b, 0) + gap * (arr.length - 1); if (full > maxW) { const k = maxW / full; size *= k; gap *= k; ws = ws.map(v => v * k); full = maxW; }
  panel(cx - full / 2 - 38, y - h / 2, full + 76, h, 24, TH.edge); let x = cx - full / 2, act = 0; arr.forEach((w, i) => { if (t >= w.start - .04) act = i; });
  arr.forEach((w, i) => { if (i === act) rr(x - 10, y - size * .78, ws[i] + 20, size * 1.56, 12, C.lime); txt(w.text, x + ws[i] / 2, y + 2, size, i === act ? '#071526' : i < act ? TH.ink : TH.sub, 750); x += ws[i] + gap; });
}
