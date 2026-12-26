// The trophy shelves as phone pictures (page1..4, tap, all = every trophy earned): node shoot.mjs <outdir> <port of the vite dev server>
import { createRequire } from 'node:module';
import { TROPHIES } from './art.mjs';
import { GROUPS } from './list.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), [, , out, port] = process.argv;
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), errs = [];
p.on('pageerror', (e) => errs.push(e.message));
await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
await p.goto(`http://localhost:${port}/`);
await p.waitForFunction(() => window.__game && window.__game.scene.isActive('Title') && !window.__game.scene.getScene('Title').busy, { timeout: 40000 });
await p.evaluate(() => window.__game.scene.stop('Debug'));
// A sample player: past Morthul, some of the rest.
const NOT = 'ignatius sela vharox kraken first_hero bosses_50 floor_125 floor_150 floor_175 kills_25000 elites_500 controls_1000 heavy_hitter hunt_skeleton hunt_ghost hunt_golem hunt_wyvern items_2500 legendary_7 packed item_book hero_samurai hero_cleric hero_warden hero_alchemist hero_necromancer all_heroes boss_rush medic horde last_stand runs_100 play_10h floors_2500 skins_5'.split(' ');
const got = (id, all) => all || !NOT.includes(id), PAGES = [[0, 1], [2, 3], [4, 5], [6, 7]];
const groups = (p, all) => PAGES[p].map((g) => ({ name: GROUPS[g].name, list: GROUPS[g].list.map((a) => ({ ...TROPHIES.find((t) => t.id === a.id), got: got(a.id, all) })) }));
const SHOTS = [['page1', 0], ['page2', 1], ['page3', 2], ['page4', 3], ['tap', 0, 'sela'], ...PAGES.map((_, i) => ['full' + (i + 1), i, null, true])];
for (const [name, i, tap, all] of SHOTS) {
  await p.evaluate(async (d) => { (await import('/docs/proposals/achievements/mock.js')).show(window.__game, d); }, { groups: groups(i, all), page: i + 1, pages: PAGES.length, tap, earned: TROPHIES.filter((t) => got(t.id, all)).length, total: TROPHIES.length });
  await p.waitForTimeout(300); await p.screenshot({ path: `${out}/${name}.png` });
}
console.log('errors', errs); await b.close();
