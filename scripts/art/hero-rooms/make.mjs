// node scripts/art/hero-rooms/make.mjs [hero ...]  ->  src/assets/scenes/<hero>.png (98 x 124, shown 4x)
import { fileURLToPath } from 'node:url';
const all = ['mage', 'knight'], want = process.argv.slice(2);
for (const h of want.length ? want : all) { (await import(`./${h}.mjs`)).default(fileURLToPath(new URL(`../../../src/assets/scenes/${h}.png`, import.meta.url))); console.log('made', h); }
