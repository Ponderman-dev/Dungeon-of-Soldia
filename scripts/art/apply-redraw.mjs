// Puts the picked new art (docs/proposals/art-redraw/*-parts.json) into the game data, one group at a time.
// usage: node scripts/art/apply-redraw.mjs heroes|minions|enemies|bosses
// Per character: new parts replace the old pictures (an old part keeps its other fields), old parts the new art
// lacks are dropped, `height` = the new top. Clips (`anims`) are untouched.
// BOSSES: the Frost Warden needs his bare body + new plates in bossFx.js (see the handoff) before this group is run.
import fs from 'node:fs';

const A = new URL('../../docs/proposals/art-redraw/', import.meta.url);
const D = new URL('../../src/data/', import.meta.url);
const read = (base, name) => JSON.parse(fs.readFileSync(new URL(name, base), 'utf8'));
const BOSS = { GRUKK: 'grukk', 'BROOD MOTHER': 'brood_mother', 'FROST WARDEN': 'frost_warden', RASK: 'rask', VESH: 'vesh',
  MORTHUL: 'morthul', IGNATIUS: 'ignatius', SELA: 'sela', VHAROX: 'vharox' };

function merge(def, parts) {
  for (const k of Object.keys(def.parts)) if (!parts[k]) delete def.parts[k];
  for (const [k, p] of Object.entries(parts)) def.parts[k] = { ...(def.parts[k] || {}), ...p };
  def.height = Math.round(-Math.min(...Object.values(parts).map((p) => p.y - p.h / 2)));
}
function edit(file, fn) {
  const data = read(D, file);
  fn(data);
  fs.writeFileSync(new URL(file, D), JSON.stringify(data, null, 2) + '\n');
}

const group = process.argv[2];
if (group === 'heroes') {
  const art = read(A, 'cohesion-parts.json');
  edit('heroes.json', (list) => list.forEach((h) => merge(h, art[h.id])));
} else if (group === 'minions') {
  const art = read(A, 'minions-final-parts.json');
  edit('minions.json', (d) => Object.entries(art).forEach(([id, parts]) => merge(d[id], parts)));
} else if (group === 'enemies') {
  const art = read(A, 'enemies-shaded-parts.json');
  edit('enemies.json', (d) => Object.entries(art).forEach(([id, parts]) => merge(d[id], parts)));
} else if (group === 'bosses') {
  const art = read(A, 'bosses-final-parts.json');
  edit('enemies.json', (d) => {
    Object.entries(art).forEach(([name, parts]) => merge(d[BOSS[name]], parts));
    delete d.brood_mother.drawScale;
  });
} else {
  console.log('usage: node scripts/art/apply-redraw.mjs heroes|minions|enemies|bosses');
  process.exit(1);
}
console.log('applied:', group);
