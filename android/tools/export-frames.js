// Cuts Joe out of ../../index.html as transparent animation frames for the Android app.
// Usage: node tools/export-frames.js   (then tools/pack-frames.py crops and packs them)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const out = process.argv[2] || '/tmp/joe-frames', SUPER = process.argv[3] === 'super'; fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
let html = fs.readFileSync(path.join(__dirname, '../../index.html'), 'utf8');
const swap = (re, to) => { if (!re.test(html)) throw new Error('drawing code changed: ' + re); html = html.replace(re, () => to); };
// just him: no floor shadow, no glow
swap(/  ctx\.fillStyle = sh; ctx\.beginPath\(\); ctx\.ellipse\(pet\.x, gy \+ 4[^\n]*\n/, '');
swap(/  if \(sitting \|\| m === "happy"\) \{/, '  if (false) {');
swap(/ctx\.fillStyle = gl; ctx\.beginPath\(\); ctx\.arc\(0, -r \* 2\.3, r \* 1\.6, 0, 7\); ctx\.fill\(\);/, '');
swap(/function exprNow\(\) \{/, 'function exprNow() { return window.__p.expr || "";');
swap(/function gest\(now = performance\.now\(\)\) \{/, 'function gest() { return window.__p.g || null;');
swap(/function speaking\(\) \{/, 'function speaking() { return window.__p.talk ? 1 : 0;');
swap(/function mood\(\) \{/, 'function mood() { return "okay";');
swap(/requestAnimationFrame\(frame\);\s*\nconnect\(\);/, `window.__shot = p => {
  window.__p = p; const k = 2.8, w = 300, h = 300; cv.width = w * k; cv.height = h * k; ctx.setTransform(k, 0, 0, k, 0, 0); ctx.clearRect(0, 0, w, h);
  W = w; H = (h - 60) / .86; pet.r = 25; pet.x = w / 2; pet.y = 0; pet.squish = 0; pet.blink = p.blink ? 1 : 0; pet.wave = p.wave ? 1 : 0;
  pet.vx = p.walk ? 50 : 0; pet.look = { x: p.lx || 0, y: p.ly || 0 }; S.asleep = false; act = null; bubble = null; lastPet = -1e9;
  mode = p.mode ? { kind: p.mode, seated: true, ink: p.ink || 0 } : null;
  drawMe(p.t || .35); return cv.toDataURL('image/png'); };`);
if (SUPER) {   // his ochre shawl becomes a cape, with a diya flame on the chest
  swap(/  \/\/ ochre shawl over the right shoulder[\s\S]*?(?=  \/\/ neck and rudraksha mala)/, `  {
    ctx.fillStyle = SHAWL; ctx.beginPath(); ctx.moveTo(-r * 1.22, -r * 2.9); ctx.quadraticCurveTo(-r * .7, -r * 3.12, -r * .3, -r * 3.06); ctx.quadraticCurveTo(0, -r * 2.72, r * .3, -r * 3.06);
    ctx.quadraticCurveTo(r * .7, -r * 3.12, r * 1.22, -r * 2.9); ctx.quadraticCurveTo(r * .8, -r * 2.62, 0, -r * 2.5); ctx.quadraticCurveTo(-r * .8, -r * 2.62, -r * 1.22, -r * 2.9); ctx.fill();
    ctx.strokeStyle = "rgba(255,230,180,.5)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-r * 1.1, -r * 2.84); ctx.quadraticCurveTo(-r * .7, -r * 2.66, 0, -r * 2.56); ctx.quadraticCurveTo(r * .7, -r * 2.66, r * 1.1, -r * 2.84); ctx.stroke();
    ctx.fillStyle = "#E9A62C"; ctx.beginPath(); ctx.ellipse(0, -r * 1.62, r * .42, r * .27, 0, 0, 7); ctx.fill(); ctx.strokeStyle = SHAWL_D; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.fillStyle = "#8E3B2E"; ctx.beginPath(); ctx.ellipse(0, -r * 1.55, r * .22, r * .07, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = "#FFF6D8"; ctx.beginPath(); ctx.moveTo(-r * .07, -r * 1.57); ctx.quadraticCurveTo(-r * .1, -r * 1.7, 0, -r * 1.83); ctx.quadraticCurveTo(r * .1, -r * 1.7, r * .07, -r * 1.57); ctx.fill();
  }
`);
  swap(/  const seated = pose !== "stand", arms = [^\n]*\n/, `  const seated = pose !== "stand", arms = !seated && g && LIMBS[g];
  { const c = window.__p.cape || {}, len = c.len == null ? (seated ? 2.9 : .55) : c.len, w = c.w || 1.45, side = c.side || 0, f = c.f || 0, end = -r * len, wob = k => Math.sin(f + k) * r * .16;
    ctx.save(); if (seated) ctx.translate(0, r * .72); else if (window.__p.land != null) ctx.translate(0, r * .82); const y1 = seated ? -r * 1.02 : end;
    const g1 = ctx.createLinearGradient(0, -r * 3, 0, y1); g1.addColorStop(0, SHAWL_D); g1.addColorStop(1, SHAWL); ctx.fillStyle = g1;
    ctx.beginPath(); ctx.moveTo(-r * 1.2, -r * 2.92); ctx.quadraticCurveTo(-r * (w + .05) + side * r * .5, (y1 - r * 2.9) / 2, -r * w + side * r + wob(0), y1 + wob(1));
    for (let i = 0; i < 4; i++) { const a = -w + (i + .5) * w / 2, b = -w + (i + 1) * w / 2; ctx.quadraticCurveTo(a * r + side * r, y1 + r * .16 + wob(i + 1), b * r + side * r + (i === 3 ? wob(3) : 0), y1 + wob(i + 2)); }
    ctx.quadraticCurveTo(r * (w + .05) + side * r * .5, (y1 - r * 2.9) / 2, r * 1.2, -r * 2.92); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(90,50,15,.35)"; ctx.lineWidth = 1; for (const q of [-.6, -.2, .25, .65]) { ctx.beginPath(); ctx.moveTo(q * r, -r * 2.8); ctx.quadraticCurveTo(q * r * w + side * r * .4, (y1 - r * 2.8) / 2, q * r * w * 1.1 + side * r + wob(q * 3), y1); ctx.stroke(); }
    ctx.restore(); }
`);
  swap(/LIMBS\.yawn = LIMBS\.stretch;/, `LIMBS.yawn = LIMBS.stretch;
LIMBS.fly = [[[-1.1, -2.85], [-1.28, -2.15], [-1.1, -1.55]], [[1.1, -2.85], [1.22, -3.8], [1.0, -5.2]]];
LIMBS.land = [[[-1.1, -2.85], [-1.95, -2.98], [-2.8, -3.3]]];
LIMBS.drop = [[[-1.1, -2.85], [-1.75, -2.75], [-2.0, -3.55]], [[1.1, -2.85], [1.75, -2.75], [2.0, -3.55]]];
LIMBS.hero = [[[-1.1, -2.85], [-1.8, -2.25], [-1.0, -1.7]], [[1.1, -2.85], [1.8, -2.25], [1.0, -1.7]]];
LIMBS.power = [[[-1.1, -2.85], [-1.5, -2.05], [-.62, -2.0]], [[1.1, -2.85], [1.5, -2.05], [.62, -2.0]]];`);
  // the landing: one knee and one fist on the ground, the other arm flung back, dust flying
  swap(/  if \(!seated\) \{\n  \/\/ legs: loose pajama/, `  const KNEEL = window.__p.land != null, DROP = .82;
  if (KNEEL) { const d = window.__p.land; if (d < 1) for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) { const q = i / 4, X = sd * r * (.9 + d * (1.3 + q * 1.5)), Y = -r * (.08 + Math.sin(q * 3 + .4) * d * .5), R = r * (.16 + .3 * d) * (1.1 - q * .5);
      ctx.fillStyle = "rgba(222,208,182," + (.85 * (1 - d)).toFixed(2) + ")"; ctx.beginPath(); ctx.ellipse(X, Y, R * 1.25, R * .8, 0, 0, 7); ctx.fill(); }
    ctx.translate(0, r * DROP); }
  if (KNEEL) {} else if (!seated) {
  // legs: loose pajama`);
  swap(/    if \(g === "namaste"\) drawPalms\(r\);/, `    if (g === "namaste") drawPalms(r);
    if (g === "land") { const G = -r * DROP, leg = (pts, w) => { ctx.lineCap = ctx.lineJoin = "round"; for (const [c, k] of [["#CFC6B2", w + .07], [PAJAMA, w]]) { ctx.strokeStyle = c; ctx.lineWidth = r * k; ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[0] * r, G + q[1] * r) : ctx.moveTo(q[0] * r, G + q[1] * r)); ctx.stroke(); } };
      leg([[.3, -.75], [.62, -.22], [1.25, -.16]], .4);
      ctx.fillStyle = SKIN; ctx.beginPath(); ctx.ellipse(1.52 * r, G - r * .13, r * .2, r * .1, 0, 0, 7); ctx.fill();
      leg([[-.35, -.95], [-1.12, -1.12], [-1.15, -.3]], .44);
      ctx.fillStyle = SKIN; ctx.beginPath(); ctx.roundRect(-1.42 * r, G - r * .17, r * .5, r * .13, r * .06); ctx.fill(); ctx.fillStyle = "#6B4A30"; ctx.fillRect(-1.44 * r, G - r * .05, r * .54, r * .05);
      limb(r, [1.1, -2.85], [1.5, -1.8], [.72, -1.0]); }`);
  swap(/headOff = sitting \? 4\.01 : 4\.95;/, 'headOff = sitting ? 4.01 : window.__p.land != null ? 3.84 : 4.95;');
  swap(/ctx\.save\(\); ctx\.translate\(pet\.x, base \+ bounce\);/, 'ctx.save(); ctx.translate(pet.x, base + bounce); if (window.__p.land != null) ctx.transform(1, 0, -.13, 1, 0, 0);');
  swap(/pet\.look\.x \* \.05\);/, 'window.__p.land != null ? (window.__p.ly ? .16 : .04) : pet.look.x * .05);');
  swap(/const FRONT = \{ think: true, sip: true \};/, 'const FRONT = { think: true, sip: true, power: true };');
  swap(/function drawFront\(r, t, g\) \{/, `function drawFront(r, t, g) {
  if (g === "power") { const o = window.__p.orb, R = r * (.35 + .5 * o), y = -r * 2.02; ctx.save(); ctx.scale(1, BODY_SX / BODY_SY); const Y = y * BODY_SY / BODY_SX;
    const q = ctx.createRadialGradient(0, Y, 0, 0, Y, R * 1.5); q.addColorStop(0, "#FFFFFF"); q.addColorStop(.35, "#FFF0B8"); q.addColorStop(.6, "rgba(255,196,80,.85)"); q.addColorStop(1, "rgba(255,170,60,0)"); ctx.fillStyle = q; ctx.beginPath(); ctx.arc(0, Y, R * 1.5, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(255,244,205,.95)"; ctx.lineWidth = 1.3; for (let i = 0; i < 6; i++) { const a = i * 1.047 + o * 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * R * .9, Y + Math.sin(a) * R * .9); ctx.lineTo(Math.cos(a) * R * 1.35, Y + Math.sin(a) * R * 1.35); ctx.stroke(); } ctx.restore(); return; }`);
}
const TAU = Math.PI * 2, A = {};
A.idle = [{}, { blink: 1 }, { lx: -.9 }, { lx: .9 }, { expr: 'smile' }];
A.walkl = Array.from({ length: 8 }, (_, i) => ({ walk: 1, lx: -.9, t: i / 8 * TAU / 9 }));
A.walkr = Array.from({ length: 8 }, (_, i) => ({ walk: 1, lx: .9, t: i / 8 * TAU / 9 }));
A.talk = [.02, .12, .2, .27, .42, .5].map(t => ({ talk: 1, t }));
A.wave = Array.from({ length: 6 }, (_, i) => ({ wave: 1, expr: 'smile', t: i / 6 * TAU / 18 }));
A.namaste = [{ g: 'namaste', expr: 'calm' }];
A.laugh = Array.from({ length: 4 }, (_, i) => ({ g: 'laugh', expr: 'laugh', t: i / 4 * Math.PI / 15 }));
A.stretch = [{ g: 'stretch', expr: 'yawn' }];
A.think = [{ g: 'think', expr: 'thoughtful' }];
A.sip = Array.from({ length: 8 }, (_, i) => ({ g: 'sip', expr: 'calm', t: i / 8 / .45 }));
A.dangle = Array.from({ length: 6 }, (_, i) => ({ g: 'stretch', expr: 'surprised', walk: 1, t: i / 6 * TAU / 9 }));
A.chant = [{ mode: 'chant' }];
A.sit = [{ mode: 'sit', expr: 'soft' }, { mode: 'sit', expr: 'soft', blink: 1 }];
A.write = Array.from({ length: 4 }, (_, i) => ({ mode: 'write', ly: 1, ink: .3 + i * .15, t: i / 4 * TAU / 7 }));
A.study = Array.from({ length: 4 }, (_, i) => ({ mode: 'study', ly: 1, t: i / 4 * TAU / 7 }));
if (SUPER) {
  const cyc = (n, fn) => Array.from({ length: n }, (_, i) => fn(i / n * TAU, i));
  A.fly = cyc(6, f => ({ g: 'fly', expr: 'serious', ly: -1, cape: { len: -1.5, w: .95, f } }));
  A.hover = cyc(8, f => ({ g: 'hero', expr: 'smile', cape: { len: .1, w: 1.6, f, side: .25 * Math.sin(f) } }));
  A.hero = cyc(8, f => ({ g: 'hero', expr: 'serious', cape: { len: .4, w: 1.75, f, side: .35 } }));
  A.drop = cyc(6, f => ({ g: 'drop', expr: 'serious', ly: 1, cape: { len: 5.5, w: 1.25, f } }));
  A.land = [0, .2, .4, .6, .8, 1, 1, 1].map((d, i) => ({ g: 'land', land: d, expr: 'serious', ly: i < 6 ? 1 : 0, cape: { len: [3.9, 3.5, 2.9, 2.2, 1.5, .95, .84, .84][i], w: [1.7, 1.8, 1.9, 1.95, 1.95, 1.9, 1.85, 1.85][i], f: i } }));
  A.power = cyc(8, (f, i) => ({ g: 'power', expr: 'serious', orb: i < 6 ? i / 5 : 1 - (i - 5) * .12, cape: { len: .4, w: 1.7, f } }));
  A.dashl = cyc(8, f => ({ walk: 1, lx: -.9, expr: 'smile', t: f / 9, cape: { len: 1.2, w: 1.1, f, side: 1.5 } }));
  A.dashr = cyc(8, f => ({ walk: 1, lx: .9, expr: 'smile', t: f / 9, cape: { len: 1.2, w: 1.1, f, side: -1.5 } }));
  A.idle.forEach(q => q.cape = { len: .5 }); for (const k of ['walkl', 'walkr']) A[k].forEach((q, i) => q.cape = { len: .6, f: i / 8 * TAU, side: k === 'walkl' ? .3 : -.3 });
}
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => { console.error(e.message); process.exitCode = 1; });
  await p.addInitScript(() => { window.__p = {}; window.requestAnimationFrame = () => 0; });
  await p.route('http://local/', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><meta charset=utf8><body>' + html }));
  await p.route(/fonts\./, r => r.abort()); await p.goto('http://local/');
  let n = 0; for (const [k, fr] of Object.entries(A)) for (let i = 0; i < fr.length; i++) {
    const d = await p.evaluate(q => window.__shot(q), fr[i]); fs.writeFileSync(`${out}/${k}_${i}.png`, Buffer.from(d.split(',')[1], 'base64')); n++; }
  console.log(n + ' frames'); await b.close();
})();
