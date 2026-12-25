// EVERY SKELETON GETS MORTHUL'S BONE OUTLINE (user, 2026-12-25: 'I feel we can follow that for every skeleton instead'):
// the cold slate edge 5a6078 of bone parts -> his warm brown 7a4e2e. Only bone: on swords the slate is the blade's shade.
// Usage: node scripts/art/bone-edge.mjs   (safe to run again)
import fs from 'node:fs';
const PARTS = {
  enemies: { risen_skeleton: ['body', 'head'], skeletonArcher: ['body', 'head'], boneRat: ['tail', 'body'], rimeArcher: ['body', 'weapon'], doomHerald: ['body', 'head', 'weapon'] },
  minions: { skeleton: ['body', 'head'], skeleton_warrior: ['body', 'head'] },
};
for (const [file, list] of Object.entries(PARTS)) {
  const url = new URL(`../../src/data/${file}.json`, import.meta.url), raw = fs.readFileSync(url, 'utf8'), D = JSON.parse(raw);
  const end = raw.endsWith('\n') ? '\n' : '';
  if (JSON.stringify(D, null, 2) + end !== raw) throw new Error(`${file}.json: saving would change its layout`);
  for (const [id, parts] of Object.entries(list)) for (const p of parts) {
    const art = D[id].parts[p].art;
    art.palette = art.palette.map((q) => (q === '0x5a6078' ? '0x7a4e2e' : q));
  }
  fs.writeFileSync(url, JSON.stringify(D, null, 2) + end);
}
