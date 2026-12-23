// Cuts Joe out of ../../index.html as transparent animation frames for the Android app.
// Usage: node tools/export-frames.js   (then tools/pack-frames.py crops and packs them)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const out = process.argv[2] || '/tmp/joe-frames'; fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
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
  window.__p = p; const k = 2.8, w = 260, h = 230; cv.width = w * k; cv.height = h * k; ctx.setTransform(k, 0, 0, k, 0, 0); ctx.clearRect(0, 0, w, h);
  W = w; H = (h - 14) / .86; pet.r = 25; pet.x = w / 2; pet.y = 0; pet.squish = 0; pet.blink = p.blink ? 1 : 0; pet.wave = p.wave ? 1 : 0;
  pet.vx = p.walk ? 50 : 0; pet.look = { x: p.lx || 0, y: p.ly || 0 }; S.asleep = false; act = null; bubble = null; lastPet = -1e9;
  mode = p.mode ? { kind: p.mode, seated: true, ink: p.ink || 0 } : null;
  drawMe(p.t || .35); return cv.toDataURL('image/png'); };`);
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
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => { console.error(e.message); process.exitCode = 1; });
  await p.addInitScript(() => { window.__p = {}; window.requestAnimationFrame = () => 0; });
  await p.route('http://local/', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><meta charset=utf8><body>' + html }));
  await p.route(/fonts\./, r => r.abort()); await p.goto('http://local/');
  let n = 0; for (const [k, fr] of Object.entries(A)) for (let i = 0; i < fr.length; i++) {
    const d = await p.evaluate(q => window.__shot(q), fr[i]); fs.writeFileSync(`${out}/${k}_${i}.png`, Buffer.from(d.split(',')[1], 'base64')); n++; }
  console.log(n + ' frames'); await b.close();
})();
