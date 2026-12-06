const { chromium, devices } = require('playwright');
const fs = require('fs');
fs.mkdirSync(__dirname + '/out', { recursive: true });
const st = JSON.parse(fs.readFileSync(__dirname + '/fixture.json', 'utf8')); const base = st.data || st;
const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
async function open(b, time, mut, ai) {
  const NOW = new Date(time).getTime();
  const p = await b.newPage({ ...devices['iPhone 13'] }); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  await p.clock.install({ time: new Date(time) });
  await p.addInitScript(({ state, ai }) => { localStorage.setItem('mini-me-v1', JSON.stringify(state)); window.__briefs = [];
    if (ai) window.claude = { use: async n => n === 'sample' ? async (input) => { window.__briefs.push(input[0].content); return { text: '*folds hands in namaste* Shubh ratri, big me.\nFACE: calm' }; } : n === 'permissions' ? { state: async () => 'granted' } : null };
  }, { state: mut(JSON.parse(JSON.stringify(base)), NOW), ai });
  await p.route('http://local/', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}</style></head><body>' + html + '</body></html>' }));
  await p.goto('http://local/'); return p;
}
const ls = p => p.evaluate(() => JSON.parse(localStorage.getItem('mini-me-v1')));
const chips = p => p.$$eval('#chips button', bs => bs.map(b => b.textContent).join(' | '));
const lastPet = async p => (await ls(p)).chat.filter(c => c.who === 'pet').slice(-1)[0].text;
(async () => {
  const b = await chromium.launch();
  // 1) back at 3am after a day away
  let p = await open(b, '2026-12-07T03:05:00', (s, NOW) => { s.last = NOW - 22 * 3600e3; s.asleep = false; return s; });
  await p.clock.runFor(3000); let s = await ls(p);
  console.log('1) 3am return: asleep =', s.asleep, '| chips:', await chips(p));
  // 2) wake him, ask why he isn't asleep -> answers, then sleeps
  await p.click('#chips button'); await p.clock.runFor(1500);
  console.log('2) after Utho: asleep =', (await ls(p)).asleep);
  await p.clock.runFor(12000);
  await p.fill('#talkIn', 'Why didn\'t you sleep'); await p.click('#talkBtn'); await p.clock.runFor(1000);
  console.log('   reply:', await lastPet(p)); await p.clock.runFor(5500);
  console.log('   asleep 6s later =', (await ls(p)).asleep);
  // 3) wake again, good night chip -> namaste, then sleep
  await p.click('#aSleep'); await p.clock.runFor(4000); console.log('3) chips at 3am:', await chips(p));
  await p.click('#chips button'); await p.clock.runFor(2200);
  await p.screenshot({ path: __dirname + '/out/bed-namaste.png' });
  console.log('   reply:', await lastPet(p)); await p.clock.runFor(3500);
  s = await ls(p); console.log('   asleep =', s.asleep, '| goodnight set =', !!s.goodnight);
  await p.clock.runFor(1500); await p.screenshot({ path: __dirname + '/out/bed-asleep.png' });
  const saved = s; console.log('   errors', p.errs); await p.close();
  // 4) the morning after
  p = await open(b, '2026-12-07T08:10:00', () => saved); await p.clock.runFor(1500);
  const bub1 = (await ls(p)).asleep; await p.clock.runFor(500);
  console.log('4) 8:10am asleep =', bub1); await p.screenshot({ path: __dirname + '/out/bed-morning.png' }); await p.close();
  // 5) good night in the afternoon, energetic -> stays up; good morning reply
  p = await open(b, '2026-12-07T14:00:00', (s, NOW) => { s.last = NOW - 30 * 60e3; s.asleep = false; s.energy = 92; s.lastDay = new Date(NOW).toDateString(); return s; });
  await p.clock.runFor(3000);
  await p.fill('#talkIn', 'Good night, Joe'); await p.click('#talkBtn'); await p.clock.runFor(6000);
  console.log('5) 2pm good night ->', await lastPet(p), '| asleep =', (await ls(p)).asleep);
  await p.fill('#talkIn', 'Good morning, Joe'); await p.click('#talkBtn'); await p.clock.runFor(1000);
  console.log('   good morning ->', await lastPet(p), p.errs); await p.close();
  // 6) with Claude on: good night chip at 23:10 -> brief carries the bedtime note, then he sleeps
  p = await open(b, '2026-12-07T23:10:00', (s, NOW) => { s.last = NOW - 20 * 60e3; s.asleep = false; s.energy = 80; s.lastDay = new Date(NOW).toDateString(); return s; }, true);
  await p.clock.runFor(3000); await p.click('#chips button'); await p.clock.runFor(6500);
  const brief = await p.evaluate(() => window.__briefs.slice(-1)[0] || '');
  console.log('6) claude brief has bedtime note:', /going to sleep right after this/.test(brief), '| asleep =', (await ls(p)).asleep, p.errs); await p.close();
  // 7) at bedtime, left alone, he drifts off
  p = await open(b, '2026-12-07T23:20:00', (s, NOW) => { s.last = NOW - 20 * 60e3; s.asleep = false; s.energy = 95; s.lastDay = new Date(NOW).toDateString(); return s; });
  let t0 = -1; for (let i = 0; i < 40; i++) { await p.clock.runFor(10000); if ((await ls(p)).asleep) { t0 = (i + 1) * 10; break; } }
  console.log('7) left alone at 23:20, asleep after', t0, 's', p.errs); await p.close();
  await b.close();
})();
