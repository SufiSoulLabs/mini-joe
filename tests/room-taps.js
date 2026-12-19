const { chromium, devices } = require('playwright');
const fs = require('fs');
fs.mkdirSync(__dirname + '/out', { recursive: true });
const st = JSON.parse(fs.readFileSync(__dirname + '/fixture.json', 'utf8'));
const state = st.data || st;
async function run(b, label, ctxOpts, time, lastIso) {
  const p = await b.newPage(ctxOpts);
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.clock.install({ time: new Date(time) });
  await p.addInitScript(({ state, lastIso }) => { state.last = new Date(lastIso).getTime(); state.bdayNote = { year: 2026, text: 'x' };
    localStorage.setItem('mini-me-v1', JSON.stringify(state)); }, { state, lastIso });
  const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
  await p.route('http://local/', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}</style></head><body>' + html + '</body></html>' }));
  await p.goto('http://local/'); await p.clock.runFor(1000);
  const g = await p.$eval('#scene', c => { const r = c.getBoundingClientRect(); return { x: r.left, y: r.top, W: r.width, H: r.height }; });
  const gy = g.H * .86, ceil = g.H * .1, wy = ceil + 40, ww = Math.min(g.W * .32, 150), wh = Math.min(gy - wy - 50, 150);
  const shx = g.W * .06 + 4, shy = Math.min(wy + wh + 46, gy - 50), shw = Math.min(ww * .7, 100);
  const at = (x, y) => p.mouse.click(g.x + x, g.y + y);
  const ls = () => p.evaluate(() => JSON.parse(localStorage.getItem('mini-me-v1')));
  const s0 = await ls(); console.log(label, 'asleep on return:', s0.asleep, 'energy', Math.round(s0.energy), 'peace', Math.round(s0.peace));
  if (s0.asleep) { await p.click('#aSleep'); await p.clock.runFor(4500); console.log(label, 'after wake story:', ((await ls()).chat.slice(-1)[0]?.text || '(Hope\'s introduction first)').slice(0, 80)); await p.clock.runFor(9000); }
  else await p.clock.runFor(16000);
  await at(Math.max(26, g.W * .07), gy - 30); await p.clock.runFor(6500);
  await p.screenshot({ path: `${__dirname}/out/${label}-tulsi.png` });
  await p.clock.runFor(4000);
  await at(shx + shw * .35, shy - 10); await p.clock.runFor(4200);
  await p.screenshot({ path: `${__dirname}/out/${label}-diya.png` });
  await p.clock.runFor(4000);
  await at(g.W * .06 + ww / 2, wy + wh / 2); await p.clock.runFor(6000);
  await p.screenshot({ path: `${__dirname}/out/${label}-window.png` });
  const s = await ls(); console.log(label, 'tulsiDay', s.tulsiDay, 'last chat:', s.chat.slice(-1)[0].text.slice(0, 60), 'errors', errs);
  await p.close();
}
(async () => {
  const b = await chromium.launch();
  await run(b, 'phone', { ...devices['iPhone 13'] }, '2026-11-29T18:40:00', '2026-11-22T10:41:00');
  await run(b, 'desk', { viewport: { width: 1280, height: 860 } }, '2026-11-29T11:10:00', '2026-11-27T21:00:00');
  await run(b, 'night', { ...devices['iPhone 13'] }, '2026-11-29T23:40:00', '2026-11-26T09:00:00');
  await b.close();
})();
