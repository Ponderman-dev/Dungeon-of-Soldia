// Takes a picture of every mock screen: node shoot.cjs <outdir> <port of the vite dev server> [names]
const { chromium } = require('playwright');
const ALL = ['loginA', 'loginB', 'loginC', 'waiting', 'profileA', 'profileB', 'profileC', 'guest', 'seekerFound', 'seekerActive', 'seekerNone', 'help', 'article'];
(async () => {
  const [, , out, port, names] = process.argv, b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 } }), errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
  await p.goto(`http://localhost:${port}/`);
  await p.waitForFunction(() => window.__game && window.__game.scene.isActive('Title') && !window.__game.scene.getScene('Title').busy, { timeout: 40000 });
  await p.waitForTimeout(500);
  await p.evaluate(() => window.__game.scene.stop('Debug'));
  for (const n of names ? names.split(',') : ALL) {
    await p.evaluate(async (s) => { (await import('/docs/proposals/wallet-ui/mock.js')).show(window.__game, s); }, n);
    await p.waitForTimeout(450); await p.screenshot({ path: `${out}/${n}.png` });
  }
  console.log('errors', errs); await b.close();
})();
