const { chromium, devices } = require('playwright');
const fs = require('fs');
fs.mkdirSync(__dirname + '/out', { recursive: true });
const st = JSON.parse(fs.readFileSync(__dirname + '/fixture.json', 'utf8')); const state = st.data || st;
const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
async function open(b, time, lastAgoMin, extra = {}, ai = true) {
  const p = await b.newPage({ ...devices['iPhone 13'] });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.errs = errs;
  await p.clock.install({ time: new Date(time) });
  await p.addInitScript(({ state, lastAgoMin, extra, ai }) => {
    Object.assign(state, extra); state.last = Date.now() - lastAgoMin * 60e3; state.bdayNote = { year: 2026, text: 'x' };
    localStorage.setItem('mini-me-v1', JSON.stringify(state));
    window.__briefs = [];
    const sample = async (input) => { if (typeof input === 'string') return { text: 'A small poem.' };
      const brief = input[0].content, last = input[input.length - 1].content.split('\n').pop(); window.__briefs.push(brief);
      const m = brief.match(/named your pup "([^"]+)"/);
      if (m) return { text: `*pets the pup* ${m[1]}! Kya pyaara naam hai.\nFACE: laugh` };
      return { text: 'Haan. *smiles*\nFACE: smile' }; };
    if (ai) window.claude = { use: async n => n === 'sample' ? sample : n === 'permissions' ? { state: async () => 'granted' } : null };
  }, { state, lastAgoMin, extra, ai });
  await p.route('http://local/', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}</style></head><body>' + html + '</body></html>' }));
  await p.goto('http://local/');
  return p;
}
const ls = p => p.evaluate(() => JSON.parse(localStorage.getItem('mini-me-v1')));
const sceneClip = async p => { const g = await p.$eval('#scene', c => { const r = c.getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; }); return g; };
(async () => {
  const b = await chromium.launch();
  // 1) evening, first time with the pup
  let p = await open(b, '2026-11-29T19:40:00', 180);
  const clip = await sceneClip(p);
  await p.clock.runFor(900); await p.screenshot({ path: __dirname + '/out/p1-open.png', clip });
  await p.clock.runFor(6500); await p.screenshot({ path: __dirname + '/out/p2-intro.png', clip });
  console.log('bubble chat? pup:', JSON.stringify((await ls(p)).pup));
  await p.fill('#talkIn', 'Sheru'); await p.click('#talkBtn'); await p.clock.runFor(2600);
  await p.screenshot({ path: __dirname + '/out/p3-named.png', clip });
  let s = await ls(p); console.log('named:', JSON.stringify(s.pup), '| reply:', s.chat.slice(-1)[0].text);
  await p.clock.runFor(5000);
  // tap the pup
  const pupPos = await p.evaluate(() => null);
  const brief = await p.evaluate(() => window.__briefs.slice(-1)[0]); console.log('brief has pup:', /THE PUP: .*named Sheru/.test(brief));
  await p.fill('#talkIn', 'Sheru kya kar raha hai?'); await p.click('#talkBtn'); await p.clock.runFor(1500);
  await p.clock.runFor(8000);
  // chant: pup should lie beside him
  await p.click('#aChant'); await p.clock.runFor(9000); await p.screenshot({ path: __dirname + '/out/p4-chant.png', clip });
  await p.click('#aChant'); await p.clock.runFor(4000);
  console.log('errors 1:', p.errs); await p.close();
  // 2) night, asleep
  p = await open(b, '2026-11-29T23:50:00', 300, { pup: { name: 'Sheru', since: Date.now() - 864e5 } });
  await p.clock.runFor(3000); await p.screenshot({ path: __dirname + '/out/p5-night.png', clip });
  console.log('night asleep:', (await ls(p)).asleep, 'errors', p.errs); await p.close();
  // 3) morning, day light, lamp off; tap pup
  p = await open(b, '2026-11-30T10:20:00', 600, { pup: { name: 'Sheru', since: Date.now() - 864e5 } });
  await p.clock.runFor(14000);
  for (let i = 0; i < 3; i++) { await p.clock.runFor(4000); await p.screenshot({ path: `${__dirname}/out/p6-day${i}.png`, clip }); }
  console.log('day errors', p.errs); await p.close();
  // 4) naming variants, no Claude
  for (const msg of ['tum rakho', 'Naam Moti rakhte hain', 'nahi', 'I think we should call him Bholu']) {
    p = await open(b, '2026-11-29T19:40:00', 180, {}, false); await p.clock.runFor(16000);
    await p.fill('#talkIn', msg); await p.click('#talkBtn'); await p.clock.runFor(1500);
    s = await ls(p); console.log(JSON.stringify(msg), '->', JSON.stringify(s.pup.name), '|', s.chat.slice(-1)[0].text, p.errs); await p.close();
  }
  await b.close();
})();
