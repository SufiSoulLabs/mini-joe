// Cuts Joe out of ../../index.html as transparent animation frames for the Android app.
// Usage: node tools/export-frames.js   (then tools/pack-frames.py crops and packs them)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), powers = require('./powers');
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
swap(/function mouthing\(now\) \{/, 'function mouthing(now) { return SAY[window.__p.talk] || null;');
swap(/function mood\(\) \{/, 'function mood() { return "okay";');
swap(/requestAnimationFrame\(frame\);\s*\nconnect\(\);/, (SUPER ? powers.draw : '') + `window.__shot = p => {
  window.__p = p; const k = 2.8, w = 300 + 2 * (p.pad || 0), h = 300 + (p.sky || 0);   /* more room at the sides or above for the bigger powers */ cv.width = w * k; cv.height = h * k; ctx.setTransform(k, 0, 0, k, 0, 0); ctx.clearRect(0, 0, w, h);
  W = w; H = (h - 60) / .86; pet.r = 25; pet.x = w / 2; pet.y = 0; pet.squish = 0; pet.blink = p.blink ? 1 : 0; pet.wave = p.wave ? 1 : 0;
  if (p.from) { const u = p.from; delete p.from; pet.fc = null; window.__p = u; const f0 = faceNow(false); window.__p = p; const f1 = faceNow(false); p.fc = {}; for (const q in f1) p.fc[q] = f0[q] + (f1[q] - f0[q]) * p.into;   const t1 = p.t || .35, t0 = t1 - p.into * .34; window.__shot(Object.assign({ t: t0 }, u)); window.__shot(Object.assign({}, p, { t: t0, keep: 1 })); ctx.clearRect(0, 0, w, h); window.__p = p; mode = p.mode ? { kind: p.mode, seated: true, ink: 0 } : null; } else if (!p.keep) pet.limbs = null;
  if (p.lid != null) { p.fc = Object.assign(faceNow(false), { lid: p.lid }); }
  pet.head = pet.feet = pet.hand = null; pet.stance = pet.wind = pet.beat = pet.breath = 0; pet.yaw = Math.max(-1, Math.min(1, (p.lx || 0) * .5 + (p.legs ? 0 : (p.walk || 0) * .5))); { const q = (BEND[p.wave ? 'wave' : p.g] || (p.g === 'stretch' && !p.legs ? [0, .034, -.05] : [0, 0, 0])), k = p.into != null ? p.into : 1; pet.bend = q.map(v => v * k); } pet.fc = p.fc || null; pet.loose = null; pet.low = p.low != null ? p.low : p.mode ? 1 : 0;
  pet.vx = (p.walk || 0) * 50; pet.phase = p.phase || 0; pet.gait = p.walk && !p.legs ? 1 : 0; pet.turn = pet.face = Math.sign(p.walk || 1); pet.legs = p.legs || null; pet.toes = p.toes; pet.point = p.point; if (p.arms) LIMBS[p.g] = p.arms; pet.look = { x: p.lx || 0, y: p.ly || 0 }; S.asleep = false; act = null; bubble = null; lastPet = -1e9;
  mode = p.mode ? { kind: p.mode, seated: true, ink: p.ink || 0 } : null;
  if (p.fx) fxBack(p, p.t || .35); drawMe(p.t || .35); if (p.fx) fxFront(p, p.t || .35); return cv.toDataURL('image/png'); };`);
if (SUPER) {   // his ochre shawl becomes a cape, with a diya flame on the chest, a belt, gauntlets and boots
  swap(/HEM = \.78,/, 'HEM = 1.0,'); swap(/const FIST = \{/, 'const FIST = { fly: 1, drop: 1, hero: 1, cling: 1, bolt: 1,'); swap(/FOOT = SKIN;/, 'FOOT = "#9A5427";'); swap(/function shawlCap\(r\) \{/, 'function shawlCap(r) { return yoke(r, 1);');
  swap(/function yoke\(r\) \{/, 'function yoke(r, sd = -1) {'); swap(/shoulder\(r, -1, \.1, \.3\)/, 'shoulder(r, sd, .1, .3)');   // white cloth on both shoulders, starting outside the cape's collar
  swap(/c = \[\(sd \* \.44 \+ yw \* \.05\) \* r, -3\.93 \* r\]/, 'c = [(sd * .84 + yw * .05) * r, -3.7 * r]'); swap(/\(a\[1\] - w - \.06\) \* r/, '(a[1] - w + .02) * r'); swap(/sd \* \.55 \* r, -3\.3 \* r\); ctx\.closePath\(\); ctx\.fill/, 'sd * .84 * r, -3.3 * r); ctx.closePath(); ctx.fill'); swap(/sd \* \.55 \* r, -3\.3 \* r\)/, 'sd * .84 * r, -3.3 * r)');
  swap(/const SKIN = /, 'const GOLD = "#E6AA35", GOLD_D = "#A06A1C", BOOT = "#9A5427", BOOT_D = "#6E3816", SKIN = ');
  swap(/function forearm\(r, c, w\) \{/, `function forearm(r, c, w) {
  cone(r, c, w, .235, .165, GOLD_D); cone(r, c, w, .205, .135, GOLD); const n = mixP(c, w, .86), m = mixP(c, w, .98); cone(r, n, m, .18, .18, GOLD_D); cone(r, mixP(c, w, .885), mixP(c, w, .955), .16, .16, "#FFD97A");
  ctx.strokeStyle = "rgba(255,246,210,.7)"; ctx.lineCap = "round"; ctx.lineWidth = r * .05; const p = mixP(c, w, .35), q = mixP(c, w, .75); ctx.beginPath(); ctx.moveTo((p[0] - .07) * r, p[1] * r); ctx.lineTo((q[0] - .05) * r, q[1] * r); ctx.stroke(); return;`);
  swap(/function shoe\(r, an, sa, o, over\) \{[^\n]*\n  if \(over\) return;/, `function shoe(r, an, sa, o, over) {
  if (!over) return; const B = o.far ? BOOT_D : BOOT, E = o.far ? "#4F2710" : "#7A3F1B", top = [an[0] - Math.cos(sa) * .62, an[1] - Math.sin(sa) * .62], low = [an[0] + Math.cos(sa) * .06, an[1] + Math.sin(sa) * .06];
  ctx.save(); ctx.translate(an[0] * r, an[1] * r); ctx.rotate(o.tip || 0); ctx.scale(r * o.dir * (o.short || 1), r); ctx.fillStyle = B; ctx.beginPath(); ctx.moveTo(-.19, -.12); ctx.lineTo(.17, -.14); ctx.quadraticCurveTo(.22, -.03, .38, -.02); ctx.quadraticCurveTo(.54, .02, .52, .17); ctx.lineTo(-.21, .17); ctx.quadraticCurveTo(-.24, 0, -.19, -.12); ctx.fill();
  ctx.fillStyle = "#4A2510"; ctx.beginPath(); ctx.roundRect(-.23, .14, .78, .07, .03); ctx.fill(); ctx.strokeStyle = "rgba(255,214,160,.35)"; ctx.lineWidth = .04; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(.26, .02); ctx.quadraticCurveTo(.4, .02, .45, .08); ctx.stroke(); ctx.restore();
  cone(r, top, low, .255, .2, E); cone(r, top, low, .235, .18, B); const m = [top[0] + Math.cos(sa) * .12, top[1] + Math.sin(sa) * .12]; cone(r, top, m, .275, .265, GOLD_D); cone(r, [top[0] + Math.cos(sa) * .02, top[1] + Math.sin(sa) * .02], [top[0] + Math.cos(sa) * .1, top[1] + Math.sin(sa) * .1], .262, .256, GOLD); return;`);
  swap(/  \/\/ placket, buttons and embroidery[\s\S]*?(?=  \/\/ ochre shawl over)/, `  ctx.strokeStyle = "rgba(200,140,40,.9)"; ctx.lineWidth = r * .06; ctx.beginPath(); ctx.moveTo(-r * .87, -r * (hem + .04)); ctx.quadraticCurveTo(0, -r * (hem - .03), r * .87, -r * (hem + .04)); ctx.stroke();
  for (const sd of [-1, 1]) { ctx.fillStyle = "#8E3B2E"; ctx.beginPath(); ctx.moveTo(sd * r * 1.2, -r * 2.55); ctx.bezierCurveTo(sd * r * 1.1, -r * 2.2, sd * r * .92, -r * 1.9, sd * r * .81, -r * 1.6); ctx.lineTo(sd * r * .6, -r * 1.6); ctx.quadraticCurveTo(sd * r * .8, -r * 2.05, sd * r * 1.2, -r * 2.55); ctx.fill(); }   // side panels, drawing the waist in
  ctx.fillStyle = GOLD_D; ctx.beginPath(); ctx.moveTo(-r * .84, -r * 1.7); ctx.quadraticCurveTo(0, -r * 1.6, r * .84, -r * 1.7); ctx.lineTo(r * .85, -r * 1.43); ctx.quadraticCurveTo(0, -r * 1.31, -r * .85, -r * 1.43); ctx.closePath(); ctx.fill();
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.moveTo(-r * .83, -r * 1.665); ctx.quadraticCurveTo(0, -r * 1.565, r * .83, -r * 1.665); ctx.lineTo(r * .84, -r * 1.47); ctx.quadraticCurveTo(0, -r * 1.35, -r * .84, -r * 1.47); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#8E3B2E"; ctx.beginPath(); ctx.ellipse(0, -r * 1.51, r * .25, r * .165, 0, 0, 7); ctx.fill(); ctx.strokeStyle = "#FFE9B0"; ctx.lineWidth = 1.2; ctx.stroke();
`);
  swap(/  \/\/ ochre shawl over the right shoulder[\s\S]*?(?=  \/\/ neck and rudraksha mala)/, `  {
    ctx.fillStyle = SHAWL; ctx.beginPath(); ctx.moveTo(-r * 1.2, -r * 2.82); ctx.quadraticCurveTo(-r * .8, -r * 3.02, -r * .42, -r * 3.12); ctx.quadraticCurveTo(0, -r * 2.72, r * .42, -r * 3.12);
    ctx.quadraticCurveTo(r * .8, -r * 3.02, r * 1.2, -r * 2.82); ctx.quadraticCurveTo(r * .8, -r * 2.62, 0, -r * 2.5); ctx.quadraticCurveTo(-r * .8, -r * 2.62, -r * 1.2, -r * 2.82); ctx.fill();
    ctx.strokeStyle = "rgba(255,230,180,.5)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-r * 1.1, -r * 2.84); ctx.quadraticCurveTo(-r * .7, -r * 2.66, 0, -r * 2.56); ctx.quadraticCurveTo(r * .7, -r * 2.66, r * 1.1, -r * 2.84); ctx.stroke();
    ctx.save(); ctx.translate(tw * r, 0); ctx.fillStyle = "#E9A62C"; ctx.beginPath(); ctx.ellipse(0, -r * 2.2, r * .47, r * .31, 0, 0, 7); ctx.fill(); ctx.strokeStyle = SHAWL_D; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.fillStyle = "#8E3B2E"; ctx.beginPath(); ctx.ellipse(0, -r * 2.13, r * .25, r * .08, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = "#FFF6D8"; ctx.beginPath(); ctx.moveTo(-r * .08, -r * 2.15); ctx.quadraticCurveTo(-r * .12, -r * 2.29, 0, -r * 2.44); ctx.quadraticCurveTo(r * .12, -r * 2.29, r * .08, -r * 2.15); ctx.fill(); ctx.restore();
  }
`);
  swap(/Math\.sin\(a\) \* r \* \.75, r \* \.055/, 'Math.sin(a) * r * .44, r * .055'); swap(/  ctx\.fillStyle = "rgba\(255,200,150,\.35\)"; for \(let i = 0; i <= 14; i \+= 2\)[^\n]*\n[^\n]*guru bead\n[^\n]*\n/, '');
  swap(/  const seated = pose !== "stand", arms = [^\n]*\n/, `  const seated = pose !== "stand", arms = !seated && g && LIMBS[g];
  { const c = window.__p.cape || {}, len = c.len == null ? (seated ? 2.9 : .55) : c.len, low = pet.low || 0, w = c.w || 1.45, side = c.side || 0, f = c.f || 0, end = -r * len, wob = k => Math.sin(f + k) * r * .16;
    ctx.save(); if (low) ctx.translate(0, r * .72 * low); else if (window.__p.land != null) ctx.translate(0, r * .82); const y1 = low ? -r * (.55 + .47 * low) : end;
    const g1 = ctx.createLinearGradient(0, -r * 3, 0, y1); g1.addColorStop(0, SHAWL_D); g1.addColorStop(1, SHAWL); ctx.fillStyle = g1;
    ctx.beginPath(); ctx.moveTo(-r * 1.06, -r * 2.84); ctx.quadraticCurveTo(-r * (w + .05) + side * r * .5, (y1 - r * 2.9) / 2, -r * w + side * r + wob(0), y1 + wob(1));
    for (let i = 0; i < 4; i++) { const a = -w + (i + .5) * w / 2, b = -w + (i + 1) * w / 2; ctx.quadraticCurveTo(a * r + side * r, y1 + r * .16 + wob(i + 1), b * r + side * r + (i === 3 ? wob(3) : 0), y1 + wob(i + 2)); }
    ctx.quadraticCurveTo(r * (w + .05) + side * r * .5, (y1 - r * 2.9) / 2, r * 1.06, -r * 2.84); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(90,50,15,.35)"; ctx.lineWidth = 1; for (const q of [-.6, -.2, .25, .65]) { ctx.beginPath(); ctx.moveTo(q * r, -r * 2.8); ctx.quadraticCurveTo(q * r * w + side * r * .4, (y1 - r * 2.8) / 2, q * r * w * 1.1 + side * r + wob(q * 3), y1); ctx.stroke(); }
    ctx.restore(); }
`);
  swap(/LIMBS\.yawn = LIMBS\.stretch;/, `LIMBS.yawn = LIMBS.stretch;
LIMBS.fly = [[[-1.1, -2.85], [-1.28, -2.15], [-1.1, -1.55]], [[1.1, -2.85], [1.9, -3.6], [1.36, -4.3]]];
LIMBS.drop = [[[-1.1, -2.85], [-1.75, -2.5], [-2.0, -1.9]], [[1.1, -2.85], [2.4, -2.9], [1.95, -3.75]]];
LIMBS.hero = [[[-1.1, -2.85], [-2.4, -2.25], [-1.06, -1.72]], [[1.1, -2.85], [2.4, -2.25], [1.06, -1.72]]];
LIMBS.power = [[[-1.1, -2.85], [-1.5, -2.05], [-.62, -2.0]], [[1.1, -2.85], [1.5, -2.05], [.62, -2.0]]];`);
  // The landing. d: dust and shock 0..1, cape: 0 thrown up .. 1 settled, up: head 0 bowed .. 1 looking at you. Drawn in units of r, ground at y = 0.
  swap(/function drawMe\(t\) \{/, `function drawLanding(p, t) {
  const r = pet.r, L = p.land, u = L.u || 0, P = (x, y) => [x * r, y * r], mix = (a, b, k) => a + (b - a) * k;
  const go = (a, b) => a.map((q, i) => [mix(q[0], b[i][0], u), mix(q[1], b[i][1], u)]);
  const line = (pts, w, col, edge) => { ctx.lineCap = ctx.lineJoin = "round"; for (const [c, k] of [[edge, w + .09], [col, w]]) { ctx.strokeStyle = c; ctx.lineWidth = r * k; ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(...P(...q)) : ctx.moveTo(...P(...q))); ctx.stroke(); } };
  const band = (a, b) => { ctx.lineCap = "butt"; ctx.strokeStyle = GOLD; ctx.lineWidth = r * .6; ctx.beginPath(); ctx.moveTo(...P(...a)); ctx.lineTo(...P(...b)); ctx.stroke(); ctx.lineCap = "round"; };
  const blob = pts => { ctx.beginPath(); ctx.moveTo(...P(...pts[0])); for (let i = 1; i < pts.length; i += 2) ctx.quadraticCurveTo(...P(...pts[i]), ...P(...pts[i + 1])); ctx.closePath(); ctx.fill(); };
  const fist = (x, y, R) => { ctx.fillStyle = SKIN; ctx.strokeStyle = SKIN_D; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect((x - R) * r, (y - R * .85) * r, R * 2 * r, R * 1.75 * r, R * .55 * r); ctx.fill(); ctx.stroke(); for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo((x + i * R * .5) * r, (y + R * .15) * r); ctx.lineTo((x + i * R * .5) * r, (y + R * .75) * r); ctx.stroke(); } };
  ctx.save(); ctx.translate(pet.x, ground());
  // the ground cracks under the fist, lit from inside like a diya; the light dies down, embers drift up
  { const g = L.glow, F = 1.74, open = Math.min(1, L.t / .1), fade = L.crack;
    if (g > 0) { ctx.save(); ctx.translate(F * r, 0); ctx.scale(1, .2); const q = ctx.createRadialGradient(0, 0, 0, 0, 0, 2.5 * r); q.addColorStop(0, "rgba(255,214,120," + .85 * g + ")"); q.addColorStop(.5, "rgba(255,160,50," + .4 * g + ")"); q.addColorStop(1, "rgba(255,140,40,0)"); ctx.fillStyle = q; ctx.beginPath(); ctx.arc(0, 0, 2.5 * r, 0, 7); ctx.fill(); ctx.restore(); }
    // each crack is a sliver: widest at the fist, jagged, down to a point, with a side branch or two
    const C = [[[0,0],[.5,-.03],[.8,.05],[1.25,0],[1.6,.07],[2.3,.03]], [[.8,.05],[1.1,.13],[1.5,.13],[1.8,.2]], [[1.25,0],[1.5,-.07],[1.95,-.08]], [[0,0],[-.45,.05],[-.85,-.01],[-1.3,.07],[-1.7,.02],[-2.2,.08]], [[-.85,-.01],[-1.1,-.09],[-1.55,-.09]], [[-.45,.05],[-.75,.15],[-1.2,.16],[-1.5,.23]], [[0,0],[.22,.12],[.6,.2],[.85,.29]], [[0,0],[-.12,.13],[-.42,.22],[-.5,.3]], [[0,0],[.3,-.1],[.75,-.14],[1.05,-.2]]];
    const sliver = (c, w) => { const n = c.length - 1, at = (k, sd) => { const a = c[Math.max(0, k - 1)], b = c[Math.min(n, k + 1)], dx = b[0] - a[0], dy = (b[1] - a[1]), L2 = Math.hypot(dx, dy) || 1, h = w * (1 - k / n) * (k % 2 ? 1 : .7) * sd; return [(F + (c[k][0] - dy / L2 * h) * open) * r, (.04 + (c[k][1] + dx / L2 * h * .7) * open) * r]; };
      ctx.beginPath(); ctx.moveTo(...at(0, 1)); for (let k = 1; k <= n; k++) ctx.lineTo(...at(k, 1)); for (let k = n; k >= 0; k--) ctx.lineTo(...at(k, -1)); ctx.closePath(); ctx.fill(); };
    if (fade > 0) { ctx.fillStyle = "rgba(48,28,16," + .85 * fade + ")"; C.forEach((c, i) => sliver(c, i % 3 ? .05 : .075)); ctx.fillStyle = "rgba(255," + Math.round(150 + 90 * g) + "," + Math.round(50 + 130 * g) + "," + Math.min(1, g * 1.3) + ")"; C.forEach((c, i) => sliver(c, i % 3 ? .028 : .045)); }
    for (let i = 0; i < 11; i++) { const born = .12 + (i * .37 % 1) * .85, age = (L.t - born) / .95; if (age < 0 || age > 1) continue; const X = F + ((i * .618 % 1) - .5) * 3.2 + Math.sin(age * 5 + i) * .12, Y = .05 - age * (1.4 + (i * .29 % 1) * 1.7), a = Math.sin(Math.PI * age);
      ctx.fillStyle = "rgba(255,170,60," + .3 * a + ")"; ctx.beginPath(); ctx.arc(X * r, Y * r, r * .13, 0, 7); ctx.fill(); ctx.fillStyle = "rgba(255,226,150," + a + ")"; ctx.beginPath(); ctx.arc(X * r, Y * r, r * .05, 0, 7); ctx.fill(); } }
  const slabs = front => { if (!(L.slab > 0)) return; [[-1.35, .55, .5, -1, 0], [-.7, .75, .62, -1, 0], [.75, .85, .6, 1, 0], [1.45, .6, .52, 1, 0], [-1.75, .42, .4, -1, 1], [.05, .38, .5, 1, 1], [1.95, .4, .42, 1, 1], [1.0, .42, .5, 1, 1]].forEach(([dx, h, w, sd, f], i) => { if (!!f !== front) return; const up = L.slab, X = 1.74 + dx * (.8 + .2 * up), a = Math.min(1, L.crack * 1.4);   // broken stone, kicked up round the fist
      ctx.save(); ctx.globalAlpha = a; ctx.translate(X * r, .06 * r); ctx.rotate(sd * (.35 + .25 * Math.abs(dx) / 2) * up); ctx.scale(r, r); const H = h * up; ctx.fillStyle = "#6E5842"; ctx.beginPath(); ctx.moveTo(-w * .5, .06); ctx.lineTo(-w * .42, -H * .82); ctx.lineTo(-w * .05, -H); ctx.lineTo(w * .4, -H * .7); ctx.lineTo(w * .5, .06); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#9A8062"; ctx.beginPath(); ctx.moveTo(-w * .42, -H * .82); ctx.lineTo(-w * .05, -H); ctx.lineTo(w * .4, -H * .7); ctx.lineTo(w * .05, -H * .62); ctx.closePath(); ctx.fill(); if (L.glow > 0) { ctx.strokeStyle = "rgba(255,196,84," + L.glow + ")"; ctx.lineWidth = .06; ctx.beginPath(); ctx.moveTo(-sd * w * .47, .04); ctx.lineTo(-sd * w * .4, -H * .72); ctx.stroke(); } ctx.restore(); }); };
  if (L.beams > 0) for (const [x, h, k] of [[-.95, 3.2, 1], [-.3, 4.6, .7], [.35, 5.4, .9], [.95, 3.8, .6], [1.6, 2.6, 1], [-1.7, 2.3, .8]]) { const g = ctx.createLinearGradient(0, 0, 0, -h * r * (.5 + .5 * L.beams)); g.addColorStop(0, "rgba(255,226,140," + .75 * k * L.beams + ")"); g.addColorStop(1, "rgba(255,180,70,0)"); ctx.fillStyle = g; const X = (1.74 + x) * r, H = -h * r * (.5 + .5 * L.beams); ctx.beginPath(); ctx.moveTo(X - .05 * r, .05 * r); ctx.lineTo(X + (x * .28 - .2) * r, H); ctx.lineTo(X + (x * .28 + .2) * r, H); ctx.lineTo(X + .05 * r, .05 * r); ctx.fill(); }   // light out of the cracks
  slabs(false);
  if (L.flash > 0) { const f = L.flash; ctx.save(); ctx.translate(1.74 * r, -.12 * r); const R = r * (1.1 + (1 - f) * 1.2), q = ctx.createRadialGradient(0, 0, 0, 0, 0, R); q.addColorStop(0, "rgba(255,255,255," + f + ")"); q.addColorStop(.35, "rgba(255,232,160," + .8 * f + ")"); q.addColorStop(1, "rgba(255,180,70,0)"); ctx.fillStyle = q; ctx.beginPath(); ctx.ellipse(0, 0, R, R, 0, Math.PI, 7 * Math.PI / 3.5); ctx.ellipse(0, 0, R, R * .22, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = "rgba(255,248,220," + f + ")"; for (let i = 0; i < 9; i++) { const a = Math.PI + i * Math.PI / 8, len = R * (i % 2 ? 1.7 : 1.15); ctx.beginPath(); ctx.moveTo(Math.cos(a - .07) * R * .3, Math.sin(a - .07) * R * .3); ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len); ctx.lineTo(Math.cos(a + .07) * R * .3, Math.sin(a + .07) * R * .3); ctx.fill(); } ctx.restore(); }
  ctx.scale(1 + L.dip * .07, 1 - L.dip * .15);      // sinks under the force, springs back
  if (L.d2 > 0 && L.d2 < 1) { ctx.strokeStyle = "rgba(255,206,110," + (1 - L.d2) * .9 + ")"; ctx.lineWidth = r * .1 * (1 - L.d2) + .4; ctx.beginPath(); ctx.ellipse(1.5 * r, -.1 * r, r * (.4 + L.d2 * 4.1), r * (.08 + L.d2 * .42), 0, Math.PI, Math.PI * 2); ctx.stroke(); }   // a second, golden ring
  if (L.d < 1) {   // the shock: a ring along the ground, stones thrown up, dust rolling away
    const d = L.d, a = 1 - d;
    ctx.strokeStyle = "rgba(255,246,220," + a * .95 + ")"; ctx.lineWidth = r * .14 * a + .5; ctx.beginPath(); ctx.ellipse(1.5 * r, -.12 * r, r * (.5 + d * 3.1), r * (.1 + d * .3), 0, Math.PI, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 18; i++) { const sd = i % 2 ? 1 : -1, q = (i * .618) % 1, X = 1.6 + sd * (.3 + d * (.8 + q * 2.5)), Y = -(Math.sin(Math.min(1, d * 1.02) * Math.PI) * (.9 + ((i * .37) % 1) * 3.0)) - .08, z = .07 + ((i * .53) % 1) * .15;
      ctx.save(); ctx.translate(X * r, Y * r); ctx.rotate(d * (4 + i) * sd); ctx.fillStyle = "rgba(" + (i % 3 ? "118,94,66" : "88,66,46") + "," + Math.min(1, a * 2.2) + ")"; ctx.beginPath(); ctx.moveTo(-z * r, -z * .6 * r); ctx.lineTo(z * .5 * r, -z * r); ctx.lineTo(z * r, z * .4 * r); ctx.lineTo(-z * .4 * r, z * r); ctx.closePath(); ctx.fill(); ctx.restore(); }
    for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) { const q = i / 5, X = 1.1 + sd * (.7 + d * (1.1 + q * 1.7)), Y = -(.12 + d * .55 * Math.sin(q * 2.8 + .3)), R = (.2 + .36 * d) * (1.15 - q * .55); ctx.fillStyle = "rgba(226,212,186," + (.8 * a).toFixed(2) + ")"; ctx.beginPath(); ctx.ellipse(X * r, Y * r, R * 1.3 * r, R * .85 * r, 0, 0, 7); ctx.fill(); }
  }
  // cape: thrown up on impact, then falling over his back to the ground behind him
  const c = L.cape, cg = ctx.createLinearGradient(r, -2.6 * r, -2.5 * r, 0); cg.addColorStop(0, SHAWL_D); cg.addColorStop(1, SHAWL); ctx.fillStyle = cg;
  const wv = (k, h) => Math.sin(L.t * 5.2 + k) * h * (.35 + .65 * Math.min(1, L.t)), T = go([[mix(-.9, -2.95, c) + wv(0, .16), mix(-5.3, -.42, c) + wv(.6, .13)], [mix(-1.9, -2.3, c) + wv(1, .13), mix(-4.7, -.16, c) + wv(1.7, .1)], [mix(-2.6, -1.35, c) + wv(2, .1), mix(-3.7, -.06, c)]], [[-1.75, -.5], [-1.05, -.4], [-.3, -.45]]);
  const capeAt = q => { const n = q.length, to = { 0: [.55, -3.4], 1: [-1.2, -2.6], [n - 3]: [.2, -1.2], [n - 2]: [-.1, -2.8], [n - 1]: [.55, -3.4] }; return q.map((a, i) => to[i] ? [mix(a[0], to[i][0], u), mix(a[1], to[i][1], u)] : a); };
  blob(capeAt([[1.25, -2.75], [mix(.7, -.95, c), mix(-4.6, -3.05, c) + wv(3, .16)], T[0], [mix(-1.2, -2.4, c), mix(-4.7, -.32, c)], T[1], [mix(-2.0, -1.6, c), mix(-3.9, -.25, c)], T[2], [mix(-1.2, -.7, c), mix(-2.6, -1.1, c)], [.35, -1.75], [.8, -2.2], [1.25, -2.75]]));
  ctx.strokeStyle = "rgba(90,50,15,.4)"; ctx.lineWidth = 1; for (const k of [.3, .65]) { ctx.beginPath(); ctx.moveTo(...P(.9 - k * .5, -2.6 + k * .4)); ctx.quadraticCurveTo(...P(mix(0, -.8, c) - k * .4, mix(-3.9, -2.2, c) + k * .5), ...P(mix(T[0][0], T[2][0], k), mix(T[0][1], T[2][1], k))); ctx.stroke(); }
  // arm flung up and back
  line(go([[.55, -2.72], [-.2, -3.05]], [[-.5, -3.0], [-.95, -2.6]]), .66, KURTA_D, "#C9C1AE"); line(go([[.2, -2.87], [-.55, -3.2], [-1.0, -3.43]], [[-.6, -2.9], [-1.15, -2.45], [-1.05, -2.05]]), .5, KURTA_D, "#C9C1AE"); line(go([[-1.0, -3.43], [-1.62, -3.76]], [[-1.05, -2.05], [-.9, -1.72]]), .36, GOLD, GOLD_D); fist(mix(-1.88, -.8, u), mix(-3.9, -1.55, u), .23);
  // back leg: knee on the ground, shin stretched out behind
  line(go([[-.75, -1.15], [-1.0, -.27], [-2.3, -.2]], [[-.35, -1.2], [-.42, -.75], [-.5, -.28]]), .5, PAJAMA, "#C4BBA5"); line(go([[-1.75, -.24], [-2.4, -.2]], [[-.46, -.58], [-.5, -.24]]), .44, BOOT_D, "#4A2510"); band(...go([[-1.58, -.245], [-1.74, -.24]], [[-.44, -.7], [-.455, -.58]])); ctx.fillStyle = BOOT_D; ctx.beginPath(); ctx.ellipse(mix(-2.62, -.42, u) * r, mix(-.2, -.13, u) * r, r * .25, r * .13, -.15, 0, 7); ctx.fill(); ctx.fillStyle = "#6B4A30"; ctx.fillRect(mix(-2.78, -.64, u) * r, -.1 * r, r * .36, r * .07);
  // body pitched forward over the fist
  ctx.save(); ctx.translate(mix(-.72, -.05, u) * r, mix(-1.2, -1.12, u) * r); ctx.rotate(mix(.98, .12, u));
  const kg = ctx.createLinearGradient(-r, 0, r, 0); kg.addColorStop(0, KURTA_D); kg.addColorStop(.45, KURTA); kg.addColorStop(1, "#D3CBB9"); ctx.fillStyle = kg;
  ctx.beginPath(); ctx.moveTo(-.6 * r, .4 * r); ctx.bezierCurveTo(-.62 * r, -.5 * r, -.95 * r, -1.2 * r, -1.0 * r, -2.0 * r); ctx.quadraticCurveTo(-.4 * r, -2.42 * r, .2 * r, -2.4 * r); ctx.quadraticCurveTo(.75 * r, -2.3 * r, .92 * r, -1.9 * r); ctx.quadraticCurveTo(.72 * r, -.8 * r, .6 * r, -.2 * r); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,.08)"; ctx.lineWidth = 1.2; for (const q of [-.35, .1, .5]) { ctx.beginPath(); ctx.moveTo(q * r, -.15 * r); ctx.quadraticCurveTo((q + .12) * r, -.7 * r, q * r, -1.15 * r); ctx.stroke(); }
  ctx.fillStyle = SHAWL; ctx.beginPath(); ctx.moveTo(-.92 * r, -1.95 * r); ctx.quadraticCurveTo(-.4 * r, -2.52 * r, .2 * r, -2.48 * r); ctx.quadraticCurveTo(.8 * r, -2.38 * r, .96 * r, -1.85 * r); ctx.quadraticCurveTo(.4 * r, -1.62 * r, 0, -1.6 * r); ctx.quadraticCurveTo(-.5 * r, -1.65 * r, -.92 * r, -1.95 * r); ctx.fill();
  ctx.strokeStyle = "rgba(255,230,180,.55)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-.82 * r, -1.88 * r); ctx.quadraticCurveTo(0, -1.52 * r, .88 * r, -1.78 * r); ctx.stroke();
  ctx.fillStyle = GOLD_D; ctx.fillRect(-.68 * r, -.62 * r, 1.36 * r, r * .3); ctx.fillStyle = GOLD; ctx.fillRect(-.67 * r, -.58 * r, 1.34 * r, r * .22);
  ctx.fillStyle = "#E9A62C"; ctx.beginPath(); ctx.ellipse(.22 * r, -1.35 * r, r * .33, r * .37, 0, 0, 7); ctx.fill(); ctx.strokeStyle = SHAWL_D; ctx.lineWidth = 1.1; ctx.stroke();
  ctx.fillStyle = "#8E3B2E"; ctx.beginPath(); ctx.ellipse(.22 * r, -1.27 * r, r * .17, r * .09, 0, 0, Math.PI); ctx.fill(); ctx.fillStyle = "#FFF6D8"; ctx.beginPath(); ctx.moveTo(.16 * r, -1.29 * r); ctx.quadraticCurveTo(.12 * r, -1.47 * r, .22 * r, -1.63 * r); ctx.quadraticCurveTo(.32 * r, -1.47 * r, .28 * r, -1.29 * r); ctx.fill();
  ctx.restore();
  // front leg: foot planted, knee up; the kurta falls over the thigh
  line(go([[-.45, -1.1], [.52, -1.42], [.42, -.3]], [[.1, -1.2], [.42, -.8], [.42, -.3]]), .54, PAJAMA, "#C4BBA5"); line([[.45, -.6], [.42, -.26]], .46, BOOT, BOOT_D); band([.465, -.78], [.45, -.64]);
  ctx.fillStyle = BOOT; ctx.beginPath(); ctx.roundRect(.18 * r, -.26 * r, r * .76, r * .2, r * .08); ctx.fill(); ctx.fillStyle = "#6B4A30"; ctx.fillRect(.14 * r, -.08 * r, r * .8, r * .08);
  { const K = go([[-1.15, -1.5], [-.5, -1.95], [.35, -1.72], [.72, -1.5], [.5, -1.18], [.1, -.98], [-.35, -.72], [-.95, -.62], [-1.25, -.75], [-1.35, -1.2], [-1.15, -1.5]], [[-.66, -1.42], [-.2, -1.62], [.3, -1.62], [.66, -1.46], [.74, -1.2], [.76, -.98], [.3, -.84], [-.2, -.84], [-.72, -.9], [-.7, -1.15], [-.66, -1.42]]); ctx.fillStyle = KURTA; blob(K);
    ctx.strokeStyle = "rgba(120,92,52,.2)"; ctx.lineWidth = 1.1; for (const q of [.25, .5, .75]) { ctx.beginPath(); ctx.moveTo(...P(mix(K[0][0], K[3][0], q), mix(K[0][1], K[3][1], q) - .02)); ctx.lineTo(...P(mix(K[8][0], K[5][0], q), mix(K[8][1], K[5][1], q) - .02)); ctx.stroke(); }
    ctx.strokeStyle = GOLD; ctx.lineWidth = r * .06; ctx.beginPath(); ctx.moveTo(...P(...K[5])); ctx.quadraticCurveTo(...P(...K[6]), ...P(...mixP(K[6], K[7], .5))); ctx.quadraticCurveTo(...P(...K[7]), ...P(...K[8])); ctx.stroke(); }
  // head: bowed over the fist, then up. The mala swings free.
  const hx = mix(mix(1.68, 1.5, L.up), .45, u), hy = mix(mix(-2.5, -3.12, L.up), -4.35, u), nx = mix(1.18, .4, u), ny = mix(-2.5, -3.5, u), mx = mix(1.02, .36, u), my = mix(-2.1, -3.15, u);
  ctx.fillStyle = SKIN_D; ctx.beginPath(); ctx.ellipse(nx * r, ny * r, r * .32, r * .36, .8, 0, 7); ctx.fill();
  ctx.fillStyle = "#5A3420"; for (let i = 0; i <= 10; i++) { const a = Math.PI * i / 10; ctx.beginPath(); ctx.arc((mx + Math.cos(a) * .3) * r, (my + Math.sin(a) * .36) * r, r * .058, 0, 7); ctx.fill(); }
  ctx.strokeStyle = "#B23A2A"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(...P(mx, my + .38)); ctx.lineTo(...P(mx, my + .5)); ctx.stroke();
  // the arm that hits the ground
  line(go([[1.35, -2.12], [2.12, -1.35], [1.82, -.55]], [[1.1, -3.05], [1.6, -2.4], [1.2, -1.85]]), .5, KURTA, KURTA_D); line(go([[1.35, -2.12], [1.72, -1.75]], [[1.1, -3.05], [1.35, -2.72]]), .66, KURTA, KURTA_D); line(go([[1.98, -.95], [1.8, -.45]], [[1.4, -2.1], [1.1, -1.75]]), .38, GOLD, GOLD_D); fist(mix(1.74, .92, u), mix(-.2, -1.6, u), .27);
  ctx.save(); ctx.translate(hx * r, hy * r); ctx.rotate(mix(.66, .1, L.up) * (1 - u)); ctx.scale(HEAD_S, HEAD_S * mix(.84, 1, L.up)); pet.yaw = mix(.62, 0, L.up) * (1 - u); drawHead(r, "okay", t, false);
  if (L.eyes > 0) for (const sd of [-1, 1]) { const x = turnedX(r, sd * r * .8 * .41, -r * .2), y = -r * .2; for (const [R, a] of [[.42, .55], [.17, .95]]) { const q = ctx.createRadialGradient(x, y, 0, x, y, R * r); q.addColorStop(0, "rgba(255,250,220," + a * L.eyes + ")"); q.addColorStop(.45, "rgba(255,204,92," + .7 * a * L.eyes + ")"); q.addColorStop(1, "rgba(255,180,60,0)"); ctx.fillStyle = q; ctx.beginPath(); ctx.ellipse(x, y, R * r * 1.25, R * r * .8, 0, 0, 7); ctx.fill(); } }
  ctx.restore();
  if (L.glow > 0) { ctx.save(); ctx.globalCompositeOperation = "source-atop"; const q = ctx.createRadialGradient(1.74 * r, 0, 0, 1.74 * r, 0, 4.2 * r); q.addColorStop(0, "rgba(255,190,80," + .55 * L.glow + ")"); q.addColorStop(.5, "rgba(255,170,60," + .22 * L.glow + ")"); q.addColorStop(1, "rgba(255,160,50,0)"); ctx.fillStyle = q; ctx.fillRect(-4 * r, -6 * r, 10 * r, 7 * r); ctx.restore(); }   // lit from below
  slabs(true);
  ctx.restore();
}
function drawMe(t) { if (window.__p.land) return drawLanding(window.__p, t); if (window.__p.whirl) return drawWhirl(window.__p, t);`);
  swap(/const FRONT = \{ think: true, sip: true \};/, 'const FRONT = { think: true, sip: true, power: true, diya: true };');
  swap(/function drawFront\(r, t, g\) \{/, `function drawFront(r, t, g) {
  if (g === "diya") { const D = window.__p.diya, k = BODY_SX / BODY_SY, pts = window.__diya; ctx.save(); ctx.scale(1, k); ctx.translate(0, -D.rise * r * 1.5); ctx.globalAlpha = D.a; ctx.lineCap = ctx.lineJoin = "round";
    const X = q => q[0] * r, Y = q => q[1] * r / k, n = Math.max(1, Math.round(D.k * (pts.length - 1)));
    if (D.glow > 0) { const c = [2.5 * r, -3.7 * r / k], q = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], r * 2); q.addColorStop(0, "rgba(255,214,120," + .75 * D.glow + ")"); q.addColorStop(1, "rgba(255,170,60,0)"); ctx.fillStyle = q; ctx.beginPath(); ctx.arc(c[0], c[1], r * 2, 0, 7); ctx.fill(); ctx.fillStyle = "rgba(255,176,60," + .8 * D.glow + ")"; ctx.beginPath(); pts.slice(0, window.__flame).forEach((q, i) => ctx[i ? "lineTo" : "moveTo"](X(q), Y(q))); ctx.fill(); ctx.fillStyle = "rgba(176,92,40," + .75 * D.glow + ")"; ctx.beginPath(); pts.slice(window.__flame).forEach((q, i) => ctx[i ? "lineTo" : "moveTo"](X(q), Y(q))); ctx.fill(); }
    for (const [w, c] of [[.34, "rgba(255,170,60,.35)"], [.17, "rgba(255,205,100,.9)"], [.07, "#FFFDF0"]]) { ctx.strokeStyle = c; ctx.lineWidth = r * w; ctx.beginPath(); for (let i = 0; i <= n; i++) ctx[i && i !== window.__flame ? "lineTo" : "moveTo"](X(pts[i]), Y(pts[i])); ctx.stroke(); }
    if (D.k < 1) { const q = pts[n], z = ctx.createRadialGradient(X(q), Y(q), 0, X(q), Y(q), r * .55); z.addColorStop(0, "#FFFFFF"); z.addColorStop(.4, "rgba(255,225,140,.9)"); z.addColorStop(1, "rgba(255,190,80,0)"); ctx.fillStyle = z; ctx.beginPath(); ctx.arc(X(q), Y(q), r * .55, 0, 7); ctx.fill(); }
    ctx.restore(); return; }
  if (g === "power") { const o = window.__p.orb, R = r * (.35 + .5 * o), y = -r * 2.02; ctx.save(); ctx.scale(1, BODY_SX / BODY_SY); const Y = y * BODY_SY / BODY_SX;
    const q = ctx.createRadialGradient(0, Y, 0, 0, Y, R * 1.5); q.addColorStop(0, "#FFFFFF"); q.addColorStop(.35, "#FFF0B8"); q.addColorStop(.6, "rgba(255,196,80,.85)"); q.addColorStop(1, "rgba(255,170,60,0)"); ctx.fillStyle = q; ctx.beginPath(); ctx.arc(0, Y, R * 1.5, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(255,244,205,.95)"; ctx.lineWidth = 1.3; for (let i = 0; i < 6; i++) { const a = i * 1.047 + o * 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * R * .9, Y + Math.sin(a) * R * .9); ctx.lineTo(Math.cos(a) * R * 1.35, Y + Math.sin(a) * R * 1.35); ctx.stroke(); } ctx.restore(); return; }`);
}
const TAU = Math.PI * 2, A = {};
// in-betweens: from standing into a pose (played backwards on the way out)
const into = (n, pose, more = () => ({})) => Array.from({ length: n }, (_, i) => { const k = (i + 1) / (n + 1); return Object.assign({}, pose, { from: { cape: pose.cape }, into: k }, more(k)); });
const FLAME = Array.from({ length: 21 }, (_, i) => { const a = -Math.PI / 2 + i / 20 * TAU, w = Math.sin(a) < 0 ? .3 * (1 - Math.pow(-Math.sin(a), 1.6) * .75) : .3; return [2.5 + Math.cos(a) * w, -3.95 + Math.sin(a) * (Math.sin(a) < 0 ? .42 : .2)]; });
const BOWL = Array.from({ length: 21 }, (_, i) => { const k = i / 20; return k < .6 ? [2.5 - .72 * Math.cos(k / .6 * Math.PI), -3.65 + .36 * Math.sin(k / .6 * Math.PI)] : [3.22 - 1.44 * (k - .6) / .4, -3.65 + .05 * Math.sin((k - .6) / .4 * Math.PI)]; });
const DIYA = [...FLAME, ...BOWL];
A.idle = [{}, { blink: 1 }, { lx: -.9 }, { lx: .9 }, { expr: 'smile' }, { lx: -.45 }, { lx: .45 }, { lid: .26 }];
A.walkl = Array.from({ length: 16 }, (_, i) => ({ walk: -1, lx: -.9, phase: i / 16 * TAU }));
A.walkr = Array.from({ length: 16 }, (_, i) => ({ walk: 1, lx: .9, phase: i / 16 * TAU }));
A.wave = Array.from({ length: 6 }, (_, i) => ({ wave: 1, expr: 'smile', t: i / 6 * TAU / 12.5 }));
A.namaste = [{ g: 'namaste', expr: 'calm' }];
A.laugh = Array.from({ length: 4 }, (_, i) => ({ g: 'laugh', expr: 'laugh', t: i / 4 * Math.PI / 15 }));
A.stretch = [{ g: 'stretch', expr: 'yawn' }];
A.think = [{ g: 'think', expr: 'thoughtful' }];
A.sip = Array.from({ length: 8 }, (_, i) => ({ g: 'sip', expr: 'calm', t: i / 8 / .45 }));
A.dangle = Array.from({ length: 6 }, (_, i) => { const q = Math.sin(i / 6 * TAU); return { g: 'stretch', expr: 'surprised', legs: [[.12 + .22 * q, .3 - .25 * q], [-.12 + .22 * q, -.3 - .25 * q]], point: .9 }; });
A.chant = [{ mode: 'chant' }];
A.sit = [{ mode: 'sit', expr: 'soft' }, { mode: 'sit', expr: 'soft', blink: 1 }, { mode: 'sit', expr: 'soft', lid: .24 }];
A.write = Array.from({ length: 4 }, (_, i) => ({ mode: 'write', ly: 1, ink: .3 + i * .15, t: i / 4 * TAU / 7 }));
A.study = Array.from({ length: 4 }, (_, i) => ({ mode: 'study', ly: 1, t: i / 4 * TAU / 7 }));
for (const g of ['stretch', 'think', 'sip', 'namaste']) A['to' + g] = into(5, A[g][0]);
{ const said = 'asemosasmeusam', up = q => into(5, { g: 'say0', talk: q }).map((f, i) => Object.assign(f, q ? { talk: 'mase'[i % 4] } : {}));   // his hand comes up (0-4), he talks (5-18, loops), it goes down again (19-23)
  A.talk = [...up('a'), ...Array.from(said, (q, i) => ({ g: 'say0', talk: q, t: .35 + i / said.length * TAU / 3.1 })), ...up('').reverse()]; }
A.tosit = into(7, { mode: 'sit', expr: 'soft' }, k => ({ low: k * k * (3 - 2 * k) }));
if (SUPER) {
  A.tohero = into(5, { g: 'hero', expr: 'serious', cape: { len: .42, w: 1.75, f: 0, side: .35 } }, k => ({ cape: { len: .55 - .13 * k, w: 1.45 + .3 * k, side: .35 * k } }));
  const cyc = (n, fn) => Array.from({ length: n }, (_, i) => fn(i / n * TAU, i));
  const S1 = Math.sin;
  A.fly = cyc(12, f => ({ g: 'fly', expr: 'serious', ly: -1, legs: [[-.02 + .02 * S1(f), .04], [-.2 - .03 * S1(f), .42 + .04 * S1(f)]], point: .9, cape: { len: -1.7 + .12 * S1(f), w: .95 + .06 * S1(f + 1), f, side: .1 * S1(f) } }));
  A.hover = cyc(16, f => ({ g: 'hero', expr: 'smile', legs: [[.08 + .03 * S1(f), -.06], [-.24 + .04 * S1(f + 1.2), .5]], point: .6, cape: { len: .05 + .12 * S1(f), w: 1.6 + .1 * S1(f + 2), f, side: .3 * S1(f) } }));
  A.hero = cyc(16, f => ({ g: 'hero', expr: 'serious', cape: { len: .42 + .1 * S1(f), w: 1.75, f, side: .35 + .15 * S1(f) } }));
  A.drop = cyc(10, f => ({ g: 'drop', expr: 'serious', ly: 1, legs: [[.12 + .03 * S1(f * 2), -.12], [-.62, 1.0 + .04 * S1(f)]], point: .55, fx: { meteor: f }, cape: { len: 5.5 + .15 * S1(f), w: 1.25 + .08 * S1(f + 1), f, side: .12 * S1(f) } }));
  A.rise = Array.from({ length: 8 }, (_, i) => { const k = (i + 1) / 8, u = k * k * (3 - 2 * k); return { land: { t: 2 + i / 20, d: 1, cape: 1, up: 1, dip: 0, glow: 0, crack: 0, flash: 0, u }, expr: 'serious' }; });
  for (const [k, q] of [['clingl', -1], ['clingr', 1]]) A[k] = cyc(8, f => { const hold = [[q * 1.1, -2.85], [q * 1.2, -2.2], [q * 1.72, -3.5]], free = [[-q * 1.1, -2.85], [-q * 2.4, -2.25], [-q * 1.06, -1.72]], w = .03 * S1(f), near = [-q * (.95 + w), q * 1.0], far = [-q * (.5 - w), q * .1];   // one hand on the edge, one on the hip, a foot braced
    return { g: 'cling', arms: q < 0 ? [hold, free] : [free, hold], legs: q < 0 ? [near, far] : [far, near], toes: q, point: .1, lx: -q * .9, expr: 'smile', cape: { len: .25 + .1 * S1(f), w: 1.35, f, side: -q * (.55 + .12 * S1(f)) } }; });
  A.diya = Array.from({ length: 28 }, (_, i) => { const k = Math.min(1, i / 17), g = Math.max(0, Math.min(1, (i - 16) / 4)), rise = Math.max(0, (i - 21) / 6) ** 1.6, q = DIYA[Math.round(k * (DIYA.length - 1))], d = Math.max(0, Math.min(1, (i - 17) / 4)), hand = [q[0] - .3 + (1.45 - q[0] + .3) * d, q[1] + .12 + (-2.0 - q[1] - .12) * d];
    return { g: 'diya', arms: [[[-1.1, -2.85], [-2.4, -2.25], [-1.06, -1.72]], [[1.1, -2.85], [1.5, -1.6], hand]], lx: i > 24 ? 0 : .9, ly: i > 21 ? -.8 : -.3, expr: i > 17 ? 'smile' : 'calm', diya: { k, glow: g, rise, a: 1 - Math.max(0, (i - 23) / 4.5) }, cape: { len: .45, f: i / 14 * TAU, side: -.2 } }; });
  const out = k => 1 - (1 - Math.min(1, Math.max(0, k))) ** 2.2, soft = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
  A.land = Array.from({ length: 36 }, (_, i) => { const t = i / 18, up = soft((t - .85) / .55);
    return { land: { t, d: out(t / .62), d2: out((t - .06) / .7), cape: t < .07 ? -.1 : soft((t - .05) / .62) * 1.0, up, dip: Math.exp(-t * 6) * Math.cos(t * 14), glow: t < .1 ? 1 : Math.max(0, 1 - (t - .1) / 1.45) ** 1.2, crack: 1 - soft((t - 1.15) / .6), flash: Math.max(0, 1 - t / .17), beams: Math.min(1, t / .05) * (1 - soft((t - .22) / .6)), slab: t < .03 ? .35 : (1 + .22 * Math.exp(-t * 9) * Math.cos(t * 20)) * (1 - soft((t - 1.2) / .55)), eyes: soft((t - .62) / .2) * (1 - soft((t - 1.45) / .4)) }, expr: 'serious', ly: up < .5 ? 1 : 0 }; });
  A.power = cyc(16, (f, i) => ({ g: 'power', expr: 'serious', orb: i < 11 ? i / 10 : 1 - (i - 10) * .07, cape: { len: .4, w: 1.7, f } }));
  A.dashl = cyc(12, f => ({ walk: -1, lx: -.9, expr: 'smile', phase: f, cape: { len: 1.2, w: 1.1, f, side: 1.5 } }));
  A.dashr = cyc(12, f => ({ walk: 1, lx: .9, expr: 'smile', phase: f, cape: { len: 1.2, w: 1.1, f, side: -1.5 } }));
  powers.frames(A);
  A.idle.forEach(q => q.cape = { len: .5 }); for (const g of ['stretch', 'think', 'sip', 'namaste']) A['to' + g].forEach(q => { delete q.from.cape; }); A.talk.forEach(q => { q.cape = { len: .5 }; if (q.from) q.from.cape = { len: .5 }; }); for (const k of ['walkl', 'walkr']) A[k].forEach((q, i) => q.cape = { len: .6, f: i / 16 * TAU, side: k === 'walkl' ? .3 : -.3 });
}
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => { console.error(e.message); process.exitCode = 1; });
  await p.addInitScript(q => { window.__diya = q; window.__flame = 21; window.__p = {}; window.requestAnimationFrame = () => 0; }, DIYA);
  await p.route('http://local/', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><meta charset=utf8><body>' + html }));
  await p.route(/fonts\./, r => r.abort()); await p.goto('http://local/');
  let n = 0; for (const [k, fr] of Object.entries(A)) for (let i = 0; i < fr.length; i++) {
    const d = await p.evaluate(q => window.__shot(q), fr[i]); fs.writeFileSync(`${out}/${k}_${i}.png`, Buffer.from(d.split(',')[1], 'base64')); n++; }
  console.log(n + ' frames'); await b.close();
})();
