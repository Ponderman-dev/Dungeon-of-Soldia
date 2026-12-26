// THE NEW ACHIEVEMENTS LIST (draft, round 1). text = what the player must do. `was` = already in the game today; everything else is new.
// `later` = its boss is not in the game yet. `track` = needs a small new rule in systems/achievements.js (all the counters exist already).
const boss = (id, name, text, o = {}) => ({ id, name, text, ...o }), HEROES = ['Knight', 'Rogue', 'Archer', 'Berserker', 'Mage', 'Cleric', 'Samurai', 'Warden', 'Alchemist', 'Necromancer'];
export const GROUPS = [
  { name: 'Bosses', list: [
    boss('grukk', 'Grukk', 'Beat Grukk, floor 20', { was: 1 }), boss('brood_mother', 'Brood', 'Beat the Brood Mother, floor 40', { was: 1 }), boss('frost_warden', 'Warden', 'Beat the Frost Warden, floor 60', { was: 1 }),
    boss('bandits', 'Bandits', 'Beat Rask and Vesh, floor 80', { was: 1 }), boss('morthul', 'Morthul', 'Beat Morthul, floor 100', { was: 1 }), boss('ignatius', 'Ignatius', 'Beat Ignatius, floor 120'),
    boss('sela', 'Sela', 'Beat Sela, floor 140'), boss('vharox', 'Vharox', 'Beat Vharox, floor 160'), boss('kraken', 'Kraken', 'Beat the Abyss Kraken, floor 180', { later: 1 }), boss('first_hero', '1st Hero', 'Beat the First Hero, floor 200', { later: 1 })] },
  { name: 'The way down', list: [10, 25, 50, 75, 100, 150].map((n) => boss('floor_' + n, 'Floor ' + n, `Reach floor ${n}`, [10, 25, 50, 100].includes(n) ? { was: 1 } : {})) },
  { name: 'Fighting', list: [
    boss('kills_1000', 'Slayer', 'Defeat 1 000 enemies', { was: 1 }), boss('kills_10000', 'Butcher', 'Defeat 10 000 enemies', { was: 1 }), boss('kills_50000', 'Reaper', 'Defeat 50 000 enemies'),
    boss('elites_50', 'Hunter', 'Beat 50 elites', { track: 1 }), boss('elites_500', 'Headhunter', 'Beat 500 elites', { track: 1 }), boss('controls_1000', 'Lockdown', 'Stun or freeze enemies 1 000 times', { track: 1 }),
    boss('first_boss', '1st boss', 'Beat any boss', { was: 1 }), boss('bosses_50', 'Kingslayer', 'Beat 50 bosses'), boss('heavy_hitter', 'Hitter', 'One hero deals 50 000 damage in a run', { was: 1 })] },
  { name: 'Treasure', list: [
    boss('items_500', 'Finder', 'Find 500 items', { was: 1 }), boss('items_2500', 'Collector', 'Find 2 500 items'), boss('legendary', 'Legend', 'Hold a legendary item', { was: 1 }),
    boss('legendary_3', 'Mythic', 'Hold 3 different legendaries in one run', { track: 1 }), boss('hoarder', 'Hoarder', '10 kinds of items in one run', { was: 1 }), boss('mimics_10', 'Bite back', 'Beat 10 Mimics', { track: 1 })] },
  { name: 'Heroes', list: [
    boss('all_heroes', 'Roster', 'Unlock every hero', { was: 1 }), boss('together', 'United', 'All 3 heroes reach floor 20', { was: 1 }), ...HEROES.map((h) => boss('hero_' + h.toLowerCase(), h, `Reach floor 50 with the ${h}`, { track: 1 }))] },
  { name: 'Great runs', list: [
    boss('medic', 'Medic', 'One hero heals 20 000 in a run', { was: 1 }), boss('boss_rush', 'Boss rush', 'Beat 5 bosses in one run', { track: 1 }), boss('quick_kill', 'Quick work', 'Beat a boss in under 30 seconds', { track: 1 }),
    boss('last_stand', 'Last stand', 'Beat a boss with only one hero left', { track: 1 }), boss('fountains_25', 'Well rested', 'Rest at 25 fountains', { track: 1 }), boss('runs_25', 'Regular', 'Play 25 runs', { was: 1 }), boss('runs_100', 'Devoted', 'Play 100 runs')] },
];
const all = GROUPS.flatMap((g) => g.list);
export const COUNT = { all: all.length, was: all.filter((a) => a.was).length };
