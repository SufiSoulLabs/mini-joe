// Opens the page with the clock in our hands and plays one move at a time, frame by frame at 60 fps.
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const START = 'requestAnimationFrame(frame);\nconnect();';
const ROOT = path.resolve(__dirname, '../../../..');
// walk, turn, wave, sit, up, talk, or any act kind the page knows (stretch, throw, think, namaste, laugh, sip, yawn, nod, water ...)
async function open(file = path.join(ROOT, 'index.html')) {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 900, height: 820 } }), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  let html = fs.readFileSync(file, 'utf8'); const at = html.lastIndexOf(START); if (at < 0) throw new Error('the page no longer starts with: ' + START);
  html = html.slice(0, at) + `window.__play = (move, frames, shots) => {
    const real = performance.now.bind(performance); let T = real() + (window.__later = (window.__later || 0) + 1e6); const out = [];
    let tubes = [], steps = []; const tube0 = tube, step0 = stepAt; tube = function (r, a, j, c, S) { if (S === SLEEVE) tubes.push([a, j]); return tube0.apply(this, arguments); }; stepAt = function () { const v = step0.apply(this, arguments); steps.push(v); return v; };
    const leg0 = leg; let ankles = {}; leg = function (r, hip, an) { ankles[hip[0] < 0 ? -1 : 1] = an.slice(); return leg0.apply(this, arguments); };
    const crop = document.createElement('canvas'); crop.width = 300; crop.height = 380; const cc = crop.getContext('2d');
    S.asleep = false; S.pup = null; mode = null; act = null; bubble = null; fly = null; pointer = null; pet.x = move === 'walkl' ? 700 : 300; pet.vx = pet.vy = pet.y = 0; pet.wave = 0; pet.limbs = null; pet.feet = null; pet.gait = 0; pet.leanTo = 0; pet.stance = 0; pet.face = pet.turn = 1; const home = pet.x;
    if (move === 'up') startMode('sit', true, true);
    for (let i = -90; i < frames; i++) {
      T += 1000 / 60; const now = T; performance.now = () => now; fly = null; lastTouch = now; pet.wanderAt = now + 1e6; pet.shiftAt = now + 1e6; if (i < 0) pet.wanderTo = home;
      if (i === 0) {
        if (move === 'walk') pet.wanderTo = home + 260; else if (move === 'walkl') pet.wanderTo = home - 260; else if (move === 'turn') pet.wanderTo = home + 200;
        else if (move === 'wave') pet.wave = 1.6; else if (move === 'sit') { startMode('sit', true, true); mode.spot = pet.x; } else if (move === 'up') mode = null;
        else if (move === 'talk') say('Dekho, chai banana bhi meditation hai. Paani, patti, thoda intezaar... aur phir ek lambi saans. Simple cheezein yaad rehti hain.', 9000);
        else act = { kind: move, spot: null, dur: 1300, until: now + 1300, started: now };
      }
      if (move === 'turn' && i === 90) pet.wanderTo = home;
      update(1 / 60, now); tubes = []; steps = []; ankles = {}; const pic = i >= 0 && shots && i % shots === 0; if (pic) drawRoom(now / 1000, sky(), 1 / 60); drawMe(now / 1000);
      if (i < 0) continue;
      const L = pet.limbs || {}, arm = q => q && q.h && q.j ? { h: q.h.slice(), j: q.j.slice(), len: q.len, k: q.k } : null, F = pet.feet || {};
      let shot = null; if (pic) { const s = cv.width / W, hh = pet.r * 7.6, w = hh * 300 / 380; cc.drawImage(cv, (pet.x - w / 2) * s, (ground() + 8 - hh) * s, w * s, hh * s, 0, 0, 300, 380); shot = crop.toDataURL('image/jpeg', .9); }
      out.push({ x: pet.x, vx: pet.vx, r: pet.r, low: pet.low || 0, gait: pet.gait || 0, L: arm(L[-1]), R: arm(L[1]), tubes: tubes.map(t => [t[0].slice(), t[1].slice()]), steps: steps.slice(0, 2), ankles: ankles, bob: pet.bob || 0, turn: pet.turn, act: grip, bend: (pet.bend || [0, 0, 0]).slice(), talking: speaking(), from: bubble ? now - bubble.from : null, hand: pet.hand, breath: pet.breath, tune: bubble && bubble.tune, shot });
    }
    performance.now = real; tube = tube0; stepAt = step0; leg = leg0; return out; };\n` + html.slice(at);
  await page.setContent(html); await page.waitForTimeout(1000); await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  return { play: (move, frames, shots = 0) => page.evaluate(([m, f, s]) => __play(m, f, s), [move, frames, shots]), errors, close: () => browser.close() };
}
module.exports = { open, ROOT };
