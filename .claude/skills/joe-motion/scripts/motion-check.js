// Plays every move and measures what the eye reads as wrong. node motion-check.js [page.html] [move ...]   exits 1 when something fails
const { open } = require('./stage');
const LIMIT = { bone: .06, jump: .5, slide: .06, face: 0 };   // in units of r (his head is about 1.6 r wide)
const MOVES = { walk: 260, walkl: 260, turn: 260, wave: 110, sit: 60, up: 60, stretch: 80, throw: 55, think: 80, namaste: 80, laugh: 80, sip: 80, yawn: 80, talk: 580 };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
(async () => {
  const args = process.argv.slice(2), file = args[0] && args[0].endsWith('.html') ? args.shift() : undefined, stage = await open(file); let bad = 0;
  console.log('move      bone change  biggest jump  foot slide  hand on face   (limits ' + LIMIT.bone + ', ' + LIMIT.jump + ', ' + LIMIT.slide + ', none)');
  for (const move of args.length ? args : Object.keys(MOVES)) {
    const F = await stage.play(move, MOVES[move] || 80); let bone = 0, jump = 0, slide = 0, face = 0;
    for (const s of ['L', 'R']) { const len = F.filter(f => f[s]).map(f => dist(f[s].h, f[s].j)); if (len.length) bone = Math.max(bone, Math.max(...len) - Math.min(...len));
      F.forEach((f, i) => { const p = F[i - 1]; if (!p || !f[s] || !p[s]) return; jump = Math.max(jump, dist(f[s].h, p[s].h));
        const hy = -4.95 + .94 * f.low; if (!/think|sip/.test(f.act) && Math.hypot(f[s].h[0] / .95, (f[s].h[1] - hy) / 1.2) < 1) face++; }); }
    // a planted foot is the lower one (both, for a moment, in every step). It must not move over the floor, except while he comes to rest and one foot steps in
    if (/walk|turn/.test(move)) for (const sd of [-1, 1]) { let from = null;
      F.forEach(f => { const a = f.ankles[sd]; if (!a) return; const X = f.x / f.r + a[0], down = a[1] > Math.max(f.ankles[-1][1], f.ankles[1][1]) - .006; if (!down || Math.abs(f.vx) < 5) { from = null; return; } if (from == null) from = X; slide = Math.max(slide, Math.abs(X - from)); }); }
    const hop = /walk|turn|stretch|wave/.test(move) ? F.filter(f => f.ankles[1] && f.ankles[-1] && Math.max(f.ankles[1][1], f.ankles[-1][1]) - f.bob < -.24).length : 0;   // both feet off the floor
    const fail = [bone > LIMIT.bone, jump > LIMIT.jump, slide > LIMIT.slide, face > LIMIT.face]; if (fail.some(Boolean) || hop > 2) bad++;
    const cell = (v, i, w) => ((typeof v === 'number' && i < 3 ? v.toFixed(3) : v ? v + ' frames' : 'no') + (fail[i] ? ' FAIL' : '')).padEnd(w);
    console.log(move.padEnd(10) + cell(bone, 0, 13) + cell(jump, 1, 14) + cell(slide, 2, 12) + cell(face, 3, 12) + (hop > 2 ? 'FAIL: both feet off the floor for ' + hop + ' frames' : ''));
    if (move === 'talk' && F[0].tune) { const T = F.find(f => f.tune).tune; const hit = T.beats.filter(b => F.some(f => f.from >= b && f.from < b + 360 && f.hand > .5)).length; console.log('          his hand lands on ' + hit + ' of ' + T.beats.length + ' stressed words; ' + T.turns.length + ' gestures; breath before speaking: ' + (F.some(f => f.from < 0 && f.breath > .3) ? 'yes' : 'NO')); if (hit < T.beats.length) bad++; }
  }
  if (stage.errors.length) { bad++; console.log('page errors:', stage.errors); }
  console.log(bad ? 'FAIL: ' + bad : 'PASS'); await stage.close(); process.exit(bad ? 1 : 0);
})();
