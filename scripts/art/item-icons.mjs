// ITEM ICON STYLE v2: builds the item icons from their letter maps (scripts/art/item-icon-maps.json) and writes them
// into src/data/itemIcons.json (same { palette, rows } 16x16 format as before, so the game code is unchanged).
// By hand: each part's colour + one small highlight. By rule, the same on every icon:
//   shadow  = the drawing's rim pixels that face down-right (away from the light): exactly ONE pixel thick, unbroken;
//   outline = every empty pixel directly left / right / above / below the drawing: exactly ONE pixel thick;
//   centre  = the finished icon is moved to the exact middle; an odd width or height stops the build.
// Usage: node scripts/art/item-icons.mjs          (writes every mapped icon; unmapped items keep their old icon)
//        node scripts/art/item-icons.mjs --check  (writes nothing, fails if itemIcons.json is out of date)
import fs from 'node:fs';

const file = (f) => new URL(f, import.meta.url);
export const style = JSON.parse(fs.readFileSync(file('./item-icon-maps.json'), 'utf8'));
const DIGITS = '0123456789abcdefghijklmnopqrstuvwxyz';

// On the rim and facing away from the light? Measured over a 5x5 neighbourhood so a curve never skips a pixel.
function facesAway(at, x, y) {
  if (at(x + 1, y) && at(x - 1, y) && at(x, y + 1) && at(x, y - 1)) return false;
  let nx = 0, ny = 0;
  for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (!at(x + a, y + b)) { nx += a; ny += b; }
  const len = Math.hypot(nx, ny);
  return len > 0 && (nx + ny) / (len * Math.SQRT2) > 0.5;
}

// map (16 rows of letters) -> art { palette, rows } for itemIcons.json. Throws when a rule is broken.
export function buildIcon(map) {
  if (map.length !== 16 || map.some((r) => r.length !== 16)) throw new Error('the map must be 16 rows of 16');
  const at = (x, y) => (map[y] && map[y][x] && map[y][x] !== '.' ? map[y][x] : null);
  const px = [];
  for (let y = -1; y <= 16; y++) for (let x = -1; x <= 16; x++) {
    let ch = at(x, y);
    if (ch) {
      if (style.shadow[ch] && facesAway(at, x, y)) ch = style.shadow[ch];
      if (!style.palette[ch] || ch === '_about') throw new Error(`no colour for letter ${ch}`);
      px.push([x, y, style.palette[ch]]);
    } else if (at(x + 1, y) || at(x - 1, y) || at(x, y + 1) || at(x, y - 1)) px.push([x, y, style.outline]);
  }
  if (!px.length) throw new Error('empty map');
  const xs = px.map((p) => p[0]), ys = px.map((p) => p[1]);
  const sx = 15 - Math.min(...xs) - Math.max(...xs), sy = 15 - Math.min(...ys) - Math.max(...ys);
  if (sx % 2 || sy % 2) throw new Error(`cannot be centred: its size with the outline is ${Math.max(...xs) - Math.min(...xs) + 1} x ${Math.max(...ys) - Math.min(...ys) + 1}, both must be even`);
  if (Math.max(...xs) - Math.min(...xs) > 15 || Math.max(...ys) - Math.min(...ys) > 15) throw new Error('too big for 16x16 with its outline');
  const palette = ['0x' + style.outline];
  const rows = Array.from({ length: 16 }, () => Array(16).fill('.'));
  for (const [x, y, c] of px) {
    let i = palette.indexOf('0x' + c); if (i < 0) { palette.push('0x' + c); i = palette.length - 1; }
    rows[y + sy / 2][x + sx / 2] = DIGITS[i];
  }
  return { palette, rows: rows.map((r) => r.join('')) };
}

// POLISHED OLD ICON (session 72): a FULL letter map (its own `polishPalette`, 'o' = outline). Nothing is added by
// rule; the build only turns letters into colours and STOPS when the drawing is not in the exact middle.
export function buildPolished(map) {
  if (map.length !== 16 || map.some((r) => r.length !== 16)) throw new Error('the map must be 16 rows of 16');
  const palette = ['0x' + style.outline]; const xs = [], ys = [];
  const rows = map.map((r, y) => [...r].map((ch, x) => {
    if (ch === '.') return '.';
    const c = style.polishPalette[ch]; if (!c || ch === '_about') throw new Error(`no colour for letter ${ch}`);
    xs.push(x); ys.push(y);
    let i = palette.indexOf('0x' + c); if (i < 0) { palette.push('0x' + c); i = palette.length - 1; }
    return DIGITS[i];
  }).join(''));
  if (Math.min(...xs) + Math.max(...xs) !== 15 || Math.min(...ys) + Math.max(...ys) !== 15) throw new Error(`not centred: columns ${Math.min(...xs)}..${Math.max(...xs)}, rows ${Math.min(...ys)}..${Math.max(...ys)}`);
  return { palette, rows };
}

export function buildAll() {
  const out = {};
  for (const [id, map] of Object.entries(style.maps)) { try { out[id] = buildIcon(map); } catch (e) { throw new Error(`${id}: ${e.message}`); } }
  for (const [id, map] of Object.entries(style.polished || {})) { if (id === '_about') continue; try { out[id] = buildPolished(map); } catch (e) { throw new Error(`${id}: ${e.message}`); } }
  return out;
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const target = file('../../src/data/itemIcons.json');
  const icons = JSON.parse(fs.readFileSync(target, 'utf8')), built = buildAll();
  const stale = Object.keys(built).filter((id) => JSON.stringify(icons[id]) !== JSON.stringify(built[id]));
  if (process.argv.includes('--check')) { if (stale.length) { console.error('out of date:', stale.join(', ')); process.exit(1); } console.log('item icons up to date:', Object.keys(built).length, 'built from maps'); }
  else {
    for (const id of stale) icons[id] = built[id];
    fs.writeFileSync(target, JSON.stringify(icons, null, 2) + '\n');
    console.log('wrote', stale.length, 'icons;', Object.keys(built).length, 'of', Object.keys(icons).length, 'are built from maps');
  }
}
