// NEW ENEMIES BATCH 3 (session 77, user: 'mostly deep, deep-dungeon creatures that each fill a missing role' + 2
// wyverns that follow Vharox, the final boss). Writes the rules below into enemies.json and the dungeon roster.
// usage: node scripts/art/add-enemies-batch3.mjs [ids...]   (none = all)
// LOOK: until each gets its own art, an enemy borrows another enemy's parts + clips (`look`), recoloured to `hue`
// (re-running keeps a look that was already replaced: set `art: 'own'` below once its real art is written).
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
const read = (f) => JSON.parse(fs.readFileSync(`src/data/${f}.json`, 'utf8'));
const write = (f, d) => fs.writeFileSync(`src/data/${f}.json`, JSON.stringify(d, null, 2) + '\n');

export const RULES = {
  rimeArcher: { name: 'Rimebone Archer', from: 30, look: 'skeletonArcher', hue: 195, art: 'own', xp: 18,
    damageType: 'ranged', weak: ['melee', 'fire'], resists: ['ice'],
    stats: { health: 160, attack: 6, defense: 2, attackEfficiency: 90 },
    onHit: [{ status: 'chill', chance: 50, durationMs: 4000 }] },
  bogHag: { name: 'Bog Hag', from: 40, look: 'shaman', hue: 100, art: 'own', xp: 24,
    damageType: 'dark', weak: ['fire'], resists: ['dark'],
    stats: { health: 190, attack: 6, defense: 0, resist: 10, attackEfficiency: 80 },
    abilities: [{ id: 'hag_hex', name: 'Hex', minor: true, everyMs: 7000, firstMs: 3000, target: 'strongestHero', apply: [{ status: 'weaken', durationMs: 5000, attackPercent: -25 }] }] },
  coilCrawler: { name: 'Coil Crawler', from: 45, look: 'worm', hue: 48, art: 'own', xp: 24,
    damageType: 'melee', hitType: 'electric', weak: ['ice'], resists: ['electric'],
    stats: { health: 240, attack: 7, defense: 8, attackEfficiency: 110 },
    onHit: [{ status: 'shock', chance: 20, durationMs: 2500 }],
    onDeath: { radius: 90, color: '#ffe94d', damageMultiplier: 1.5, damageType: 'electric', apply: [{ status: 'shock', durationMs: 2500 }] } },
  abyssSpawn: { name: 'Abyss Spawn', from: 50, look: 'slime', hue: 275, art: 'own', tier: 'fodder', xp: 10,
    damageType: 'melee', hitType: 'dark', weak: ['fire'], resists: ['dark'],
    stats: { health: 180, attack: 5, defense: 0, attackEfficiency: 100 },
    split: { into: 'abyssMite', count: 2 } },
  abyssMite: { name: 'Abyss Mite', art: 'own', from: null, look: 'slime', hue: 290, tier: 'fodder', xp: 3,
    damageType: 'melee', hitType: 'dark', weak: ['fire'], resists: ['dark'],
    stats: { health: 70, attack: 3, defense: 0, attackEfficiency: 120 } },
  wyvernWhelp: { name: 'Wyvern Whelp', from: 55, look: 'bat', hue: 170, art: 'own', tier: 'fodder', xp: 10,
    damageType: 'melee', hitType: 'electric', weak: ['ice'], resists: ['electric'],
    stats: { health: 120, attack: 5, defense: 0, evasion: 15, attackEfficiency: 120 },
    onHit: [{ status: 'shock', chance: 15, durationMs: 2000 }] },
  fallenPaladin: { name: 'Fallen Paladin', from: 60, art: 'own', max: 1, look: 'ice_knight', hue: 42, tier: 'strong', xp: 36,
    damageType: 'melee', hitType: 'dark', weak: ['electric'], resists: ['dark'],
    stats: { health: 520, attack: 11, defense: 18, resist: 15, attackEfficiency: 70 },
    abilities: [{ id: 'paladin_aegis', name: 'Dark Aegis', minor: true, everyMs: 9000, firstMs: 3000, target: 'otherAllies', shield: { percentOwnHp: 6, durationMs: 6000 } }] },
  voidEye: { name: 'Void Eye', from: 60, look: 'shadeWisp', hue: 300, art: 'own', xp: 26,
    damageType: 'dark', weak: ['ranged'], resists: ['dark'],
    stats: { health: 180, attack: 7, defense: 0, resist: 10, evasion: 15, attackEfficiency: 85 },
    onHit: [{ status: 'mark', chance: 40, durationMs: 4000 }] },
  stormCaller: { name: 'Storm Caller', from: 65, look: 'cultist', hue: 55, art: 'own', xp: 28,
    damageType: 'electric', weak: ['ranged'], resists: ['electric'],
    stats: { health: 210, attack: 7, defense: 0, resist: 15, attackEfficiency: 80 },
    abilities: [{ id: 'caller_chain', name: 'Chain Lightning', minor: true, everyMs: 9000, firstMs: 4000, castMs: 800, target: 'randomHero',
      chain: { jumps: 2, damageMultiplier: 1.2, damageType: 'electric', apply: [{ status: 'shock', durationMs: 2500 }] } }] },
  glassWeaver: { name: 'Glass Weaver', from: 70, look: 'spider', hue: 180, art: 'own', xp: 26,
    damageType: 'melee', weak: ['melee'], resists: ['ice', 'electric'],
    stats: { health: 260, attack: 8, defense: 6, attackEfficiency: 110 },
    onHit: [{ status: 'webbed', chance: 25, durationMs: 1500 }] },
  pitFiend: { name: 'Pit Fiend', from: 70, art: 'own', max: 1, look: 'orcBrute', hue: 4, tier: 'strong', xp: 40,
    damageType: 'melee', hitType: 'fire', weak: ['ice'], resists: ['fire'],
    stats: { health: 480, attack: 12, defense: 12, attackEfficiency: 70 },
    onHit: [{ status: 'burn', chance: 30, durationMs: 3000, damageMultiplier: 0.2, damageType: 'fire' }],
    feed: { percent: 15, max: 5 } },
  stormWyvern: { name: 'Storm Wyvern', from: 75, look: 'bat', hue: 205, art: 'own', xp: 30,
    damageType: 'melee', hitType: 'electric', weak: ['ice'], resists: ['electric'],
    stats: { health: 300, attack: 9, defense: 4, evasion: 10, attackEfficiency: 90 },
    onHit: [{ status: 'shock', chance: 25, durationMs: 2500 }],
    abilities: [{ id: 'wyvern_swoop', name: 'Swoop', minor: true, everyMs: 8000, firstMs: 4000, target: 'backHero', blink: true, damageMultiplier: 1.4, apply: [{ status: 'shock', durationMs: 2500 }] }] },
  soulLeech: { name: 'Soul Leech', from: 80, look: 'bat', hue: 345, art: 'own', xp: 24,
    damageType: 'melee', hitType: 'dark', weak: ['fire'], resists: ['dark'],
    stats: { health: 170, attack: 6, defense: 0, evasion: 20, attackEfficiency: 120 },
    leech: { percentOfDamage: 150, radius: 200 } },
  doomHerald: { name: 'Doom Herald', from: 85, look: 'acolyte', hue: 265, art: 'own', xp: 32,
    damageType: 'dark', weak: ['fire'], resists: ['dark'],
    stats: { health: 260, attack: 8, defense: 0, resist: 20, attackEfficiency: 70 },
    abilities: [{ id: 'herald_doom', name: 'Doom', minor: true, everyMs: 12000, firstMs: 3000, castMs: 1000, target: 'randomHero',
      apply: [{ status: 'doom', durationMs: 6000, damageMultiplier: 0.3, damageType: 'dark', fuse: { damageMultiplier: 3, damageType: 'dark' } }] }] },
  frostRevenant: { name: 'Frost Revenant', from: 90, art: 'own', max: 1, look: 'ice_knight', hue: 205, tier: 'strong', xp: 42,
    damageType: 'melee', hitType: 'ice', weak: ['fire'], resists: ['ice'],
    stats: { health: 650, attack: 13, defense: 20, resist: 15, attackEfficiency: 75 },
    abilities: [{ id: 'revenant_chill', name: 'Grave Chill', minor: true, everyMs: 5000, firstMs: 2000, target: 'meleeNear', radius: 120, apply: [{ status: 'chill', durationMs: 4000 }] }],
    onDeath: { radius: 100, color: '#9fe8ff', apply: [{ status: 'freeze', durationMs: 1500 }] } },
};

// Look keys copied from the borrowed enemy (never its rules).
const LOOK_KEYS = ['parts', 'anims', 'height', 'minZoom', 'artScale', 'bodyWidth', 'drawScale', 'flying', 'hover', 'alpha', 'hitLook', 'enragedPictures'];

// hex '0xrrggbb' -> the same lightness, turned to `hue` (outline-dark colours stay as they are).
function tint(hex, hue) {
  const n = parseInt(hex.replace(/^0x|^#/, ''), 16);
  let r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (l < 0.13) return hex;
  const s = Math.max(0.35, mx === mn ? 0 : (mx - mn) / (1 - Math.abs(2 * l - 1)));
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((hue / 60) % 2) - 1)), m = l - c / 2;
  [r, g, b] = hue < 60 ? [c, x, 0] : hue < 120 ? [x, c, 0] : hue < 180 ? [0, c, x] : hue < 240 ? [0, x, c] : hue < 300 ? [x, 0, c] : [c, 0, x];
  const to = (v) => Math.round((v + m) * 255).toString(16).padStart(2, '0');
  return '0x' + to(r) + to(g) + to(b);
}

export function borrowLook(src, hue, abilities = []) {
  const look = JSON.parse(JSON.stringify(Object.fromEntries(LOOK_KEYS.filter((k) => k in src).map((k) => [k, src[k]]))));
  for (const p of Object.values(look.parts || {})) if (p.art && p.art.palette) p.art.palette = p.art.palette.map((c) => tint(c, hue));
  // The borrowed enemy's move clips (release_<its move>) are renamed to this enemy's first move.
  if (look.anims) for (const step of ['windup', 'release']) {
    const old = Object.keys(look.anims).filter((k) => k.startsWith(step + '_'));
    const clip = old.length ? look.anims[old[0]] : null;
    for (const k of old) delete look.anims[k];
    if (clip && abilities[0]) look.anims[`${step}_${abilities[0].id}`] = clip;
  }
  return look;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(RULES);
  const E = read('enemies');
  const D = read('dungeons');
  for (const id of ids) {
    const rule = RULES[id];
    if (!rule) throw new Error('unknown enemy ' + id);
    const { from, max, look, hue, art, ...rest } = rule;
    const keep = art === 'own' && E[id] ? Object.fromEntries(LOOK_KEYS.filter((k) => k in E[id]).map((k) => [k, E[id][k]])) : null;
    const src = E[look];
    if (!keep && !src) throw new Error(`${id}: no enemy ${look} to borrow a look from`);
    E[id] = { ...rest, flying: false, ...(keep || borrowLook(src, hue, rest.abilities)) };
    D.A.roster = D.A.roster.filter((e) => e.id !== id);
    if (from !== null) D.A.roster.push({ id, from, ...(max !== undefined && { max }) });
  }
  D.A.roster.sort((a, b) => a.from - b.from);
  write('enemies', E);
  write('dungeons', D);
  console.log('added', ids.join(', '));
}
