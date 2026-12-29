// Ignatius's SLAG BOMB (enemies.json slag_bomb): a lump of cooling iron with glowing cracks; the cracks beat hot and cold.
// node scripts/art/boss-draw/slag-bomb.mjs   (writes the parts and the idle clip into enemies.json)
import fs from 'node:fs';
const FILE = new URL('../../../src/data/enemies.json', import.meta.url), data = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const palette = ['0x5e4c56', '0x826c74', '0xa8929a', '0xc8403a', '0xf07850', '0xf2b63c', '0xffe880']; // edge, iron, lit iron, embers -> white-hot
const lump = [
  '......000......',
  '....0022110....',
  '...022211410...',
  '..0221114541.0.'.replace('1.0.', '110.'),
  '..021134541110.',
  '.02111455411410',
  '.01113465414510',
  '011345565545310',
  '014554346654110',
  '014311114565410',
  '.01111011345410',
  '.00111000114100',
  '...000...0000..',
];
const heat = (map) => lump.map((r) => [...r].map((c) => map[c] ?? c).join(''));
data.slag_bomb.parts = { lump: { x: 0, y: -6.5, w: 15, h: 13, art: { palette, rows: lump }, anchor: [7.5, 13], frames: [heat({ 3: '4', 4: '5', 5: '6' }), heat({ 4: '3', 5: '4', 6: '5' })] } };
const beat = [];
for (let i = 0; i <= 4; i++) beat.push({ t: i * 180, v: [0, 1, 0, 2, 0][i], ease: 'hold' });
data.slag_bomb.anims = { idle: { length: 720, tracks: { lump: { frame: beat } } } };
data.slag_bomb.height = 13;
fs.writeFileSync(FILE, JSON.stringify(data, null, 2) + '\n');
if (lump.some((r) => r.length !== 15)) throw new Error('row width ' + lump.map((r) => r.length));
