// MATCH THE OLD ENEMY ART STYLE (session 77, user: "make all the new ones the same art style as the old enemies
// before tweaking their design"). Keeps every drawing's SHAPES and repaints it with the old enemies' colour RAMPS:
// the old art is built from fixed ramps (an outline colour, then 3-5 shades of the same colour, dark to bright),
// e.g. blue = navy outline 24306e, 3b5fc4, 6f9bea, 9ab8ea. So:
//  1. every colour of a drawing joins the old ramp closest in hue (lightness counts less);
//  2. inside each ramp, the drawing's colours keep their dark-to-light ORDER on the ramp's shades
//     (more colours than shades merge = fewer shades, like the old art);
//  3. dark "ink" pixels on the edge or in 1-pixel lines become the OUTLINE of the ramp they border (never black);
//  4. small near-black bits (pupils, mouths) become the old near-black 1a1020; big dark areas join a dark ramp.
// Usage: node scripts/art/match-old-style.mjs <option file.json> [...]   (rewrites the files in place)
import fs from 'node:fs';

// The old ramps (read off the old enemies' palettes: slime, bat, frostWisp, worm, hound, skeletonArcher, golem,
// cultist, banshee, orcBrute...). First colour = that ramp's outline.
export const RAMPS = {
  blue: ['24306e', '3b5fc4', '6f9bea', '9ab8ea'],
  purple: ['4a2e80', '5f3da0', '7a4fc0', 'a884e0', 'c2a7e3'],
  green: ['2c5a34', '4f8f3a', '8cc24a', 'c8e87a', 'd8ed9c'],
  olive: ['2c5a34', '5c6a34', '8a9a4e', 'adb77d'],
  red: ['7a2030', 'c8403a', 'f07850', 'f49f7e'],
  gold: ['7a4e2e', 'b86a1e', 'f2b63c', 'ffe880'],
  wood: ['4a2e22', '7a4e2e', 'a87a48'],
  bone: ['5a6078', 'b8ac90', 'efe6cf', 'f4ecd7'],
  steel: ['3a2e4a', '5a6078', '8e96ac', 'c4cad8', 'f4f2ea'],
  stone: ['2c2238', '3b3c51', '46465c', '5a6078', '8e96ac'],
  robe: ['2c2238', '44385f', '5a4c78', '8c809a', 'a094b9'],
  teal: ['346878', '5fa3b0', 'a4dfe4', 'bfe7e6'],
  pink: ['8a2f66', 'e0559a', 'e986b2'],
};
const PUPIL = '1a1020';

// ---- colour maths ----
const hex = (h) => String(h).replace(/^0x|^#/, '').toLowerCase().padStart(6, '0');
const rgb = (h) => { const n = parseInt(hex(h), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const LAB = new Map();
function lab(h) {
  if (LAB.has(h)) return LAB.get(h);
  const f = (c) => { c /= 255; return c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92; };
  const [r, g, b] = rgb(h).map(f);
  const X = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047, Y = r * 0.2126 + g * 0.7152 + b * 0.0722, Z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;
  const t = (v) => (v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116);
  const out = [116 * t(Y) - 16, 500 * (t(X) - t(Y)), 200 * (t(Y) - t(Z))];
  LAB.set(h, out); return out;
}
const lum = (h) => { const [r, g, b] = rgb(h); return 0.3 * r + 0.59 * g + 0.11 * b; };
const hueDist = (a, b) => { const p = lab(a), q = lab(b); return Math.hypot((p[0] - q[0]) * 0.35, p[1] - q[1], p[2] - q[2]); };
const MIN_GAP = 14; // Lab lightness: an outline at least this much darker than the body it touches
// every outline colour of the old art (plus the old near-black), for stepping an outline down
const DARKER = [...new Set([...Object.values(RAMPS).map((r) => r[0]), '2c2238', '261c30'])];
const INK = 46; // darker than this: ink when on the edge or in a 1-pixel line

function familyOf(c) {
  let best = null, bd = 1e9;
  for (const [name, ramp] of Object.entries(RAMPS)) for (const s of ramp) { const d = hueDist(c, s); if (d < bd) { bd = d; best = name; } }
  return best;
}
const familyOfShade = (c) => { for (const [f, r] of Object.entries(RAMPS)) if (r.includes(c)) return f; return 'robe'; };

export function convert(option) {
  const parts = option.parts;
  const grids = {};
  for (const [name, p] of Object.entries(parts)) grids[name] = p.art.rows.map((r) => [...r].map((c) => (c === '.' ? null : hex(p.art.palette[parseInt(c, 36)]))));
  // 1. classify pixels: null / 'ink' / a colour
  const cls = {}, count = new Map();
  for (const [name, g] of Object.entries(grids)) {
    const solid = (x, y) => { const c = g[y] && g[y][x]; return c && lum(c) >= INK; };
    cls[name] = g.map((row, y) => row.map((c, x) => {
      if (!c) return null;
      if (lum(c) < INK) {
        const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !(g[y + dy] && g[y + dy][x + dx]));
        const thin = (solid(x - 1, y) && solid(x + 1, y)) || (solid(x, y - 1) && solid(x, y + 1));
        if (edge || thin) return 'ink';
      }
      count.set(c, (count.get(c) || 0) + 1);
      return c;
    }));
  }
  // near-black bits: a few -> the old pupil colour; a lot -> a dark ramp
  const darkTotal = [...count].filter(([c]) => lum(c) < 30).reduce((n, [, k]) => n + k, 0);
  // 2. colours -> ramp + shade, keeping dark-to-light order inside each ramp
  const fam = new Map(), map = new Map();
  for (const c of count.keys()) {
    if (lum(c) < 30 && darkTotal <= 12) { map.set(c, PUPIL); continue; }
    const f = familyOf(c); if (!fam.has(f)) fam.set(f, []); fam.get(f).push(c);
  }
  for (const [f, cols] of fam) {
    const steps = RAMPS[f].slice(), n = steps.length; // the darkest (outline) colour is also a fill shade in the old art
    cols.sort((a, b) => lab(a)[0] - lab(b)[0]);
    const k = cols.length;
    if (k >= n) cols.forEach((c, i) => map.set(c, steps[Math.round((i * (n - 1)) / Math.max(1, k - 1))]));
    else {
      // k shades of n: a run of k neighbouring steps, placed by the colours' mean lightness
      const meanL = cols.reduce((s, c) => s + lab(c)[0], 0) / k;
      const stepL = steps.map((s) => lab(s)[0]);
      let best = 0, bd = 1e9;
      for (let st = 0; st <= n - k; st++) { const m = stepL.slice(st, st + k).reduce((a, b) => a + b, 0) / k; const d = Math.abs(m - meanL); if (d < bd) { bd = d; best = st; } }
      cols.forEach((c, i) => map.set(c, steps[best + i]));
    }
  }
  // 3. paint: body colours, then ink -> the outline of the ramp it borders (the darkest one, for lines between areas)
  for (const [name, g] of Object.entries(cls)) {
    const body = g.map((row) => row.map((c) => (c && c !== 'ink' ? map.get(c) : c)));
    const out = body.map((row, y) => row.map((c, x) => {
      if (c !== 'ink') return c;
      const near = new Set();
      for (let r = 1; r <= 3 && !near.size; r++)
        for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
          const b = body[y + dy] && body[y + dy][x + dx];
          if (b && b !== 'ink' && b !== PUPIL) near.add(b);
        }
      if (!near.size) return RAMPS.robe[0];
      const pick = [...near].map((b) => RAMPS[familyOfShade(b)][0]).reduce((a, b) => (lum(b) < lum(a) ? b : a));
      // VISIBLE OUTLINE (user: "make sure the outline is still VISIBLY different than the body"): it must be at
      // least MIN_GAP lightness darker than every body pixel it touches; if not, step down to a darker outline.
      let bodyL = 1e9;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
        const b = body[y + dy] && body[y + dy][x + dx];
        if (b && b !== 'ink' && b !== PUPIL) bodyL = Math.min(bodyL, lab(b)[0]);
      }
      if (bodyL === 1e9 || lab(pick)[0] <= bodyL - MIN_GAP) return pick;
      const darker = DARKER.filter((o) => lab(o)[0] <= bodyL - MIN_GAP);
      return darker.length ? darker.reduce((a, b) => (hueDist(pick, b) < hueDist(pick, a) ? b : a)) : PUPIL;
    }));
    // no darker outline left (a very dark body): lift the body pixels touching the outline a shade instead
    for (let y = 0; y < out.length; y++) for (let x = 0; x < out[y].length; x++) {
      if (body[y][x] !== 'ink') continue;
      const oL = lab(out[y][x])[0];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const b = out[y + dy] && body[y + dy][x + dx] !== 'ink' && out[y + dy][x + dx];
        if (!b || b === PUPIL || lab(b)[0] - oL >= MIN_GAP) continue;
        const ramp = RAMPS[familyOfShade(b)];
        let i = ramp.indexOf(b);
        while (i < ramp.length - 1 && lab(ramp[i])[0] - oL < MIN_GAP) i++;
        out[y + dy][x + dx] = ramp[Math.max(i, 0)];
      }
    }
    const p = parts[name], pal = [];
    const rows = out.map((row) => row.map((c) => { if (!c) return '.'; const h = '0x' + c; let i = pal.indexOf(h); if (i < 0) { i = pal.length; pal.push(h); } return i.toString(36); }).join(''));
    p.art = { palette: pal.length ? pal : ['0x3a2e4a'], rows };
    if (p.frames) delete p.frames; // option stills only
  }
  return option;
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  for (const f of process.argv.slice(2)) {
    const o = JSON.parse(fs.readFileSync(f, 'utf8'));
    o.options.forEach((x) => convert(x));
    o.style = 'old-enemies (match-old-style.mjs)';
    fs.writeFileSync(f, JSON.stringify(o, null, 1) + '\n');
    console.log('restyled', f);
  }
}
