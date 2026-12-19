// Breathing wind-down, today's ichinen on the wall, and the daily note.
const { chromium, devices } = require('playwright');
const fs = require('fs');
fs.mkdirSync(__dirname + '/out', { recursive: true });
const base = JSON.parse(fs.readFileSync(__dirname + '/fixture.json', 'utf8'));
const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
async function open(b, time, mut, ai) {
  const NOW = new Date(time).getTime();
  const p = await b.newPage({ ...devices['iPhone 13'] }); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  await p.clock.install({ time: new Date(time) });
  const state = mut(Object.assign(JSON.parse(JSON.stringify(base)), { pup: { name: 'Hope', since: NOW - 20 * 864e5 }, lightsSaid: 2026 }), NOW);
  await p.addInitScript(({ state, ai }) => { localStorage.setItem('mini-me-v1', JSON.stringify(state)); window.__briefs = [];
    if (ai) window.claude = { use: async n => n === 'sample' ? async (input) => { const brief = typeof input === 'string' ? input : input[0].content; window.__briefs.push(brief);
        if (typeof input === 'string') return { text: 'Subah ki chai ke saath yaad aaya,\ntum roz thoda aage badh rahe ho.\nAaj bas ek kaam poori tarah.' };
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
(async () => {
  const b = await chromium.launch();
  // 1) 1:50am, he's asleep; "Neend nahi aa rahi" wakes him, 8 breaths, then he sleeps
  let p = await open(b, '2026-12-20T01:50:00', (s, NOW) => { s.last = NOW - 2 * 864e5; s.dailyNote = { day: 'x' }; return s; });
  await p.clock.runFor(2500); console.log('1) asleep', (await ls(p)).asleep, '| chips:', await chips(p));
  await p.click('#chips button:nth-child(2)'); await p.clock.runFor(6000); const clip = await scene(p);
  await p.screenshot({ path: __dirname + '/out/breathe-in.png', clip }); await p.clock.runFor(5000); await p.screenshot({ path: __dirname + '/out/breathe-out.png', clip });
  console.log('   while breathing, chips:', await chips(p), '| asleep', (await ls(p)).asleep);
  await p.clock.runFor(84000); console.log('   after 8 breaths asleep:', (await ls(p)).asleep, p.errs); await p.close();
  // 2) the minute of calm by day, then he stays up
  p = await open(b, '2026-12-20T15:00:00', (s, NOW) => { s.last = NOW - 30 * 60e3; s.asleep = false; s.lastDay = new Date(NOW).toDateString(); s.dailyNote = { day: 'x' }; return s; });
  await p.clock.runFor(3000); console.log('2) day chips:', await chips(p)); const bond0 = (await ls(p)).bond;
  await p.click('#chips button:last-child'); await p.clock.runFor(70000); const s2 = await ls(p);
  console.log('   after a minute: asleep', s2.asleep, '| bond +', (s2.bond - bond0).toFixed(1), p.errs); await p.close();
  // 3) typing that he can't sleep starts the wind-down
  p = await open(b, '2026-12-20T00:30:00', (s, NOW) => { s.last = NOW - 20 * 60e3; s.asleep = false; s.lastDay = new Date(NOW).toDateString(); return s; });
  await p.clock.runFor(3000); await p.fill('#talkIn', 'neend nahi aa rahi'); await p.click('#talkBtn'); await p.clock.runFor(4000);
  console.log('3) reply:', await lastPet(p), '| chips:', await chips(p), p.errs); await p.close();
  // 4) ichinen, simple replies: he says it, walks over and pins it; tapping it reads it out
  p = await open(b, '2026-12-20T11:00:00', (s, NOW) => { s.last = NOW - 30 * 60e3; s.asleep = false; s.lastDay = new Date(NOW).toDateString(); s.dailyNote = { day: 'x' }; return s; });
  await p.clock.runFor(3000); await p.click('#chips button:has-text("ichinen")'); await p.clock.runFor(1000);
  console.log('4) reply:', await lastPet(p)); await p.clock.runFor(4200);
  await p.screenshot({ path: __dirname + '/out/ichinen-pin.png', clip: await scene(p) });
  await p.clock.runFor(4000); const s4 = await ls(p); console.log('   pinned:', JSON.stringify(s4.ichinen && { text: s4.ichinen.text, shown: s4.ichinen.shown }));
  const sc = await scene(p), dw = Math.min(sc.width * .16, 70); await p.mouse.click(sc.x + sc.width - dw - 8 + dw / 2, sc.y + sc.height * .1 + 50 + 44 + 14); await p.clock.runFor(800);
  await p.screenshot({ path: __dirname + '/out/ichinen-read.png', clip: sc }); console.log('   errors', p.errs); await p.close();
  // 5) ichinen with Claude: the ICHINEN line is pinned and Claude sees it afterwards
  p = await open(b, '2026-12-20T11:00:00', (s, NOW) => { s.last = NOW - 30 * 60e3; s.asleep = false; s.lastDay = new Date(NOW).toDateString(); s.dailyNote = { day: 'x' }; return s; }, true);
  await p.clock.runFor(3000); await p.click('#chips button:has-text("ichinen")'); await p.clock.runFor(10000);
  const s5 = await ls(p); console.log('5) claude reply:', await lastPet(p), '| pinned:', s5.ichinen && s5.ichinen.text);
  await p.fill('#talkIn', 'Kaise ho?'); await p.click('#talkBtn'); await p.clock.runFor(1500);
  console.log('   next brief mentions it:', /TODAY'S ICHINEN, pinned on your wall: "Ek kaam, poori lagan se"/.test(await p.evaluate(() => window.__briefs.slice(-1)[0])), p.errs); await p.close();
  // 6) the daily note, with and without Claude
  for (const ai of [false, true]) {
    p = await open(b, '2026-12-20T10:00:00', (s, NOW) => { s.last = NOW - 30 * 60e3; s.asleep = false; s.lastDay = new Date(NOW).toDateString(); return s; }, ai);
    await p.clock.runFor(3000); const card = await p.$eval('#noteBtn', e => e.hidden ? '(hidden)' : e.textContent);
    await p.click('#noteBtn', { force: true }); await p.clock.runFor(800);
    const text = await p.$eval('#letterText', e => e.textContent.replace(/\n/g, ' / ')); if (!ai) await p.screenshot({ path: __dirname + '/out/daily-note.png' });
    await p.click('#letterClose'); await p.clock.runFor(500);
    console.log(`6) ${ai ? 'claude' : 'simple'} card: ${card} | note: ${text} | card after: ${await p.$eval('#noteBtn', e => e.hidden ? '(hidden)' : e.textContent)}`, p.errs); await p.close();
  }
  await b.close();
})();
