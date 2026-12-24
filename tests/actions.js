const { chromium, devices } = require('playwright');
const fs = require('fs');
fs.mkdirSync(__dirname + '/out', { recursive: true });
const st = JSON.parse(fs.readFileSync(__dirname + '/fixture.json', 'utf8'));
const state = st.data || st;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ ...devices['iPhone 13'] });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.clock.install({ time: new Date('2026-11-29T18:40:00') });
  const REPLIES = {
    water: "*tulsi ko paani deta hai* Haan, woh bhi pyaasi thi, tumhari tarah.\nFACE: smile",
    diya: "*diya ki lau tez karta hai* Andhera thoda kam hua.\nFACE: calm",
    namaste: "*folds hands in namaste* Shukriya, big me.\nFACE: calm",
    laugh: "*laughs* Arre, yeh toh bohot funny tha.\nFACE: laugh\nREMEMBER: loves bad puns",
    stretch: "*stretches* Thoda body ko bhi jagana padta hai.\nFACE: smile",
    think: "*rests chin on hand* Hmm, honest baat? Scope chhota rakho.\nFACE: thoughtful",
    sip: "*sips lassi* Ahh. Thandi lassi, garam dil.\nFACE: calm",
    window: "*sits by the window* Baahar dekho, sab transient hai.\nFACE: soft",
    sit: "*sits cross-legged on the rug* Chalo, thoda shaant baithte hain.\nFACE: calm",
    surprised: "Sach mein? Yeh toh naya hai!\nFACE: surprised",
  };
  await p.addInitScript(({ state, REPLIES }) => {
    state.last = new Date('2026-11-22T10:41:00').getTime();
    localStorage.setItem('mini-me-v1', JSON.stringify(state));
    window.__calls = [];
    const sample = async (input, opts) => {
      window.__calls.push(typeof input === 'string' ? input.slice(-300) : input[input.length - 1].content);
      if (typeof input === 'string') return { text: /birthday/i.test(input) ? "Late is still on time, big me.\nThe diya waited.\nSab badlega." : "Quiet days,\nthe fan still turning,\nwaiting for you." };
      const last = input[input.length - 1].content.split('\n').pop().trim();
      return { text: REPLIES[last] || "Hmm. *nods* Thik hai.\nFACE: smile" };
    };
    window.claude = { use: async n => n === 'sample' ? sample : n === 'permissions' ? { state: async () => 'granted', request: async () => ({}), manage: async () => {} } : null };
  }, { state, REPLIES });
  const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
  await p.route('http://local/', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>[hidden]{display:none!important}</style></head><body>' + html + '</body></html>' }));
  await p.goto('http://local/'); await p.clock.runFor(1500);
  console.log('card:', await p.$eval('#noteBtn', e => e.hidden ? '(hidden)' : e.textContent));
  await p.screenshot({ path: __dirname + '/out/01-greet.png' });
  await p.clock.runFor(24000);
  await p.screenshot({ path: __dirname + '/out/02-story.png' });
  const ls = () => p.evaluate(() => JSON.parse(localStorage.getItem('mini-me-v1')));
  let s = await ls();
  console.log('story chat:', s.chat.slice(-1)[0].text);
  console.log('poems:', s.poems.map(x => x.text.replace(/\n/g, ' / ')));
  // belated birthday letter
  await p.click('#noteBtn', { force: true }); await p.clock.runFor(500);
  console.log('letter:', await p.$eval('#letterTitle', e => e.textContent), '|', await p.$eval('#letterText', e => e.textContent.replace(/\n/g, ' / ')));
  await p.screenshot({ path: __dirname + '/out/03-letter.png' });
  await p.click('#letterClose'); await p.clock.runFor(300);
  console.log('card after:', await p.$eval('#noteBtn', e => e.hidden ? '(hidden)' : e.textContent));
  const shots = { water: 5500, diya: 4500, namaste: 1200, laugh: 600, stretch: 1000, think: 1500, sip: 2600, window: 7000, sit: 9000, surprised: 600 };
  for (const [k, wait] of Object.entries(shots)) {
    await p.fill('#talkIn', k); await p.click('#talkBtn'); await p.clock.runFor(wait);
    await p.screenshot({ path: `${__dirname}/out/act-${k}.png` });
    s = await ls(); console.log(k.padEnd(10), '->', s.chat.slice(-1)[0].text);
    await p.clock.runFor(6000);
  }
  console.log('memories tail:', s.memories.slice(-2).map(m => m.text));
  console.log('tulsiDay:', s.tulsiDay, 'pup:', JSON.stringify(s.pup), 'errors:', errs);
  await b.close();
})();
