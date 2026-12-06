const { chromium, devices } = require('playwright');
const fs = require('fs');
fs.mkdirSync(__dirname + '/out', { recursive: true });
const st = JSON.parse(fs.readFileSync(__dirname + '/fixture.json', 'utf8')); const state = st.data || st;
const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ ...devices['iPhone 13'] });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.clock.install({ time: new Date('2026-12-05T19:05:00') });
  await p.addInitScript(({ state }) => { state.last = Date.now() - 40 * 60e3; state.lastDay = new Date().toDateString(); state.lightsSaid = 2026; state.pup = { name: 'Hope', since: Date.now() - 6 * 864e5 }; localStorage.setItem('mini-me-v1', JSON.stringify(state)); }, { state });
  await p.route('http://local/', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}</style></head><body>' + html + '</body></html>' }));
  await p.goto('http://local/'); await p.clock.runFor(6000);
  const clip = await p.$eval('#scene', c => { const r = c.getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; });
  console.log('scene', Math.round(clip.width), Math.round(clip.height), 'chips', await p.$$eval('#chips button', bs => bs.map(b => b.textContent).join(' | ')));
  const ls = () => p.evaluate(() => JSON.parse(localStorage.getItem('mini-me-v1')));
  const bond0 = (await ls()).bond;
  await p.click('#chips button.play');
  let ended = -1; const lines = [];
  for (let i = 0; i < 80; i++) { await p.clock.runFor(250);
    const s = await ls(); if (ended < 0 && s.bond > bond0 + 2.5) ended = (i + 1) * .25;
    if ([3, 6, 9, 14, 20, 30].includes(i)) await p.screenshot({ path: `${__dirname}/out/g${i}.png`, clip }); }
  console.log('game ended after', ended, 's');
  console.log('errors', errs); await b.close();
})();
