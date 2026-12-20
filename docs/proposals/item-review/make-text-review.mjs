// Builds the ITEM TEXT REVIEW (session 77, user: 'review all the tool tips', in the style of Diablo / Last Epoch:
// '20% to chill on hit, 30% ice damage'): every item with its real framed icon, the text it has now, the proposed text
// (text-proposals.json: d = short lines joined by \n, x = details for the item list / hero screen, p = the per stack line), and Use new / Keep old / Edit. Picks are saved
// in the item review page's database: collection `text1`, doc id = item id: { pick: 'new'|'old'|'edit', d, p, note,
// name, updatedAt }. Publish to the item review page (https://claude.ai/artifact/S7cbuLJoStsdi5hpg2SBef).
// node docs/proposals/item-review/make-text-review.mjs <out.html>
import fs from 'fs';
import { framedIconPixels } from '../../../src/systems/itemIcons.js';

const read = (f) => JSON.parse(fs.readFileSync(new URL(`../../../src/data/${f}`, import.meta.url)));
const items = read('items.json');
const icons = read('itemIcons.json');
const rarities = read('rarities.json');
const itemTypes = read('itemTypes.json');
const PROP = JSON.parse(fs.readFileSync(new URL('./text-proposals.json', import.meta.url), 'utf8'));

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

const ORDER = ['common', 'rare', 'epic', 'legendary'];
const list = Object.entries(items)
  .filter(([, it]) => it.kind !== 'potion')
  .map(([id, it]) => ({
    id, name: it.name, rarity: it.rarity, type: (itemTypes[it.type] && itemTypes[it.type].label) || it.type || '',
    od: it.description || '', op: it.perStack || '', nd: (PROP[id] && PROP[id].d) || it.description || '', np: (PROP[id] && PROP[id].p) || it.perStack || '', nx: (PROP[id] && PROP[id].x) || '',
    icon: packGrid(framedIconPixels(icons[id], rarities[it.rarity] && rarities[it.rarity].frame)),
  }))
  .sort((a, b) => ORDER.indexOf(a.rarity) - ORDER.indexOf(b.rarity) || a.name.localeCompare(b.name));
const rar = Object.fromEntries(ORDER.map((r) => [r, { label: rarities[r].label, color: '#' + Number(rarities[r].color).toString(16).padStart(6, '0') }]));
const template = fs.readFileSync(new URL('./text-template.html', import.meta.url), 'utf8');
// The coloured words (session 77): the game's own rules (src/data/textColors.json + src/systems/textColors.js).
const colors = read('textColors.json');
const colorFn = fs.readFileSync(new URL('../../../src/systems/textColors.js', import.meta.url), 'utf8').replace('export function', 'function');
const data = JSON.stringify({ items: list, rarities: rar, colors }).replaceAll('</', '<\\/');
fs.writeFileSync(process.argv[2] || 'item-text-review.html', template.replace('/*DATA*/null', () => data).replace('/*COLORFN*/', () => colorFn.replaceAll('</', '<\\/')));
console.log(`wrote ${process.argv[2]}: ${list.length} items`);
