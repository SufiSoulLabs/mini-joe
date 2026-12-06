const { chromium, devices } = require('playwright');
const fs = require('fs');
fs.mkdirSync(__dirname + '/out', { recursive: true });
const st = JSON.parse(fs.readFileSync(__dirname + '/fixture.json', 'utf8')); const state = st.data || st;
let html = fs.readFileSync(__dirname + '/../index.html', 'utf8').replace('function updateBall(dt, now) {', 'window.__dbg = () => ({ ball: ball && { x: Math.round(ball.x), y: Math.round(ball.y), st: ball.state, dropped: !!ball.dropped, vx: Math.round(ball.vx) }, game: fetchGame && fetchGame.rounds, pup: { x: Math.round(pup.x), goal: Math.round(pup.goal), st: pup.state, mood: pup.mood, hold: Math.round(pup.hold - performance.now()), y: Math.round(pup.y) }, act: act && act.kind, joe: Math.round(pet.x), W: Math.round(W), asleep: S.asleep, mode: mode && mode.kind });\nfunction updateBall(dt, now) {');
(async () => {
  const b = await chromium.launch();
  for (let run = 0; run < 5; run++) {
    const p = await b.newPage({ ...devices['iPhone 13'] }); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.clock.install({ time: new Date(`2026-12-05T${String(8 + run).padStart(2, '0')}:05:00`) });
    await p.addInitScript(({ state }) => { state.last = Date.now() - 40 * 60e3; state.lastDay = new Date().toDateString(); state.lightsSaid = 2026; state.pup = { name: 'Hope', since: Date.now() - 6 * 864e5 }; localStorage.setItem('mini-me-v1', JSON.stringify(state)); }, { state });
    await p.route('http://local/', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}</style></head><body>' + html + '</body></html>' }));
    await p.goto('http://local/'); await p.clock.runFor(6000 + run * 3000);
    const before = await p.evaluate(() => window.__dbg());
    await p.click('#chips button.play');
    const b0 = await p.evaluate(() => JSON.parse(localStorage.getItem('mini-me-v1')).bond); let done = -1, last;
    for (let i = 0; i < 100; i++) { await p.clock.runFor(250); last = await p.evaluate(() => window.__dbg()); if (last.game === null && i > 4) { done = (i + 1) / 4; break; } }
    await p.clock.runFor(2500); const b1 = await p.evaluate(() => JSON.parse(localStorage.getItem('mini-me-v1')).bond);
    console.log('full game:', b1 - b0 > 2.5, 'run', run, 'before', JSON.stringify(before.pup), before.mode, '| done', done, done < 0 ? JSON.stringify(last) : '', errs);
    await p.close();
  }
  await b.close();
})();
