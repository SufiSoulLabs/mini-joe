// Close-up of Joe's face and body. usage: node tface.js <html> <out-prefix>
const { chromium } = require('playwright');
const fs = require('fs');
fs.mkdirSync(__dirname + '/out', { recursive: true });
const st = JSON.parse(fs.readFileSync(__dirname + '/fixture.json', 'utf8')); const state = st.data || st;
const file = process.argv[2] || __dirname + '/../index.html', out = process.argv[3] || __dirname + '/out/face';
fs.mkdirSync(require('path').dirname(out), { recursive: true });
const html = fs.readFileSync(file, 'utf8');
(async () => {
  const b = await chromium.launch();
  const shots = [['day', '2026-11-30T11:00:00', {}], ['eve', '2026-11-30T19:10:00', {}]];
  for (const [label, time] of shots) {
    const p = await b.newPage({ viewport: { width: 420, height: 860 }, deviceScaleFactor: 4 });
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.clock.install({ time: new Date(time) });
    await p.addInitScript(({ state }) => { state.last = Date.now() - 20 * 60e3; state.asleep = false; state.energy = 80; state.peace = 70; state.inspire = 70;
      state.bdayNote = { year: 2026, text: 'x' }; state.pup = { name: 'Sheru', since: Date.now() - 864e5 }; state.lastDay = new Date().toDateString();
      localStorage.setItem('mini-me-v1', JSON.stringify(state)); }, { state });
    await p.route('http://local/', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}</style></head><body>' + html + '</body></html>' }));
    await p.goto('http://local/'); await p.clock.runFor(7000);
    // freeze him in the middle, still, by opening the about sheet? Instead wait until bubble gone and capture
    const g = await p.$eval('#scene', c => { const r = c.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
    await p.clock.runFor(4000);
    await p.screenshot({ path: `${out}-${label}-full.png`, clip: { x: g.x, y: g.y, width: g.w, height: g.h } });
    console.log(label, errs);
    await p.close();
  }
  await b.close();
})();
