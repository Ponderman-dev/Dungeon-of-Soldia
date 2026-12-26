// THE OCEAN ENEMIES (user, 2026-12-26: 'themed on the ocean, that would suit Kraken Abyss boss', only floors 120+). Writes
// the rules below into enemies.json and the dungeon roster; looks and clips come from docs/proposals/art-redraw/ocean/
// (made by scripts/art/ocean-draw/ocean-anims.mjs). usage: node scripts/art/add-enemies-ocean.mjs   (safe to run again)
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
const read = (f) => JSON.parse(fs.readFileSync(`src/data/${f}.json`, 'utf8'));
const write = (f, d) => fs.writeFileSync(`src/data/${f}.json`, JSON.stringify(d, null, 2) + '\n');

// HOW OFTEN (user OK'd): 3x a normal enemy from floor 120, 10x in the Kraken's waters (161-179), then 3x again.
export const WEIGHT = [[120, 300], [161, 1000], [181, 300]];

export const RULES = {
  lanternJelly: { name: 'Lantern Jelly', from: 120, tier: 'fodder', xp: 10,
    damageType: 'melee', hitType: 'electric', weak: ['ranged'], resists: ['electric'],
    stats: { health: 130, attack: 5, defense: 0, evasion: 10, attackEfficiency: 110 },
    sting: { chance: 50, apply: [{ status: 'shock', durationMs: 2500 }] } },
  harpooner: { name: 'Drowned Harpooner', from: 120, xp: 30,
    damageType: 'ranged', weak: ['fire'], resists: [],
    stats: { health: 240, attack: 8, defense: 6, attackEfficiency: 80 },
    abilities: [{ id: 'harpoon', name: 'Harpoon', minor: true, color: '#c9d6d2', everyMs: 9000, firstMs: 3500, castMs: 900, recoverMs: 1000, target: 'backHero',
      harpoon: { hitMs: 240, pullMs: 430, gapPx: 80, damageMultiplier: 1.3 } }] },
  reefShark: { name: 'Reef Shark', from: 130, hitLook: 'chop', xp: 34,
    damageType: 'melee', weak: ['electric'], resists: [],
    stats: { health: 330, attack: 9, defense: 6, attackEfficiency: 90 },
    onHit: [{ status: 'bleed', chance: 35, durationMs: 4000, damageMultiplier: 0.25 }],
    bloodScent: { below: 50, attackSpeedPercent: 20 } },
  deepAngler: { name: 'Deep Angler', from: 140, hitLook: 'bite', xp: 34,
    damageType: 'melee', hitType: 'dark', weak: ['ice'], resists: ['dark'],
    stats: { health: 300, attack: 9, defense: 4, resist: 10, attackEfficiency: 85 },
    abilities: [{ id: 'light', name: 'Blinding Light', minor: true, color: '#fff2a8', everyMs: 10000, firstMs: 4000, castMs: 900, recoverMs: 620, target: 'allHeroes',
      apply: [{ status: 'blind', durationMs: 4000, missPercent: 30 }], hunt: { target: 'lowestHero', ms: 5000, biteMultiplier: 1.8 } }] },
  siren: { name: 'Siren', from: 150, xp: 36,
    damageType: 'ice', weak: ['electric'], resists: ['ice'],
    stats: { health: 250, attack: 7, defense: 0, resist: 20, attackEfficiency: 75 },
    abilities: [{ id: 'song', name: 'Siren Song', minor: true, color: '#ff9fd8', everyMs: 12000, firstMs: 4000, castMs: 1500, recoverMs: 620, target: 'randomHero', needsSquad: true,
      apply: [{ status: 'charm', durationMs: 2000 }] }] },
  coralTitan: { name: 'Coral Titan', from: 160, max: 1, tier: 'strong', hitLook: 'thump', xp: 46,
    damageType: 'melee', weak: ['magical'], resists: [],
    stats: { health: 620, attack: 13, defense: 24, attackEfficiency: 65 },
    abilities: [{ id: 'shell', name: 'Shell Up', minor: true, color: '#ff9a7a', everyMs: 13000, firstMs: 5000, castMs: 900, target: 'self',
      shell: { ms: 3000, recoverMs: 700, cutPercent: 75, open: { status: 'mark', durationMs: 4000, damageTakenPercent: 35 } } }] },
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const E = read('enemies'), D = read('dungeons');
  for (const [id, { from, max, ...rest }] of Object.entries(RULES)) {
    const look = JSON.parse(fs.readFileSync(`docs/proposals/art-redraw/ocean/${id}-anims.json`, 'utf8'));
    for (const k of ['id', 'name', 'note', 'abilities', 'tier']) delete look[k];
    E[id] = { ...rest, flying: false, ...look };
    D.A.roster = D.A.roster.filter((e) => e.id !== id);
    D.A.roster.push({ id, from, weight: WEIGHT, ...(max !== undefined && { max }) });
  }
  D.A.roster.sort((a, b) => a.from - b.from);
  write('enemies', E);
  write('dungeons', D);
  console.log('added', Object.keys(RULES).join(', '));
}
