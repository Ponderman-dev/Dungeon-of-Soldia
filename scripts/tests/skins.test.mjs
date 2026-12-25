// Hero skins: the hand is drawn on the weapon, so a weapon moved too far right leaves the hand floating beside the arm
// (user, 2026-12-25: 'Why is the hand is too far?'). It must touch the body, like the plain hero's does.
import fs from 'node:fs';
import { skins } from '../art/skins/draw.mjs';
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass ? '' : ' ' + info}`); };
const HAND = ['0xf2c9a0', '0xefe6cf', '0xc88860']; // skin, bone (Necromage), skin shade
const cells = (p) => p.art.rows.flatMap((r, y) => [...r].flatMap((c, x) => (c === '.' ? [] : [[p.x - p.w / 2 + x, p.y - p.h / 2 + y, p.art.palette[parseInt(c, 36)]]])));
// Empty pixels between the body and the hand (0 or less = touching); null = no bare hand on the weapon.
function handGap({ weapon, body }) {
  const at = weapon.y - weapon.h / 2 + weapon.anchor[1];
  const hand = cells(weapon).filter((c) => HAND.includes(c[2]) && Math.abs(c[1] - at) < 3.5);
  if (!hand.length) return null;
  const top = Math.min(...hand.map((c) => c[1])) - 3, low = Math.max(...hand.map((c) => c[1])) + 3;
  const edge = Math.max(...cells(body).filter((c) => c[1] >= top && c[1] <= low).map((c) => c[0] + 1));
  return Math.min(...hand.map((c) => c[0])) - edge;
}
const heroes = JSON.parse(fs.readFileSync(new URL('../../src/data/heroes.json', import.meta.url), 'utf8'));
const looks = JSON.parse(fs.readFileSync(new URL('../../src/data/shop.json', import.meta.url), 'utf8')).looks.filter((l) => l.parts && l.parts.weapon && l.parts.body);
for (const s of [...heroes, ...skins, ...looks]) { const g = handGap(s.parts); if (g !== null) ok(`${s.id}: the hand touches the body`, g <= 0, `gap ${g}`); }
ok('...and the check does see hands', heroes.filter((h) => handGap(h.parts) !== null).length > 5);
if (bad) process.exit(1);
