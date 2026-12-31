// NEREZZA THE ABYSS KRAKEN (floor 180; docs/systems/bosses.md). Writes her, her floor tentacle and her two small creatures into
// enemies.json, her boss floor into dungeons.json and her portals' pictures into krakenArt.json. ALL her numbers are here.
// Rules: src/systems/kraken.js. usage: node scripts/art/add-kraken.mjs   (safe to run again)
import fs from 'node:fs';
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const data = (f) => `src/data/${f}.json`, art = (f) => read(`docs/proposals/art-redraw/${f}.json`);
const write = (f, d) => fs.writeFileSync(data(f), JSON.stringify(d, null, 2) + '\n');
const E = read(data('enemies')), D = read(data('dungeons'));

// Her clips under the names of her real moves (a clip `<id>_2` would take turns: each move keeps the gesture that suits it).
const her = art('kraken/anims'), C = her.anims;
const { windup_spell, release_spell, windup_spell_2, release_spell_2, ...calm } = C;
E.kraken = {
  name: 'Nerezza the Abyss Kraken', boss: true, unfinished: true /* only phase 1 is in: her trophy stays `soon` */, statusDurationScale: 0.5, statusImmune: ['fear'],
  damageType: 'ice', weak: ['electric'], resists: ['ice'], flying: false, xp: 400,
  height: her.height, bodyWidth: her.bodyWidth,
  stats: { health: 2000, attack: 2.6, defense: 40, resist: 40, attackEfficiency: 60 },
  hitCapPercent: 12,
  armyScale: { healthPercent: 100, attackPercent: 11, squeeze: 0.75 },
  waves: {
    ms: 30000, firstMs: 1500, everyMs: 1600, maxAlive: 12, openMs: 10000,
    portals: [{ x: 52, y: 520, side: 1 }, { x: 338, y: 520, side: -1 }],
    walkOut: { melee: [40, 70], ranged: [55, 125], up: 70 },
    boost: { lanternJelly: { health: 9, attack: 10 } },
    list: [ // in pairs: left, right
      'pearlCrab', 'pearlCrab', 'spitSeahorse', 'pearlCrab', 'lanternJelly', 'reefShark', 'pearlCrab', 'spitSeahorse', 'harpooner', 'pearlCrab', 'pearlCrab', 'lanternJelly',
      'spitSeahorse', 'reefShark', 'pearlCrab', 'siren', 'lanternJelly', 'pearlCrab', 'pearlCrab', 'spitSeahorse', 'deepAngler', 'pearlCrab', 'spitSeahorse', 'lanternJelly',
      'pearlCrab', 'harpooner', 'reefShark', 'pearlCrab', 'pearlCrab', 'spitSeahorse', 'lanternJelly', 'pearlCrab', 'spitSeahorse', 'siren', 'pearlCrab', 'pearlCrab'],
  },
  abilities: [
    { id: 'tentacle_slam', name: 'Tentacle Slam', during: 'wave', everyMs: 7500, firstMs: 4000, castMs: 700, interruptible: false, look: 'sea',
      arms: { id: 'kraken_tentacle', count: 1, warnMs: 1200, sidePx: 46, upPx: 26 } },
    { id: 'queens_order', name: "Queen's Order", during: 'wave', everyMs: 14000, firstMs: 9000, castMs: 800, interruptible: false, look: 'sea', target: 'randomHero', order: { ms: 5000 } },
    { id: 'whirlpool', name: 'Whirlpool', during: 'wave', everyMs: 60000, firstMs: 16500, castMs: 800, interruptible: false, look: 'sea',
      pool: { lowestY: 640, warnMs: 900, ms: 4500, reachPx: 210, pullPxPerSec: 62, hurtPx: 46, tickMs: 500, percentMaxHp: 1.5 } },
    { id: 'sea_lances', name: 'Sea Lances', during: 'open', everyMs: 3500, firstMs: 1500, castMs: 900, look: 'sea', target: 'randomHeroes', count: 2,
      lances: { flyMs: 380, damageMultiplier: 1.4, capPercent: 18, apply: [{ status: 'chill', durationMs: 2500 }] } },
  ],
  parts: her.parts,
  anims: { ...calm,
    windup_tentacle_slam: windup_spell_2, release_tentacle_slam: release_spell_2, windup_whirlpool: windup_spell_2, release_whirlpool: release_spell_2,
    windup_queens_order: windup_spell, release_queens_order: release_spell, windup_sea_lances: windup_spell, release_sea_lances: release_spell },
};
const T = art('kraken/tentacle');
// It was drawn in her ENRAGED colours; in phase 1 it wears the calm violet of her own arms, one shade lighter so it shows on the dark floor.
const CALM = { '0x1f1630': '0x44385f', '0x35264e': '0x5a4c78', '0xff8ac8': '0xe986b2', '0x8a2f66': '0xa85a88' };
for (const [n, p] of Object.entries(T.parts)) p.art.palette = p.art.palette.map((c) => (n === 'hole' ? { '0x1f1630': '0x12303c', '0x8a2f66': '0x5fa3b0' }[c] : CALM[c]) || c);
E.kraken_tentacle = {
  name: 'Tentacle', object: true, damageType: 'melee', weak: ['electric'], resists: ['ice'], xp: 0, height: T.height, bodyWidth: T.bodyWidth,
  stats: { health: 70, attack: 0, defense: 0, attackEfficiency: 100 },
  arm: { riseMs: T.anims.rise.length, holdMs: 500, hitMs: T.anims.slam.hitAt, slamMs: T.anims.slam.length, radius: 84, downPx: 22, damageMultiplier: 2, capPercent: 25, apply: [{ status: 'stun', durationMs: 1000 }] },
  parts: T.parts, anims: { idle: T.anims.idle, rise: T.anims.rise, slam: T.anims.slam, death: T.anims.sink },
};
const small = Object.fromEntries(art('ocean/feeders').map((d) => [d.id, d]));
const SMALL = {
  pearlCrab: { damageType: 'melee', hitLook: 'bite', height: 17, weak: ['electric'], resists: [], stats: { health: 75, attack: 5, defense: 10, attackEfficiency: 80 } },
  spitSeahorse: { damageType: 'ice', flying: true, hover: 10, height: 30, weak: ['ranged'], resists: ['ice'], stats: { health: 60, attack: 5, defense: 0, attackEfficiency: 70 } },
};
for (const [id, rules] of Object.entries(SMALL)) E[id] = { name: small[id].name, flying: false, xp: 6, minZoom: 3, ...rules, parts: small[id].parts, anims: small[id].anims };
D.A.bosses['180'] = ['kraken'];
write('enemies', E);
write('dungeons', D);
const P = art('kraken/portals').find((p) => p.id === 'C'); // the user's pick: her own arms
fs.writeFileSync(data('krakenArt'), JSON.stringify({ portal: { w: P.w, h: P.h, foot: P.foot, open: P.open, loop: P.loop, openMs: 700, frameMs: 90, palette: P.palette, frames: P.frames } }) + '\n');
console.log('added kraken, kraken_tentacle,', Object.keys(SMALL).join(', '));
