const { chromium, devices } = require('playwright');
const fs = require('fs');
fs.mkdirSync(__dirname + '/out', { recursive: true });
const st = JSON.parse(fs.readFileSync(__dirname + '/fixture.json', 'utf8')); const state = st.data || st;
const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
(async () => {
  const b = await chromium.launch();
  for (const [label, time] of [['n2130', '2026-11-29T21:30:00'], ['n1900', '2026-11-29T19:00:00']]) {
    const p = await b.newPage({ ...devices['iPhone 13'] }); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.clock.install({ time: new Date(time) });
    await p.addInitScript(({ state }) => { state.last = Date.now() - 30 * 60e3; state.asleep = false; state.energy = 70; state.bdayNote = { year: 2026, text: 'x' }; state.pup = { name: 'Sheru', since: Date.now() - 864e5 };
      localStorage.setItem('mini-me-v1', JSON.stringify(state)); }, { state });
    await p.route('http://local/', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}</style></head><body>' + html + '</body></html>' }));
    await p.goto('http://local/'); await p.clock.runFor(8000);
    await p.click('#aChant'); await p.clock.runFor(8000);
    const clip = await p.$eval('#scene', c => { const r = c.getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; });
    await p.screenshot({ path: `${__dirname}/out/${label}.png`, clip }); console.log(label, errs); await p.close();
  }
  await b.close();
})();
