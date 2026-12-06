const { chromium, devices } = require('playwright');
const fs = require('fs');
fs.mkdirSync(__dirname + '/out', { recursive: true });
const st = JSON.parse(fs.readFileSync(__dirname + '/fixture.json', 'utf8')); const state = st.data || st;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ ...devices['iPhone 13'] });
  await p.clock.install({ time: new Date('2026-11-29T16:40:00') });
  await p.addInitScript(({ state }) => { state.last = Date.now() - 60e3; state.bdayNote = { year: 2026, text: 'x' }; state.tulsiDay = new Date(Date.now() - 4*3600e3).toDateString(); localStorage.setItem('mini-me-v1', JSON.stringify(state)); }, { state });
  const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
  await p.route('http://local/', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}</style></head><body>' + html + '</body></html>' }));
  await p.goto('http://local/'); await p.clock.runFor(7000);
  const g = await p.$eval('#scene', c => { const r = c.getBoundingClientRect(); return { x: r.left, y: r.top, W: r.width, H: r.height }; });
  const gy = g.H * .86, ceil = g.H * .1, wy = ceil + 40, ww = Math.min(g.W * .32, 150), wh = Math.min(gy - wy - 50, 150);
  const shx = g.W * .06 + 4, shy = Math.min(wy + wh + 46, gy - 50), shw = Math.min(ww * .7, 100);
  await p.mouse.click(g.x + shx + shw * .8, g.y + shy - 6);
  for (let i = 0; i < 6; i++) { await p.clock.runFor(1000); await p.screenshot({ path: `${__dirname}/out/reach-${i}.png`, clip: { x: 0, y: g.y + shy - 120, width: 200, height: 190 } }); }
  await b.close();
})();
