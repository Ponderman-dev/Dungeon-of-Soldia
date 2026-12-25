// Hero ids that were renamed (no Phaser). Saves, run codes and Studio designs made before the rename still hold the
// old id: `heroId(id)` gives today's id, so nobody loses a hero, its records or its looks.
export const OLD_HERO_IDS = { bard: 'warden' }; // the Bard became the Warden (renamed 2026-12-25)
export const heroId = (id) => (Object.hasOwn(OLD_HERO_IDS, id) ? OLD_HERO_IDS[id] : id);
