// draws icon options from letter maps: adds the 1px outline and centres in 16x16
import fs from 'fs';
export const PAL = {
  r:'c8361e', o:'ff7a3d', y:'ffd04d', w:'fff6d0',
  b:'2f6fd0', c:'7fd8ff', i:'c8f2ff', W:'ffffff', B:'1f4a96',
  p:'4a2470', v:'8a4fd0', l:'c9a0ff', n:'24142e',
  e:'ffe94d', E:'fffbd0',
  g:'4a4e5e', s:'8c909c', S:'c8ccd6', G:'2e2e3a',
  t:'6a6478', T:'9a94a8', u:'4a4458',
  R:'d0413a', D:'8a2420', q:'3b6fd0', Q:'7fb0ff',
  a:'d4a030', A:'ffe08a', d:'8a6020',
};
export function build(map) {
  const h = map.length, w = map[0].length;
  map.forEach((r, i) => { if (r.length !== w) throw new Error(`row ${i} is ${r.length} not ${w}: ${r}`); });
  const at = (x, y) => (map[y] && map[y][x] && map[y][x] !== '.' ? map[y][x] : null);
  const px = [];
  for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
    const ch = at(x, y);
    if (ch) { if (!PAL[ch]) throw new Error('no colour ' + ch); px.push([x, y, PAL[ch]]); }
    else if (at(x + 1, y) || at(x - 1, y) || at(x, y + 1) || at(x, y - 1)) px.push([x, y, '1a1020']);
  }
  const xs = px.map((p) => p[0]), ys = px.map((p) => p[1]);
  const W = Math.max(...xs) - Math.min(...xs) + 1, H = Math.max(...ys) - Math.min(...ys) + 1;
  if (W > 16 || H > 16) throw new Error('too big ' + W + 'x' + H);
  const ox = Math.floor((16 - W) / 2) - Math.min(...xs), oy = Math.floor((16 - H) / 2) - Math.min(...ys);
  const palette = ['0x1a1020'], rows = Array.from({ length: 16 }, () => Array(16).fill('.'));
  const D = '0123456789abcdefghijklmnopqrstuvwxyz';
  for (const [x, y, c] of px) { let k = palette.indexOf('0x' + c); if (k < 0) { palette.push('0x' + c); k = palette.length - 1; } rows[y + oy][x + ox] = D[k]; }
  return { palette, rows: rows.map((r) => r.join('')) };
}
