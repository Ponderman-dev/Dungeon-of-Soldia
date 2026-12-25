// Builds the ITEM LIST page: every item in the game (items.json) with its real framed icon (drawn like the game:
// systems/itemIcons.js), rarity, type, text and what an extra copy adds. Search + rarity/type filters. No database.
// node docs/proposals/item-list/make-item-list.mjs <out.html>
import fs from 'fs';
import { framedIconPixels } from '../../../src/systems/itemIcons.js';

const read = (f) => JSON.parse(fs.readFileSync(new URL(`../../../src/data/${f}`, import.meta.url)));
const items = read('items.json');
const icons = read('itemIcons.json');
const rarities = read('rarities.json');
const pkg = JSON.parse(fs.readFileSync(new URL('../../../package.json', import.meta.url)));

const LETTERS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
function packGrid(grid) {
  const pal = [];
  const rows = grid.map((row) => row.map((c) => {
    if (c === null) return '.';
    const hex = '#' + c.toString(16).padStart(6, '0');
    let i = pal.indexOf(hex);
    if (i < 0) { pal.push(hex); i = pal.length - 1; }
    return LETTERS[i];
  }).join(''));
  return { p: pal, r: rows };
}

const ORDER = ['common', 'rare', 'epic', 'legendary', 'potion'];
const TYPES = { stat: 'Stats', onhit: 'On hit', special: 'Special', skill: 'Skill', minion: 'Minion', squad: 'Squad', potion: 'Potion' };
const list = Object.entries(items).map(([id, it]) => ({
  id, n: it.name, r: it.rarity, t: it.type || 'special', d: [it.description, it.details, it.warning].filter(Boolean).join('\n'), s: it.perStack || '',
  i: icons[id] ? packGrid(framedIconPixels(icons[id], rarities[it.rarity] && rarities[it.rarity].frame)) : null,
})).sort((a, b) => ORDER.indexOf(a.r) - ORDER.indexOf(b.r) || a.n.localeCompare(b.n));
const rar = Object.fromEntries(ORDER.map((r) => [r, { l: rarities[r].label, c: '#' + Number(rarities[r].color).toString(16).padStart(6, '0') }]));

const tpl = fs.readFileSync(new URL('./template.html', import.meta.url), 'utf8');
const data = JSON.stringify({ items: list, rar, types: TYPES, version: pkg.version, date: new Date().toISOString().slice(0, 10) }).replaceAll('</', '<\\/');
fs.writeFileSync(process.argv[2] || 'item-list.html', tpl.replace('/*DATA*/null', () => data));
console.log(`wrote ${process.argv[2]}: ${list.length} items`);
