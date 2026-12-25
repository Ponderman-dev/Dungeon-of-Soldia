// Vharox's own moves in the BLOCKY version (about 8 pictures a second), to compare with the smooth ones on the review page.
// Usage: node scripts/art/boss-draw/vharox-blocky.mjs   -> docs/proposals/art-redraw/vharox-upgrade/vharox-blocky.json
import fs from 'node:fs';
import { build } from '../anim-kit.mjs';
import { vharox } from './vharox-anims.mjs';

const { parts, anims } = vharox(null, 120);
const out = Object.fromEntries(Object.entries(anims).map(([id, c]) => {
  const clip = build(parts, c);
  for (const T of Object.values(clip.tracks)) for (const [prop, keys] of Object.entries(T)) T[prop] = keys.filter((k, i) => !i || k.v !== keys[i - 1].v); // held: the same again says nothing
  return [id, clip];
}));
fs.writeFileSync(new URL('../../../docs/proposals/art-redraw/vharox-upgrade/vharox-blocky.json', import.meta.url), JSON.stringify({ vharox: out }));
