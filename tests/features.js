const { chromium, devices } = require('playwright');
const fs = require('fs');
fs.mkdirSync(__dirname + '/out', { recursive: true });
async function open(b, time, seed) {
  const p = await b.newPage({ ...devices['iPhone 13'] });
  p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  await p.clock.install({ time: new Date(time) });
  if (seed) await p.addInitScript(s => { try { localStorage.setItem('mini-me-v1', s); } catch (e) {} }, seed);
  const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
  await p.route('http://local/', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}</style></head><body>' + html + '</body></html>' }));
  await p.goto('http://local/'); await p.clock.runFor(2500); return p;
}
(async () => {
  const b = await chromium.launch();
  // 1) birthday morning
  let p = await open(b, '2026-11-26T08:30:00');
  console.log('bday card:', await p.$eval('#noteTxt', e => e.textContent), await p.$eval('#noteBtn', e => !e.hidden));
  await p.screenshot({ path: __dirname + '/out/f-bday.png' });
  await p.click('#noteBtn', { force: true }); await p.clock.runFor(800);
  console.log('letter:', JSON.stringify(await p.$eval('#letterText', e => e.textContent)));
  await p.screenshot({ path: __dirname + '/out/f-letter.png' }); await p.click('#letterClose'); await p.clock.runFor(300);
  console.log('card after:', await p.$eval('#noteBtn', e => e.hidden ? '(none)' : e.textContent), '| errors', p.errs); await p.close();
  // 2) practice goal: set goal to 5, chant until reached
  const seed = JSON.stringify({ v: 2, seedV: 2, name: 'Joe', energy: 90, peace: 60, inspire: 60, bond: 30, born: Date.parse('2026-11-12'), last: Date.parse('2026-11-23T18:00:00'), chat: [], poems: [], memories: [], journal: [], profile: { food: 'x', drink: 'y', hobby: 'z', vibe: 'v', bed: 23, wake: 6 }, practice: { goal: 5, streak: 3, best: 3, lastGoalDay: new Date(Date.parse('2026-11-22T12:00:00')).toDateString() } });
  p = await open(b, '2026-11-23T18:10:00', seed);
  await p.click('#aChant'); await p.clock.runFor(12000);
  console.log('meta:', await p.$eval('#meta', e => e.textContent));
  await p.screenshot({ path: __dirname + '/out/f-chant.png' }); console.log('errors', p.errs); await p.close();
  // 3) evening check-in + journal, then Sunday reflection
  p = await open(b, '2026-11-23T21:05:00', seed);
  await p.clock.runFor(40000);
  const ask = await p.evaluate(() => JSON.parse(localStorage.getItem('mini-me-v1')).awaitJournal);
  console.log('asked for the day:', ask);
  await p.fill('#talkIn', 'Aaj bohot productive tha, 3 chapters padhe'); await p.click('#talkBtn'); await p.clock.runFor(800);
  const st = await p.evaluate(() => JSON.parse(localStorage.getItem('mini-me-v1')));
  console.log('journal:', JSON.stringify(st.journal), '| reply:', st.chat.slice(-1)[0].text); await p.close();
  const s2 = JSON.parse(seed); s2.journal = [{ day: 'Thu Nov 26 2026', text: 'Birthday tha, accha laga', t: Date.parse('2026-11-26T21:00:00') }, { day: 'Fri Nov 27 2026', text: 'Thoda thaka hua', t: Date.parse('2026-11-27T21:00:00') }];
  s2.last = Date.parse('2026-11-29T18:00:00');
  p = await open(b, '2026-11-29T18:30:00', JSON.stringify(s2));
  console.log('sunday card:', await p.$eval('#noteTxt', e => e.textContent), await p.$eval('#noteBtn', e => !e.hidden));
  await p.click('#noteBtn', { force: true }); await p.clock.runFor(500);
  console.log('reflection:', JSON.stringify(await p.$eval('#letterText', e => e.textContent)).slice(0, 220));
  await p.click('#letterClose'); await p.click('#aMe'); await p.clock.runFor(300);
  console.log('your days:', (await p.$eval('#journal', e => e.textContent)).slice(0, 160), '| streak:', await p.$eval('#streakNote', e => e.textContent), '| goal:', await p.$eval('#fGoal', e => e.value));
  console.log('errors', p.errs); await b.close();
})();
