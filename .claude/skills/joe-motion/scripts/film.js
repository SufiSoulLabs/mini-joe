// Shows a move as pictures. node film.js [page.html] [--out dir] move ...   writes <move>.png, one strip per move
const fs = require('fs'), path = require('path'), { open } = require('./stage');
(async () => {
  const a = process.argv.slice(2), o = a.indexOf('--out'), dir = o < 0 ? 'joe-film' : a.splice(o, 2)[1], file = a[0] && a[0].endsWith('.html') ? a.shift() : undefined;
  fs.mkdirSync(dir, { recursive: true }); const stage = await open(file), { chromium } = require('playwright'), b = await chromium.launch();
  for (const move of a.length ? a : ['walk', 'turn', 'wave', 'sit']) {
    const shots = (await stage.play(move, 96, 6)).map(f => f.shot).filter(Boolean), p = await b.newPage({ viewport: { width: 1200, height: 380 } });
    await p.setContent('<body style="margin:0;font-size:0">' + shots.map(s => `<img src="${s}" width="150">`).join('')); await p.waitForTimeout(150);
    await p.screenshot({ path: path.join(dir, move + '.png'), fullPage: true }); await p.close(); console.log(path.join(dir, move + '.png'));
  }
  await b.close(); await stage.close();
})();
