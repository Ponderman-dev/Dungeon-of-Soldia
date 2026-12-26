// The three styles as phone pictures: node shoot.mjs <outdir> <port of the vite dev server>
import { createRequire } from 'node:module';
import { EMBLEMS, tile, medal, trophy, locked } from './art.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), [, , out, port] = process.argv;
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), errs = [];
p.on('pageerror', (e) => errs.push(e.message));
await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
await p.goto(`http://localhost:${port}/`);
await p.waitForFunction(() => window.__game && window.__game.scene.isActive('Title') && !window.__game.scene.getScene('Title').busy, { timeout: 40000 });
await p.evaluate(() => window.__game.scene.stop('Debug'));
for (const [style, f] of Object.entries({ tile, medal, trophy })) {
  const pics = EMBLEMS.map((e) => ({ id: e.id, name: e.name, on: f(e), off: locked(f(e)) }));
  await p.evaluate(async (d) => { (await import('/docs/proposals/achievements/mock.js')).show(window.__game, d); }, { pics, style });
  await p.waitForTimeout(500); await p.screenshot({ path: `${out}/${style}-screen.png` });
}
console.log('errors', errs); await b.close();
