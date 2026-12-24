// What happened while you were away: new events, keepsakes in the room, poems, Hope and thunder, the walk.
const { chromium, devices } = require('playwright');
const fs = require('fs');
fs.mkdirSync(__dirname + '/out', { recursive: true });
const base = JSON.parse(fs.readFileSync(__dirname + '/fixture.json', 'utf8'));
let html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
const end = html.lastIndexOf('})();'); html = html.slice(0, end) + 'window.__run = c => eval(c);\n' + html.slice(end);   // lets the test reach inside
async function open(b, time, mut, ai) {
  const NOW = new Date(time).getTime();
  const p = await b.newPage({ ...devices['iPhone 13'] }); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  await p.clock.install({ time: new Date(time) });
  const state = mut(Object.assign(JSON.parse(JSON.stringify(base)), { pup: { name: 'Hope', since: NOW - 20 * 864e5 }, lightsSaid: 2026 }), NOW);
  await p.addInitScript(({ state, ai }) => { localStorage.setItem('mini-me-v1', JSON.stringify(state)); window.__briefs = [];
    if (ai) window.claude = { use: async n => n === 'sample' ? async (input) => { const brief = typeof input === 'string' ? input : input[0].content; window.__briefs.push(brief);
        if (/STORY:/.test(brief)) return { text: 'STORY: Arre big me, aa gaye. Ek chhoti si baat hui, baad mein dikhata hoon.\nPOEM:\nKhidki khuli thi,\nkoi aaya, koi gaya.' }; if (typeof input === 'string') return { text: 'Aaj bas ek line.' };
        return { text: /ichinen/i.test(brief) && /ICHINEN:/.test(brief) ? 'Aaj ka ichinen? Ek kaam, poori lagan se.\nICHINEN: Ek kaam, poori lagan se\nFACE: smile' : 'Haan. *smiles*\nFACE: smile' }; }
      : n === 'permissions' ? { state: async () => 'granted' } : null };
  }, { state, ai });
  await p.route('http://local/', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}</style></head><body>' + html + '</body></html>' }));
  await p.goto('http://local/'); return p;
}
const ls = p => p.evaluate(() => JSON.parse(localStorage.getItem('mini-me-v1')));
const chips = p => p.$$eval('#chips button', bs => bs.map(b => b.textContent).join(' | '));
const scene = p => p.$eval('#scene', c => { const r = c.getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; });
const lastPet = async p => (await ls(p)).chat.filter(c => c.who === 'pet').slice(-1)[0]?.text;
const up = (days, extra = {}) => (s, NOW) => Object.assign(s, { last: NOW - days * 864e5, asleep: false, poems: [], dailyNote: { day: 'x' } }, extra);
const inside = (p, f, arg) => p.evaluate(([c, a]) => window.__run('(' + c + ')')(a), [f.toString(), arg]);
const check = (n, ok, more = '') => { console.log(ok ? 'PASS' : 'FAIL', n, more); if (!ok) process.exitCode = 1; };
const shot = async (p, n) => p.screenshot({ path: __dirname + '/out/' + n + '.png', clip: await scene(p) });
(async () => {
  const b = await chromium.launch();
  // 1) no Claude: he tells it plainly, and writes no poem he didn't write
  let p = await open(b, '2026-12-20T11:00:00', up(3)); await p.clock.runFor(9000); let s = await ls(p);
  check('three days away: two events', s.life && s.life.length === 2, JSON.stringify((s.life || []).map(e => e.id)));
  check('he says it', /din ho gaye/.test(await lastPet(p) || ''), await lastPet(p)); check('no old line passed off as new', s.poems.length === 0); check('no errors', !p.errs.length, p.errs.join()); await p.close();
  // 2) with Claude: his own words, a new poem
  p = await open(b, '2026-12-20T11:00:00', up(1.2), true); await p.clock.runFor(9000); s = await ls(p);
  check('one day away: one event', s.life.length === 1); check('told in his own words', s.chat.some(c => /Arre big me/.test(c.text))); check('a new poem in the notebook', s.poems.some(q => /Khidki khuli thi/.test(q.text) && q.away)); check('no errors', !p.errs.length, p.errs.join()); await p.close();
  // 3) a short trip says nothing new; no repeats over many absences
  p = await open(b, '2026-12-20T11:00:00', up(.2)); await p.clock.runFor(4000); check('five hours away: no event', !((await ls(p)).life || []).length);
  const rep = await inside(p, () => { const out = []; for (let i = 0; i < 40; i++) { const st = awayStory(3 * 864e5); if (!st) return 'none at ' + i; const last = (S.life || []).slice(-14).map(e => e.id); if (st.events.some(e => last.includes(e.id)) || new Set(st.events.map(e => e.id)).size < st.events.length || /HOPE|undefined/.test(st.text)) out.push(st.text); S.life = (S.life || []).concat(st.events).slice(-24); } return out.join('|'); });
  check('forty absences: never a recent one again', rep === '', rep); await p.close();
  // 4) every keepsake is drawn, and a tap on it gets its story; nothing else in the room stops answering
  p = await open(b, '2026-12-20T11:00:00', up(.02)); await p.clock.runFor(2500);
  for (const set of [['feather', 'book', 'boat'], ['cone', 'marigold', 'sandal']]) { await inside(p, k => { S.life = k.map(prop => ({ id: prop, prop, text: 'kahani ' + prop, t: Date.now() })); }, set); await p.clock.runFor(300); await shot(p, 'keep-' + set[0]);
    for (const k of set) { const hit = await inside(p, k => { const [x, y] = keepsakeAt(k); return (onKeepsake({ x, y: y - 4 }) || {}).prop + (x > 5 && x < W - 5 && y < H ? '' : ' OFF SCREEN'); }, k); check('tap the ' + k, hit === k, hit); } }
  const old = await inside(p, () => { S.life = Object.keys({ feather: 1, cone: 1, marigold: 1 }).map(prop => ({ id: prop, prop, text: '', t: Date.now() - 6 * 864e5 })); return keepsakes().length; }); check('gone after five days', old === 0);
  // 5) walking: feet do not slide, he starts and stops gently
  await inside(p, () => { mode = null; act = null; S.life = []; pet.vx = 0; pet.phase = 0; pet.x = W * .25; pet.goal = W * .75; });
  const slip = await inside(p, () => { let worst = 0, vmax = 0, jump = 0; const r = pet.r; const STEP = (stepAt(0).x - stepAt(Math.PI * .99999).x) * .86;   // how far a planted foot really travels, from the drawing (legs() scales it by .86)
    for (let i = 0; i < 200; i++) { const x0 = pet.x, p0 = pet.phase, v0 = pet.vx, off = pet.setOff, t0 = pet.turn, g0 = pet.gait; update(.016, performance.now() + i * 16); const d = pet.x - x0, dp = pet.phase - p0; vmax = Math.max(vmax, Math.abs(pet.vx)); jump = Math.max(jump, Math.abs(pet.vx - v0)); const picks = off && !pet.setOff && g0 < .15 || t0 * pet.turn <= 0;   // feet together, setting off or facing us in mid-turn: he only chooses which foot leads (tests/motion.js measures the feet themselves)
      if (!picks && dp > 0 && Math.abs(d) > .01) worst = Math.max(worst, Math.abs(dp / (Math.abs(d) * Math.PI / (r * STEP)) - 1)); } return { worst, vmax, jump }; });
  check('steps match the ground, no sudden starts', slip.worst < .01 && slip.jump < 12, JSON.stringify(slip));
  await inside(p, () => { S.life = [];  });
  const strip = []; for (let i = 0; i < 4; i++) { await inside(p, i => { const c = document.querySelector('#scene'), q = document.createElement('canvas'), k = c.width / W; q.width = 170 * k; q.height = 250 * k; ctx.save(); pet.vx = 45; pet.phase = i * Math.PI / 4; pet.x = W * .5; drawRoom(1, sky(), 0); drawMe(1); ctx.restore(); q.getContext('2d').drawImage(c, (W * .5 - 85) * k, (ground() - 190) * k, 170 * k, 250 * k, 0, 0, q.width, q.height); (window.__q = window.__q || []).push(q.toDataURL()); }, i); }
  const qs = await inside(p, () => window.__q); qs.forEach((d, i) => fs.writeFileSync(__dirname + '/out/walk-' + i + '.png', Buffer.from(d.split(',')[1], 'base64')));
  // 6) thunder: Hope runs to Joe
  const fear = await inside(p, () => { pet.vx = 0; pup.scared = 7; pet.x = W * .3; pup.x = W * .85; return Math.abs(pup.x - pet.x) / pet.r; }); await p.clock.runFor(4500);
  const near = await inside(p, () => Math.abs(pup.x - pet.x) / pet.r); check('thunder: Hope comes close', near < Math.min(fear, 2.4), fear.toFixed(1) + ' -> ' + near.toFixed(1)); check('no errors', !p.errs.length, p.errs.join()); await p.close();
  // 7) the room through the day
  for (const [n, t] of [['day', '2026-12-20T11:00:00'], ['evening', '2026-12-20T18:10:00'], ['night', '2026-12-20T21:30:00']]) { p = await open(b, t, up(.02)); await p.clock.runFor(2500); await shot(p, 'room-' + n); check('room ' + n, !p.errs.length, p.errs.join()); await p.close(); }
  await b.close();
})();
