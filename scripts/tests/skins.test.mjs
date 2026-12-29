// Hero skins: the hand is drawn on the weapon, so a weapon moved too far right leaves the hand floating beside the arm
// (user, 2026-12-25: 'Why is the hand is too far?'). It must touch the body, like the plain hero's does.
import fs from 'node:fs';
import { skins } from '../art/skins/draw.mjs';
import { SETS } from '../art/skins/sets.mjs';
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
// ONE right hand (user: 'looks like the right hands have two hands'): the body must end in a sleeve beside the weapon's hand,
// and the fist must be one piece, never skin on both sides of a one or two pixel handle.
function twoHands({ weapon, body }) {
  const at = weapon.y - weapon.h / 2 + weapon.anchor[1], near = (c) => HAND.includes(c[2]) && Math.abs(c[1] - at) < 3.5;
  const hand = cells(weapon).filter(near);
  if (!hand.length) return '';
  for (const c of hand) for (const gap of [2, 3]) {
    const row = cells(weapon).filter((k) => k[1] === c[1] && k[0] > c[0] && k[0] < c[0] + gap);
    if (row.length === gap - 1 && row.every((k) => !HAND.includes(k[2])) && !cells(weapon).some((k) => k[1] === c[1] && k[0] === c[0] - 1 && near(k)) && hand.some((k) => k[1] === c[1] && k[0] === c[0] + gap)) return 'fist split by the handle';
  }
  const lines = new Map(); for (const c of cells(body)) if (Math.abs(c[1] - at) < 6 && (!lines.has(c[1]) || lines.get(c[1])[0] < c[0])) lines.set(c[1], c);
  return [...lines.values()].some((c) => c[0] >= 3 && c[2] !== '0xefe6cf' && HAND.includes(c[2])) ? 'a second hand on the body' : '';
}
const heroes = JSON.parse(fs.readFileSync(new URL('../../src/data/heroes.json', import.meta.url), 'utf8'));
const looks = JSON.parse(fs.readFileSync(new URL('../../src/data/shop.json', import.meta.url), 'utf8')).looks.filter((l) => l.parts && l.parts.weapon && l.parts.body);
for (const s of [...heroes, ...skins, ...looks]) { const g = handGap(s.parts); if (g !== null) { const two = twoHands(s.parts); ok(`${s.id}: the hand touches the body`, g <= 0, `gap ${g}`); ok(`${s.id}: one right hand`, !two, two); } }
ok('...and the check does see hands', heroes.filter((h) => handGap(h.parts) !== null).length > 5);
// User: 'some of these skin have the same body': a hero's two Beast Hunters must be two drawings, not one body in other colours.
// Compared: the filled cells and the borders between colours (the colours themselves don't count).
function drawing({ rows }, left) {
  const m = new Set();
  rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === '.') return; const at = `${x + left},${y}`; m.add(at); if (r[x + 1] !== c) m.add(`r${at}`); if (rows[y + 1]?.[x] !== c) m.add(`d${at}`); }));
  return m;
}
function sameBody(a, b) {
  const [p, q] = [a, b].map((s) => drawing(s.parts.body.art, Math.round(s.parts.body.x - s.parts.body.w / 2)));
  const both = [...p].filter((k) => q.has(k)).length;
  return both / (p.size + q.size - both);
}
const hunters = SETS.find((s) => s.id === 'beast_hunters').skins.map((id) => skins.find((s) => s.id === id));
for (const a of hunters) for (const b of hunters) if (a.id < b.id && a.hero === b.hero) { const n = Math.round(sameBody(a, b) * 100); ok(`${a.id} and ${b.id}: not the same body`, n < 80, `${n}% the same`); }
ok('...and the check does see a copy', sameBody(hunters[0], hunters[0]) === 1);
if (bad) process.exit(1);
