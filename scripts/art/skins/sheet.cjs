// One picture of every skin on the review page beside its plain hero: standing, attacking and in the attack skill.
// Look at it before showing the user anything. Usage (files in the scratchpad):
//   node docs/proposals/skill-fx/make-skin-review.mjs <page.html> <id,id,...> && node scripts/art/skins/sheet.cjs <page.html> <out.png>
const { chromium } = require('playwright');
const path = require('node:path'), fs = require('node:fs');
(async () => {
  const [page, out] = process.argv.slice(2), b = await chromium.launch(), errors = [];
  const p = await b.newPage({ viewport: { width: 1160, height: 3200 } });
  p.on('pageerror', (e) => errors.push(e.message));
  await p.goto('file://' + path.resolve(page));
  await p.evaluate(() => { window.shots = []; });
  for (const [move, wait] of [[0, 300], [2, 330], [3, 350]]) { // the move buttons on each card, and how long into the move
    await p.evaluate((i) => document.querySelectorAll('.moves').forEach((m) => m.children[i].click()), move);
    await p.waitForTimeout(wait);
    await p.evaluate(() => window.shots.push([...document.querySelectorAll('canvas')].map((c) => { const k = document.createElement('canvas'); k.width = c.width; k.height = c.height; k.getContext('2d').drawImage(c, 0, 0); return k; })));
  }
  const url = await p.evaluate(() => {
    const S = window.shots, n = S[0].length, w = S[0][0].width, h = S[0][0].height, cols = Math.min(5, n), o = document.createElement('canvas');
    o.width = w * cols; o.height = h * S.length * Math.ceil(n / cols);
    const k = o.getContext('2d'); k.fillStyle = '#37333a'; k.fillRect(0, 0, o.width, o.height);
    S.forEach((row, r) => row.forEach((c, i) => k.drawImage(c, (i % cols) * w, (Math.floor(i / cols) * S.length + r) * h)));
    return o.toDataURL();
  });
  fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
  console.log('wrote', out, 'page errors:', errors.length, errors.join(' | '));
  await b.close();
})();
