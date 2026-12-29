// The skins in SETS (user, 2026-12-28: "let's categories each skin into sets"). Every skin of draw.mjs is in exactly one set.
// Shown on the review page; NOT in the game yet (names, grouping and price kind wait for the user's yes, then this moves to shop.json).
// kind: 'free' | 'earned' | 'bought' | 'seeker' (earned = the big prize for playing a hero a lot; never sold)
export const SETS = [
  { id: 'adventurers', name: 'Adventurers', kind: 'free', about: 'The classic dungeon crew: a second outfit for every hero.',
    skins: ['free_knight_a', 'free_rogue_a', 'free_mage_a', 'free_berserker_c', 'free_archer_c', 'free_samurai_b', 'free_cleric_c', 'free_necromage_c', 'free_warden_c', 'free_alchemist_c'] },
  { id: 'wanderers', name: 'Wanderers', kind: 'free', about: 'Travellers from far away: the road, the desert, the frozen north.',
    skins: ['free_knight_b', 'free_rogue_b', 'free_mage_b', 'free_berserker_d', 'free_archer_d', 'free_samurai_c', 'free_cleric_d', 'free_necromage_d', 'free_warden_d', 'free_alchemist_d'] },
  { id: 'champions', name: 'Champions', kind: 'earned', about: 'The basic look, upgraded: the same ten heroes with the gear of a champion. Beat Morthul with that hero to earn it. Never sold.',
    skins: ['champion_knight', 'champion_rogue', 'champion_mage', 'champion_berserker', 'champion_archer', 'champion_samurai', 'champion_cleric', 'champion_necromage', 'champion_warden', 'champion_alchemist'] },
  { id: 'beast_hunters', name: 'Beast Hunters', kind: 'bought', about: 'Two for every hero: full armour with an animal helmet, like the Lion and Wolf Knights.',
    skins: ['lion_knight', 'wolf_knight', 'fox_duelist', 'raven_rogue', 'owl_magus', 'cobra_magus', 'bull_berserker', 'boar_berserker', 'lynx_archer', 'stag_archer', 'tiger_ronin', 'panther_ronin', 'swan_cleric', 'ram_cleric', 'bat_cultist', 'goat_cultist', 'rhino_warden', 'gorilla_warden', 'spider_alchemist', 'centipede_alchemist'] },
  { id: 'beastfolk', name: 'Beastfolk', kind: 'bought', about: 'The hero IS the animal.',
    skins: ['turtle_knight', 'raccoon_rogue', 'owl_mage', 'shark_berserker', 'hare_archer', 'tiger_samurai', 'moth_cleric', 'bat_necromage', 'elephant_warden', 'octopus_alchemist'] },
  { id: 'storybook', name: 'Storybook', kind: 'bought', about: 'Strange ones out of old tales: a dragon, a sly fox, a mushroom, a pumpkin, a troll, the Snow Queen.',
    skins: ['dragon_knight', 'fox_rogue', 'mushroom_mage', 'pumpkin_necromage', 'diver_warden', 'troll_berserker', 'scarecrow_archer', 'oni_ronin', 'snow_cleric', 'hatter_alchemist'] },
  { id: 'genesis', name: 'Genesis', kind: 'seeker', about: 'Only for Seeker owners, in the metal of the Genesis Token.',
    skins: ['genesis_knight', 'genesis_rogue', 'genesis_mage', 'genesis_berserker', 'genesis_archer', 'genesis_samurai', 'genesis_cleric', 'genesis_necromage', 'genesis_warden', 'genesis_alchemist'] },
];
