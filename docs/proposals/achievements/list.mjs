// THE NEW ACHIEVEMENTS LIST (draft, round 2). Row: [id, name, text, rank 0 bronze / 1 silver / 2 gold, art, tag]. Numbers checked with
// scripts/dev/achievement-pace.mjs. tag: 'was' = in the game today, 'num' = in the game today but its number changes, 'later' = its boss is
// not in the game yet, none = new. Everything asked here is already counted by the game. Groups of 4 = full shelves.
const HEROES = [['Knight', 0], ['Rogue', 0], ['Archer', 0], ['Berserker', 1], ['Mage', 1], ['Cleric', 1], ['Samurai', 1], ['Warden', 1], ['Alchemist', 1], ['Necromancer', 1]];
const RAW = [
  ['Bosses', [
    ['grukk', 'Grukk', 'Beat Grukk, floor 20', 0, 'boss:grukk', 'was'], ['brood_mother', 'Brood', 'Beat the Brood Mother, floor 40', 0, 'boss:brood_mother', 'was'], ['frost_warden', 'Warden', 'Beat the Frost Warden, floor 60', 0, 'boss:frost_warden', 'was'], ['bandits', 'Bandits', 'Beat Rask and Vesh, floor 80', 1, 'boss:bandits', 'was'],
    ['morthul', 'Morthul', 'Beat Morthul, floor 100', 1, 'boss:morthul', 'was'], ['ignatius', 'Ignatius', 'Beat Ignatius, floor 120', 1, 'boss:ignatius'], ['sela', 'Sela', 'Beat Sela, floor 140', 2, 'boss:sela'], ['vharox', 'Vharox', 'Beat Vharox, floor 160', 2, 'boss:vharox'],
    ['kraken', 'Kraken', 'Beat the Abyss Kraken, floor 180', 2, 'boss:kraken', 'later'], ['first_hero', '1st Hero', 'Beat the First Hero, floor 200', 2, 'boss:first_hero', 'later'], ['first_boss', '1st boss', 'Beat any boss', 0, 'broken_crown', 'was'], ['bosses_50', 'Kingslayer', 'Beat 50 bosses', 2, 'kingslayer']]],
  ['The way down', [
    ['floor_10', 'Floor 10', 'Reach floor 10', 0, 'torch', 'was'], ['floor_25', 'Floor 25', 'Reach floor 25', 0, 'lantern', 'was'], ['floor_50', 'Floor 50', 'Reach floor 50', 0, 'gate', 'was'], ['floor_75', 'Floor 75', 'Reach floor 75', 1, 'keys'],
    ['floor_100', 'Floor 100', 'Reach floor 100', 1, 'stairs', 'was'], ['floor_125', 'Floor 125', 'Reach floor 125', 1, 'map'], ['floor_150', 'Floor 150', 'Reach floor 150', 2, 'compass'], ['floor_175', 'Floor 175', 'Reach floor 175', 2, 'crystal']]],
  ['Fighting', [
    ['kills_1000', 'Slayer', 'Defeat 1 000 enemies', 0, 'swords', 'was'], ['kills_10000', 'Butcher', 'Defeat 10 000 enemies', 1, 'skull_axes', 'was'], ['kills_25000', 'Reaper', 'Defeat 25 000 enemies', 2, 'scythe'], ['spree', 'Spree', 'One hero beats 300 enemies in a run', 1, 'daggers'],
    ['elites_50', 'Hunter', 'Beat 50 elites', 0, 'horned_helm'], ['elites_500', 'Headhunter', 'Beat 500 elites', 2, 'beast_skull'], ['controls_1000', 'Lockdown', 'Stun or freeze enemies 1 000 times', 1, 'ice_block'], ['heavy_hitter', 'Hitter', 'One hero deals 500 000 damage in a run', 2, 'hammer', 'num']]],
  ['Hunting', [
    ['hunt_slime', 'Slimes', 'Beat 500 Slimes', 0, 'enemy:slime'], ['hunt_goblin', 'Goblins', 'Beat 400 goblins of any kind', 0, 'enemy:goblin'], ['hunt_spider', 'Spiders', 'Beat 200 Giant Spiders', 0, 'enemy:spider'], ['hunt_skeleton', 'Skeletons', 'Beat 500 skeletons of any kind', 1, 'enemy:risen_skeleton'],
    ['hunt_ghost', 'Ghosts', 'Beat 150 Ghosts or Banshees', 1, 'enemy:ghost'], ['hunt_golem', 'Golems', 'Beat 40 Stone Golems', 1, 'enemy:golem'], ['hunt_wyvern', 'Wyverns', 'Beat 150 wyverns, small or big', 2, 'enemy:wyvernWhelp'], ['mimics_10', 'Bite back', 'Beat 10 Mimics', 1, 'enemy:mimic']]],
  ['Treasure', [
    ['items_500', 'Finder', 'Find 500 items', 0, 'sack', 'was'], ['items_2500', 'Collector', 'Find 2 500 items', 2, 'backpack'], ['legendary', 'Legend', 'Hold a legendary item', 0, 'sword_stone', 'was'], ['legendary_7', 'Mythic', 'Hold 7 different legendaries in one run', 2, 'star_crown'],
    ['hoarder', 'Hoarder', '40 kinds of items in one run', 1, 'chest', 'num'], ['copycat', 'Copycat', 'Hold 8 copies of the same item', 1, 'rings'], ['packed', 'Packed', 'Hold 100 items in one run', 1, 'crate'], ['item_book', 'Item book', 'Find 100 different items', 2, 'item_book']]],
  ['Heroes', [['all_heroes', 'Roster', 'Unlock every hero', 1, 'roster', 'was'], ['together', 'United', 'All 3 heroes reach floor 20', 0, 'trio', 'was'],
    ...HEROES.map(([h, r]) => ['hero_' + h.toLowerCase(), h, `Reach floor 50 with the ${h}`, r, 'hero:' + h.toLowerCase()])]],
  ['Great runs', [
    ['together_60', 'Camp', 'All 3 heroes reach floor 60', 1, 'campfire'], ['boss_rush', 'Boss rush', 'Beat 5 bosses in one run', 2, 'totem'], ['quick_kill', 'Quick work', 'Beat a boss in under 10 seconds', 1, 'wing_boot'], ['last_stand', 'Last stand', 'Beat a boss with only one hero left', 1, 'torn_flag'],
    ['medic', 'Medic', 'One hero heals 5 000 in a run', 2, 'heart_flask', 'num'], ['wall', 'The wall', 'One hero takes 5 000 damage in a run', 1, 'tower_shield'], ['horde', 'Horde', 'Defeat 800 enemies in one run', 2, 'skull_heap'], ['oops', 'Oops', 'Lose the whole squad before floor 5', 0, 'snapped_sword']]],
  ['Never give up', [
    ['runs_25', 'Regular', 'Play 25 runs', 0, 'old_boot', 'was'], ['runs_100', 'Devoted', 'Play 100 runs', 2, 'tent'], ['play_10h', 'Time flies', 'Play for 10 hours', 1, 'hourglass'], ['floors_2500', 'Wanderer', 'Clear 2 500 floors in all', 2, 'signpost'],
    ['fountains_25', 'Rested', 'Rest at 25 fountains', 0, 'fountain'], ['bestiary', 'Bestiary', 'Meet 40 kinds of enemies', 1, 'bestiary'], ['skins_5', 'Dressed up', 'Earn 5 skins', 1, 'cape_stand'], ['deaths_100', 'Fallen', 'Lose 100 heroes', 0, 'gravestone']]],
];
export const GROUPS = RAW.map(([name, rows]) => ({ name, list: rows.map(([id, n, text, rank, art, tag = '']) => ({ id, name: n, text, rank, art, tag })) }));
export const LIST = GROUPS.flatMap((g) => g.list);
