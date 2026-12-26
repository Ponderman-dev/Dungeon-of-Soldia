// Reads a LONG run share code (copied from the game before 2026-12-26, when COPY was taken out). Usage: node scripts/read-run.mjs '<code>'
import fs from 'node:fs';
import { readRun } from '../src/systems/runShare.js';
import { clockText } from '../src/systems/runStats.js';
const data = (f) => JSON.parse(fs.readFileSync(new URL(`../src/data/${f}.json`, import.meta.url)));
const heroes = Object.fromEntries(data('heroes').map((h) => [h.id, h])), items = data('items'), enemies = data('enemies');
const name = (id) => (heroes[id] || items[id] || enemies[id] || {}).name || id;
const r = readRun(process.argv.slice(2).join(''), [...Object.keys(heroes), ...Object.keys(items), ...Object.keys(enemies)]);
if (!r.ok) {
  console.log(`${r.code || 'No code'}: ${r.why}`);
  process.exit(1);
}
const total = r.heroes.reduce((n, h) => n + h.damage, 0) || 1;
console.log(`${r.code}  (game ${r.version})\nFloor ${r.floor}, ${r.kills} kills, ${clockText(r.ms)}`);
for (const h of r.heroes) {
  console.log(`\n${name(h.id)}: fell on floor ${h.fellFloor}${h.killer ? ` to ${name(h.killer)}` : ''}`);
  console.log(`  damage ${h.damage} (${Math.round((h.damage / total) * 100)}%), healing ${h.healing}, taken ${h.taken}, kills ${h.kills}`);
  console.log(`  items: ${h.items.map((i) => name(i.id) + (i.copies > 1 ? ` x${i.copies}` : '')).join(', ') || 'none'}`);
}
console.log(`\nBosses: ${r.bosses.map((b) => `${name(b.id)} (floor ${b.floor}, ${clockText(b.ms)})`).join(', ') || 'none'}`);
