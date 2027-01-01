// The shared interface look: dark panels with a gold frame and stepped corners (colours: config.js UI.goldTheme), a blinking
// ▶ cursor and Ironslab Narrow text (the game's own pixel font; small text in Press Start 2P). Every screen draws its windows, buttons and text through these helpers.
import Phaser from 'phaser';
import fontUrl from '../assets/fonts/ironslab-narrow.ttf?inline';
import smallFontUrl from '../assets/fonts/soldia-small.woff2?inline'; // Press Start 2P made proportional (scripts/art/make-small-font.py)
import { UI } from '../config.js';
import * as sfx from '../audio/sfx.js';
import { popPlan, slidePlan, fadePlan, pagePlan, pageSide } from '../systems/motion.js';
import { colorRuns } from '../systems/textColors.js';
import textColors from '../data/textColors.json';

// Loads the packed font before the first screen draws. The font comes from its data: URL with atob, never fetch():
// the claude.ai preview frame blocks fetch (the same trick as the sounds). If it fails the game uses monospace.
const loadFace = (name, url) => {
  try {
    const bin = atob(url.split(',')[1]);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const face = new FontFace(name, bytes.buffer);
    document.fonts.add(face);
    return face.load().catch(() => null);
  } catch {
    return Promise.resolve(null);
  }
};
export function loadUiFont() {
  installFontGrid();
  return Promise.all([loadFace('Ironslab', fontUrl), loadFace('SoldiaSmall', smallFontUrl)]);
}

// Ironslab is drawn on a 10px grid (capitals 8px tall), so it is only crisp at 10 / 20 / 30px. The scenes keep asking
// for the old Press Start 2P sizes (8 / 16 / 24px); every size is scaled by UI.fontGrid.scale and rounded to the grid
// (8 -> 10, 16 -> 20, 24 -> 30: the letters stay the same height). Done once, in Phaser's text style.
export function gridPx(size) {
  const G = UI.fontGrid;
  return Math.max(1, Math.round((parseFloat(size) * G.scale) / G.px)) * G.px;
}
// Small sizes (UI.smallFont.maxPx or less) switch to the small font (Press Start 2P) at its own size.
const SMALL = UI.smallFont;
const isSmall = (size) => parseFloat(size) <= SMALL.maxPx;
let gridInstalled = false;
const charWidths = new Map(); // ctx.font -> (letter -> whole-pixel width)
const canMeasure = typeof TextMetrics !== 'undefined' && 'actualBoundingBoxAscent' in TextMetrics.prototype && typeof ImageData !== 'undefined';
function installFontGrid() {
  if (gridInstalled) return;
  gridInstalled = true;
  const TS = Phaser.GameObjects.TextStyle.prototype;
  const setStyle = TS.setStyle;
  TS.setStyle = function (style, updateText, setDefaults) {
    if (style && style.fontFamily === UI.font && style.fontSize != null) {
      style = isSmall(style.fontSize)
        ? { ...style, fontFamily: SMALL.family, fontSize: `${SMALL.px}px` }
        : { ...style, fontSize: `${gridPx(style.fontSize)}px` };
    }
    return setStyle.call(this, style, updateText, setDefaults);
  };
  // A colour that is already set is not set again: setColor redraws the whole text (a scene that calls it every
  // frame, like the squad bench, was redrawing 10 texts 60 times a second).
  const setColor = TS.setColor;
  TS.setColor = function (color) {
    return this.color === color ? this.parent : setColor.call(this, color);
  };
  const setFontSize = TS.setFontSize;
  TS.setFontSize = function (size) {
    if (this.fontFamily !== UI.font && this.fontFamily !== SMALL.family) return setFontSize.call(this, size);
    this.fontFamily = isSmall(size) ? SMALL.family : UI.font;
    return setFontSize.call(this, isSmall(size) ? SMALL.px : gridPx(size));
  };
  // After a small text is drawn, every pixel is snapped to full or empty (and to its fill or stroke colour), so a
  // letter that lands between pixels stays as sharp as the pixel art.
  const TX = Phaser.GameObjects.Text.prototype;
  // A NEW TEXT IS DRAWN ONCE: Phaser's Text constructor draws the text and sends it to the graphics card after setText,
  // again after its padding and again after its line spacing (every uiStyle has one), so each new text was drawn 2-3
  // times; a page with 40 texts made a long frame as it opened. While `scene.add.text` builds one, the drawing waits
  // (`building`) and happens once at the end.
  let building = false;
  const plainUpdate = TX.updateText;
  Phaser.GameObjects.GameObjectFactory.prototype.text = function (x, y, text, style) { // (register() would not replace Phaser's own)
    let t;
    building = true;
    // NO READ-BACK FOR A NEW TEXT (session 75, user: fps drops on the reward screen): Phaser gives every new Text a
    // canvas picture that reads the (still empty) canvas's pixels back as it is made, and a Text never uses them. A
    // read-back is slow on a phone (slower in Brave) and a page makes 20 texts in one frame, so while a Text is being
    // built the read gets an empty picture of the same size instead. (Only where the browser measures fonts without
    // pixels, i.e. every current one: the old way of measuring reads pixels too.)
    const proto = canMeasure && CanvasRenderingContext2D.prototype, read = proto && proto.getImageData;
    if (proto) proto.getImageData = function (sx, sy, w, h) { return new ImageData(Math.max(1, Math.abs(w)), Math.max(1, Math.abs(h))); };
    try { t = new Phaser.GameObjects.Text(this.scene, x, y, text, style); } finally { building = false; if (proto) proto.getImageData = read; }
    if (style && style.charColors) t.charColors = style.charColors; // coloured words (colorStyle below), before the one draw
    t.updateText();
    return this.displayList.add(t);
  };
  const updateText = plainUpdate;
  TX.updateText = function () {
    if (building) return this;
    if (this.style.fontFamily !== SMALL.family) return updateText.call(this);
    if (!this.letterSpacing) this.letterSpacing = SMALL.letterSpacing; // letter by letter: 'fl' never joins
    // Each letter on a whole pixel (widths rounded, drawn letter by letter), so no letter is blurred.
    const ctx = this.context, measure = ctx.measureText, fill = ctx.fillText, stroke = ctx.strokeText;
    ctx.measureText = function (str) {
      let w = 0;
      const widths = charWidths.get(this.font) || charWidths.set(this.font, new Map()).get(this.font); // letter widths are remembered per font (session 50: measuring every letter of every text again made frames stutter)
      for (const ch of str) {
        let cw = widths.get(ch);
        if (cw === undefined) widths.set(ch, (cw = Math.ceil(measure.call(this, ch).width - 0.05)));
        w += cw;
      }
      const m = measure.call(this, str);
      return { width: w, actualBoundingBoxAscent: m.actualBoundingBoxAscent, actualBoundingBoxDescent: m.actualBoundingBoxDescent, fontBoundingBoxAscent: m.fontBoundingBoxAscent, fontBoundingBoxDescent: m.fontBoundingBoxDescent };
    };
    // COLOURED WORDS (session 77, colorStyle): a small text is drawn letter by letter, so each letter takes its own colour
    // from charColors (one css colour or null per letter of the text; a letter the word wrap dropped is skipped over).
    const cc = this.charColors, src = cc ? this._text : null, base = this.style.color;
    let ci = 0;
    ctx.fillText = function (str, x, y) {
      if (cc) {
        while (ci < src.length && src[ci] !== str) ci++;
        this.fillStyle = (ci < src.length && cc[ci]) || base;
        ci++;
      }
      return fill.call(this, str, Math.round(x), Math.round(y));
    };
    ctx.strokeText = function (str, x, y) { return stroke.call(this, str, Math.round(x), Math.round(y)); };
    // Phaser sends the drawn text to the graphics card at the end of its updateText; ours goes after the snap below, so
    // Phaser's own send is skipped (it found no renderer): one upload per text change instead of two.
    const renderer = this.renderer;
    let out;
    this.renderer = null;
    try { out = updateText.call(this); } finally { this.renderer = renderer; delete ctx.measureText; delete ctx.fillText; delete ctx.strokeText; }
    if (this.canvas && this.canvas.width > 0 && this.canvas.height > 0) snapCanvas(this.context, this.canvas, this.style, cc);
    if (renderer && renderer.gl) this.frame.source.glTexture = renderer.canvasToTexture(this.canvas, this.frame.source.glTexture, true);
    return out;
  };
}

const rgbOf = (css) => {
  const c = Phaser.Display.Color.ValueToColor(css || '#ffffff');
  return [c.red, c.green, c.blue];
};
function snapCanvas(ctx, canvas, style, charColors = null) {
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height), d = img.data;
  const fill = rgbOf(style.color), stroke = style.strokeThickness ? rgbOf(style.stroke) : null;
  if (charColors) { // coloured words: every kept pixel snaps to the nearest of the text's own colours
    const pal = [fill, ...[...new Set(charColors.filter(Boolean))].map(rgbOf)];
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < SMALL.snap) { d[i + 3] = 0; continue; }
      d[i + 3] = 255;
      let best = pal[0], bd = Infinity;
      for (const c of pal) { const dd = (d[i] - c[0]) ** 2 + (d[i + 1] - c[1]) ** 2 + (d[i + 2] - c[2]) ** 2; if (dd < bd) { bd = dd; best = c; } }
      d[i] = best[0]; d[i + 1] = best[1]; d[i + 2] = best[2];
    }
    ctx.putImageData(img, 0, 0);
    return;
  }
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < SMALL.snap) { d[i + 3] = 0; continue; }
    d[i + 3] = 255;
    if (!stroke) { d[i] = fill[0]; d[i + 1] = fill[1]; d[i + 2] = fill[2]; continue; }
    const df = (d[i] - fill[0]) ** 2 + (d[i + 1] - fill[1]) ** 2 + (d[i + 2] - fill[2]) ** 2;
    const ds = (d[i] - stroke[0]) ** 2 + (d[i + 1] - stroke[1]) ** 2 + (d[i + 2] - stroke[2]) ** 2;
    const c = df <= ds ? fill : stroke;
    d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2];
  }
  ctx.putImageData(img, 0, 0);
}

// COLOURED WORDS (session 77, user: 'chill blue, heals green, colour coded on what they do'): a style for a SMALL text
// whose words are coloured by src/data/textColors.json (systems/textColors.js): pass it as the style of scene.add.text.
// Lines are split on '\n'; the text keeps its own colour for plain words.
export function colorStyle(str, style) {
  const charColors = [];
  str.split('\n').forEach((line, i) => {
    if (i) charColors.push(null);
    for (const r of colorRuns(line, textColors)) for (const _ of r.text) charColors.push(r.kind ? textColors.colors[r.kind] : null);
  });
  return { ...style, charColors };
}

// A text style in the interface font. `size` is a UI.size key or a number of pixels (keep it a multiple of 8).
export function uiStyle(size = 'normal', color = UI.text, extra = {}) {
  const px = typeof size === 'number' ? size : UI.size[size];
  return { fontFamily: UI.font, fontSize: `${px}px`, color, lineSpacing: Math.round(px / 2), ...extra };
}

export function uiText(scene, x, y, str, size = 'normal', color = UI.text, extra = {}) {
  return scene.add.text(x, y, str, uiStyle(size, color, extra));
}

// A window: the stepped outline in `line`, filled with `fill`. Drawn into Graphics `g` (call g.clear() yourself).
// plain = ignore the theme (exactly `fill` + `line`; the speech bubble).
// quiet = a HEADER box (session 49, user: 'the top header doesn't follow the theme'): on the square looks it is drawn
// like the squad name plates (black outline, dark tile edge, dark tile fill); the gold look ignores it.
export function drawWindow(g, x, y, w, h, { fill = UI.window, line = UI.line, alpha = 1, plain = false, quiet = false } = {}) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  // A stepped (pixel-cornered) block `i` px inside the window, in colour c.
  const block = (i, c) => {
    const X = x + i, Y = y + i, W = w - 2 * i, H = h - 2 * i;
    if (W < 10 || H < 10) return;
    g.fillStyle(c, alpha);
    g.fillRect(X + 4, Y, W - 8, H).fillRect(X + 2, Y + 2, W - 4, H - 4).fillRect(X, Y + 4, W, H - 8);
  };
  if (plain) { block(0, line); block(2, fill); return g; }
  if (UI.goldTheme.square) return squareWindow(g, x, y, w, h, { fill, line, alpha, quiet });
  return themedWindow(g, x, y, w, h, block, { fill, line, alpha });
}

// The line colours that mean 'can't be used' (any other one that is not UI.line = chosen: a gold frame).
const DIM_LINES = [0x8a8a9a, 0x55556a, 0x4a4a5a, UI.goldTheme.offEdge];

// THE THEMED window: a dark outline, a gold frame with a darker inner edge, a slate fill, pale gold studs on the corners.
// A window asked for with another line colour keeps that meaning: gold = chosen (pale gold frame), dim = grey frame.
function themedWindow(g, x, y, w, h, block, { fill, line, alpha }) {
  const T = UI.goldTheme;
  const frame = line === UI.line ? T.frame : DIM_LINES.includes(line) ? T.dim : T.chosen;
  const body = fill === UI.window ? T.fill : fill === UI.pressed ? T.pressedFill : fill;
  block(0, T.outline); block(2, frame);
  if (T.flatEdge) block(4, body); else { block(4, T.frameDark); block(6, body); }
  if (T.studs !== false && w >= 30 && h >= 26) {
    g.fillStyle(T.stud, alpha);
    for (const [cx, cy] of [[x + 4, y + 4], [x + w - 8, y + 4], [x + 4, y + h - 8], [x + w - 8, y + h - 8]]) g.fillRect(cx, cy, 4, 4);
  }
  return g;
}

// SQUARE windows (the Dusk look, session 49, user: 'the borders are sharp, no corner borders'): square corners, a thin
// pale line straight on a flat fill, nothing else (the line keeps its meaning: chosen / dim like themedWindow).
function squareWindow(g, x, y, w, h, { fill, line, alpha, quiet }) {
  const T = UI.goldTheme;
  if (quiet && line === UI.line) {
    const body = fill === UI.window ? T.tileFill : fill === UI.pressed ? T.pressedFill : fill;
    g.fillStyle(T.frame, alpha).fillRect(x, y, w, h).fillStyle(body === T.tileFill ? T.fill : body, alpha).fillRect(x + 2, y + 2, w - 4, h - 4);
    return g;
  }
  const frame = line === UI.line ? T.frame : DIM_LINES.includes(line) ? T.dim : T.chosen;
  const body = fill === UI.window ? T.fill : fill === UI.pressed ? T.pressedFill : fill;
  return bevelRect(g, x, y, w, h, frame === T.frame ? UI.bevel.outline : frame, body, { alpha });
}
// A RAISED TILE (UI.bevel, the user's pick A): edge colour round it, a light top + left edge, a dark bottom + right
// edge, the face. pressed = the edges swap. Too small for edges (under 12px) = a plain lined box.
export function bevelRect(g, x, y, w, h, edge, face, { pressed = false, alpha = 1 } = {}) {
  const B = UI.bevel, p = B.px;
  g.fillStyle(edge, alpha).fillRect(x, y, w, h);
  if (w < 12 || h < 12) { g.fillStyle(face, alpha).fillRect(x + 2, y + 2, w - 4, h - 4); return g; }
  let hi = mixColor(face, B.hiTint, B.hi), lo = mixColor(face, 0x000000, B.lo);
  if (pressed) [hi, lo] = [lo, mixColor(face, B.hiTint, B.hi / 2)];
  g.fillStyle(lo, alpha).fillRect(x + 2, y + 2, w - 4, h - 4);
  g.fillStyle(hi, alpha).fillRect(x + 2, y + 2, w - 4 - p, h - 4 - p);
  g.fillStyle(face, alpha).fillRect(x + 2 + p, y + 2 + p, w - 4 - 2 * p, h - 4 - 2 * p);
  return g;
}
// BUTTONS (the navy look, session 70): a raised tile (bevelRect; never a darker band / lip under a button, user).
// primary = the crimson main button, others a lit navy box. pressed = a shade darker with its edges swapped (its
// label drops and darkens); disabled = dim and flat. oct = eight-sided (the big main buttons).
export function squareButton(g, x, y, w, h, { pressed = false, enabled = true, primary = false, oct = false } = {}) {
  const T = UI.goldTheme;
  let [fill, edge] = !enabled ? [T.dim, T.dimEdge] : primary ? [T.button, T.buttonEdge] : [T.second, T.secondEdge];
  if (pressed && enabled) { fill = mixColor(fill, 0x000000, 0.3); edge = mixColor(edge, 0x000000, 0.3); }
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  if (oct) return drawOct(g, x, y, w, h, edge, fill, { pressed, flat: !enabled });
  if (!enabled) { g.fillStyle(edge, 1).fillRect(x, y, w, h).fillStyle(fill, 1).fillRect(x + 2, y + 2, w - 4, h - 4); return g; }
  return bevelRect(g, x, y, w, h, UI.bevel.outline, fill, { pressed });
}
// AN EIGHT-SIDED block (badges, hero tiles, the main buttons): the corners cut in 2px steps (UI.oct.cut), a line in
// `edge` round a flat `fill`. Returns g.
export function drawOct(g, x, y, w, h, edge, fill, { cut = UI.oct.cut, line = UI.oct.line, alpha = 1, flat = false, pressed = false } = {}) {
  const shape = (X, Y, W, H, c, col) => {
    g.fillStyle(col, alpha).fillRect(X, Y + c, W, H - 2 * c);
    for (let i = 0; i < c; i += 2) g.fillRect(X + c - i, Y + i, W - 2 * (c - i), 2).fillRect(X + c - i, Y + H - i - 2, W - 2 * (c - i), 2);
  };
  shape(x, y, w, h, cut, edge);
  if (fill == null) return g;
  // the face is a raised tile too (UI.bevel): light top + left, dark bottom + right; flat = none; pressed = swapped
  const X = x + line, Y = y + line, W = w - 2 * line, H = h - 2 * line, c = Math.max(0, cut - 2), B = UI.bevel, p = B.px;
  if (flat || W < 20 || H < 20) { shape(X, Y, W, H, c, fill); return g; }
  let hi = mixColor(fill, B.hiTint, B.hi), lo = mixColor(fill, 0x000000, B.lo);
  if (pressed) [hi, lo] = [lo, mixColor(fill, B.hiTint, B.hi / 2)];
  shape(X, Y, W, H, c, lo);
  shape(X, Y, W - p, H - p, c, hi);
  shape(X + p, Y + p, W - 2 * p, H - 2 * p, Math.max(0, c - 2), fill);
  return g;
}
// A PLAIN BOX: a thin line round a flat fill (the navy look's panels, rows and small buttons). lit = a lighter fill;
// sel = the SELECTED one (gold line, lit fill); off = locked / switched off (darker, dim line). Returns g.
export function drawBox(g, x, y, w, h, { lit = false, sel = false, off = false, pressed = false, fill = null, line = null } = {}) {
  const T = UI.goldTheme;
  let f = fill ?? (off ? T.offFill : sel || pressed ? T.pressedFill : lit ? T.strip : T.fill);
  const l = line ?? (off ? T.offEdge : sel ? T.chosen : T.frame);
  if (pressed) f = mixColor(f, 0x000000, 0.25);
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  if (off) { g.fillStyle(l, 1).fillRect(x, y, w, h).fillStyle(f, 1).fillRect(x + 2, y + 2, w - 4, h - 4); return g; } // disabled: flat
  return bevelRect(g, x, y, w, h, l === T.frame ? UI.bevel.outline : l, f, { pressed });
}
export const hexNum = (css) => Number('0x' + css.slice(1)); // '#f4e6c4' -> 0xf4e6c4 (for Graphics)

// RARITY CARD FRAME (user, session 41: 'item boxes in their own rarity colour, a better border, legendary a bit
// shiny'): a dark outline, a 2px frame in the rarity's edge colour, a 1px light inner line (hi), a dark rarity-tinted
// body (rarities.json `frame`), and 4px corner studs (`stud` for epic / legendary, else hi). lit = the tapped card:
// the frame turns to the light colour. `R` = one rarities.json entry. Stepped pixel corners like every window.
export function drawRarityFrame(g, x, y, w, h, R, { lit = false } = {}) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  const F = R.frame, num = (c) => Number(c);
  if (UI.goldTheme.square) { // the navy look: a thin line in the rarity colour round a navy box (lit = the tapped card)
    g.fillStyle(num(lit ? F.hi : F.edge), 1).fillRect(x, y, w, h).fillStyle(lit ? UI.goldTheme.pressedFill : UI.goldTheme.fill, 1).fillRect(x + 2, y + 2, w - 4, h - 4);
    return g;
  }
  const block = (i, c, t = 0) => {
    const X = x + i, Y = y + i, W = w - 2 * i, H = h - 2 * i;
    if (W < 10 || H < 10) return;
    g.fillStyle(c, 1).fillRect(X + 4, Y, W - 8, H).fillRect(X + 2, Y + 2, W - 4, H - 4).fillRect(X, Y + 4, W, H - 8);
  };
  block(0, UI.cardOutline);
  block(2, num(lit ? F.hi : F.edge));
  block(4, num(lit ? 0xffffff : F.hi));
  block(5, num(F.edge));
  block(6, num(F.fill));
  const stud = num(F.stud || F.hi);
  g.fillStyle(stud, 1);
  for (const [cx, cy] of [[x + 2, y + 2], [x + w - 6, y + 2], [x + 2, y + h - 6], [x + w - 6, y + h - 6]]) g.fillRect(cx, cy, 4, 4);
  return g;
}

// A REWARD CARD (session 70, mock-up make-ui-reward.py): drawRarityFrame + a solid band in the rarity's band colour
// across its top, bandH tall (the item's name and rarity word go on it). Returns g.
export function drawBandCard(g, x, y, w, h, R, bandH, { lit = false } = {}) {
  drawRarityFrame(g, x, y, w, h, R, { lit });
  g.fillStyle(Number(R.frame.band || R.frame.edge), 1).fillRect(Math.round(x) + 2, Math.round(y) + 2, Math.round(w) - 4, bandH - 2);
  return g;
}

// Mixes two 0xRRGGBB colours (t = 0 -> a, 1 -> b).
function mixColor(a, b, t) {
  let out = 0;
  for (const sh of [16, 8, 0]) out |= Math.round(((a >> sh) & 255) * (1 - t) + ((b >> sh) & 255) * t) << sh;
  return out;
}
// A card frame set (like rarities.json `frame`) made from one colour: edge = it, hi = it mixed with white, fill = a dark
// tint of it (a hero's own colour on the reward 'Which skill?' boxes, heroes.json `color`).
export function tintFrame(color) {
  const c = Number(color);
  return { frame: { edge: c, hi: mixColor(c, 0xffffff, 0.55), fill: mixColor(c, 0x140c12, 0.84) } };
}

// LEGENDARY SHINE: a bright glint runs round the card's frame now and then, and two corner sparkles twinkle. Added to
// `parent` (a container at the card's top left); the tweens die with the parent. Returns the graphics.
export function rarityShine(scene, parent, w, h, R) {
  const S = UI.cardShine, hi = Number(R.frame.hi);
  const g = scene.add.graphics();
  parent.add(g);
  const per = 2 * (w + h), inset = 3;
  // a point `d` px along the frame (clockwise from the top left)
  const at = (d) => {
    d = ((d % per) + per) % per;
    if (d < w) return [d, inset];
    if (d < w + h) return [w - inset - 2, d - w];
    if (d < 2 * w + h) return [w - (d - w - h), h - inset - 2];
    return [inset, h - (d - 2 * w - h)];
  };
  const state = { t: 0, tw: 0 };
  const draw = () => {
    g.clear();
    if (state.t > 0 && state.t < 1) {
      const head = state.t * per;
      for (let k = 0; k < S.glintPx; k += 2) {
        const [px, py] = at(head - k);
        g.fillStyle(k < S.glintPx / 3 ? 0xffffff : hi, 1 - k / S.glintPx).fillRect(Math.round(px), Math.round(py), 2, 2);
      }
    }
    const a = Math.sin(state.tw * Math.PI); // the corner sparkles: a little + of light
    if (a > 0.05) for (const [cx, cy] of [[w - 4, 4], [4, h - 4]]) {
      g.fillStyle(0xffffff, a).fillRect(cx - 1, cy - 4, 2, 8).fillRect(cx - 4, cy - 1, 8, 2);
    }
  };
  scene.tweens.add({ targets: state, t: 1, duration: S.loopMs, repeat: -1, repeatDelay: S.pauseMs, onUpdate: draw });
  scene.tweens.add({ targets: state, tw: 1, duration: S.twinkleMs, repeat: -1, repeatDelay: S.twinkleGapMs, onUpdate: draw });
  return g;
}

// A solid BUTTON: a raised body with a light top edge and a darker bottom half. primary = THE main action of the screen (bright: BEGIN DESCENT); others are the calm secondary colour.
// pressed = pushed down. Returns g. Use buttonTextColor(enabled, pressed, primary) for its label.
export function drawButton(g, x, y, w, h, { pressed = false, enabled = true, primary = false } = {}) {
  const T = UI.goldTheme;
  if (T.square) return squareButton(g, x, y, w, h, { pressed, enabled, primary });
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  const block = (i, c, top = 0, bottom = 0) => {
    const X = x + i, Y = y + i + top, W = w - 2 * i, H = h - 2 * i - top - bottom;
    if (W < 6 || H < 4) return;
    g.fillStyle(c, 1);
    g.fillRect(X + 4, Y, W - 8, H).fillRect(X + 2, Y + 2, W - 4, Math.max(0, H - 4)).fillRect(X, Y + 4, W, Math.max(0, H - 8));
  };
  block(0, T.outline);
  if (!enabled) { block(2, T.dim); return g; }
  const [body, dark, light] = primary ? [T.button, T.buttonDark, T.buttonLight] : [T.second, T.secondDark, T.secondLight];
  if (pressed) { // PUSHED IN: the rim stays, the face sits lower: a dark inset band on top (its shadow), no shine
    const s = UI.press.sinkPx;
    block(2, T.outline); // the shadow the rim throws on the sunk face (top band)
    block(2, dark, s + 2); // the face, darker: it is in the shade now
    return g;
  }
  block(2, body);
  g.fillStyle(light, 1).fillRect(x + 6, y + 4, w - 12, 2); g.fillStyle(dark, 1).fillRect(x + 4, y + Math.round(h / 2) + 2, w - 8, Math.round(h / 2) - 6);
  return g;
}

// PRESS LOOK on any button: redraw(true) + the `sink` parts (label, cursor, icon) drop UI.press.sinkPx. Returns
// release(): puts it back. For buttons whose taps a scene finds itself (no zone); otherwise use pressable().
export function pressDown({ redraw, sink = [] }) {
  const s = UI.press.sinkPx;
  if (redraw) redraw(true);
  const was = sink.map((o) => o.alpha); // the words / icon darken with the pushed face (UI.press.textAlpha)
  sink.forEach((o) => { o.y += s; if (o.setAlpha) o.setAlpha(o.alpha * UI.press.textAlpha); });
  let done = false;
  return () => { if (done) return; done = true; sink.forEach((o, i) => { o.y -= s; if (o.setAlpha && o.scene) o.setAlpha(was[i]); }); if (redraw) redraw(false); };
}

// Makes a tap zone a PUSHABLE button: finger down = pressed look (pressDown), finger slides off = cancelled,
// finger up on it = pops back up and onTap runs (after the push has shown for at least UI.press.holdMs).
// enabled(): optional check (a disabled button does not push). Returns the zone; zone.cancelPress() drops a press
// without tapping (a swipe that started on it).
export function pressable(scene, hit, { redraw, sink = [], onTap, enabled = () => true, sound = null, onDown = null, onCancel = null }) {
  let release = null, at = 0;
  hit.on('pointerdown', () => {
    if (release || !enabled()) return;
    release = pressDown({ redraw, sink });
    at = scene.time.now;
    if (sound) sfx.play(sound);
    if (onDown) onDown();
  });
  hit.on('pointerout', () => { if (release) { release(); release = null; if (onCancel) onCancel(); } });
  hit.on('pointerup', () => {
    if (!release) return;
    const r = release;
    release = null;
    const finish = () => { r(); if (onTap) onTap(); };
    const wait = UI.press.holdMs - (scene.time.now - at);
    if (wait > 0) scene.time.delayedCall(wait, finish); else finish();
  });
  hit.once('destroy', () => { release = null; });
  hit.cancelPress = () => { if (release) { release(); release = null; } }; // e.g. the finger started a swipe instead
  return hit;
}
// ANY BUTTON FEELS PUSHED (session 49, user: 'make sure every button is responsive on the clicks'): zone.onPress(fn)
// instead of zone.on('pointerup', fn). Finger down = a dark cover (UI.press.shade) over the zone and the texts / icons
// inside it drop UI.press.sinkPx + the 'tap' click plays; finger slides off = cancelled; finger up = pops back, then fn runs (after the push
// showed for UI.press.holdMs). { instant: true } = fn runs on finger down (fight taps), the push still shows briefly.
// Buttons with their own pressed drawing keep pressable(). Works for zones in a container (a page) or in the scene.
function pressParts(zone, b) {
  const list = zone.parentContainer ? zone.parentContainer.list : zone.scene.children.list;
  return list.filter((o) => o !== zone && o.visible && (o.type === 'Text' || o.type === 'Image' || o.type === 'Sprite') && (() => {
    const r = o.getBounds();
    return r.width <= b.width + 4 && r.height <= b.height + 4 && b.contains(r.centerX, r.centerY);
  })());
}
function pushLook(zone) {
  const P = UI.press, b = zone.getBounds(), scene = zone.scene;
  const cover = scene.add.rectangle(b.x, b.y, b.width, b.height, P.shade, P.shadeAlpha).setOrigin(0).setDepth(100000);
  const parts = pressParts(zone, b);
  parts.forEach((o) => { o.y += P.sinkPx; });
  let done = false;
  return () => { if (done) return; done = true; cover.destroy(); parts.forEach((o) => { if (o.scene) o.y -= P.sinkPx; }); };
}
// onDown / onCancel: extra hooks (finger down; finger slid off), e.g. build the next screen while the finger holds.
Phaser.GameObjects.Zone.prototype.onPress = function (fn, { instant = false, onDown = null, onCancel = null } = {}) {
  let release = null, at = 0;
  const scene = this.scene;
  this.on('pointerdown', (...args) => {
    if (release) return;
    release = pushLook(this); at = scene.time.now;
    if (!instant) sfx.play('tap'); // the click comes WITH the push (user: sounds were late), not on release
    if (onDown) onDown();
    if (instant) { const r = release; release = null; scene.time.delayedCall(UI.press.holdMs, r); fn(...args); }
  });
  this.on('pointerout', () => { if (release) { release(); release = null; if (onCancel) onCancel(); } });
  this.on('pointerup', (...args) => {
    if (!release) return;
    const r = release; release = null;
    const finish = () => { r(); sfx.hushDuring('tap', () => fn(...args)); }; // its own 'tap' already played
    const wait = UI.press.holdMs - (scene.time.now - at);
    if (wait > 0) scene.time.delayedCall(wait, finish); else finish();
  });
  this.once('destroy', () => { if (release) release(); release = null; });
  return this;
};

// A FLAT BUTTON (the camp's look, session 44; shared with the squad screen, session 47): a dark outline, a thin gold
// line, a plain body with a darker foot and a light top edge. Square corners, no studs. primary = the red main button;
// bands = a thick gold band along its top and bottom (the screen's ONE main action: EXPEDITION, BEGIN DESCENT);
// enabled false = a dim body. pressed = PUSHED IN: the face darker, a shadow band under the top line, no shine, no
// foot (its label drops UI.press.sinkPx: pressable / pressDown). Returns g.
export function drawFlatButton(g, x, y, w, h, { primary = false, bands = false, pressed = false, enabled = true } = {}) {
  const T = UI.goldTheme, F = UI.flat, L = F.line;
  if (T.square) return squareButton(g, x, y, w, h, { pressed, enabled, primary, oct: bands });
  const [body, dark, light] = !enabled ? [T.dim, T.dim, T.dim] : primary ? [T.button, T.buttonDark, T.buttonLight] : [T.second, T.secondDark, T.secondLight];
  g.fillStyle(T.outline, 1).fillRect(x - 2, y - 2, w + 4, h + 4).fillStyle(enabled ? T.frame : T.frameDark, 1).fillRect(x, y, w, h);
  if (pressed) {
    g.fillStyle(dark, 1).fillRect(x + L, y + L, w - 2 * L, h - 2 * L);
    g.fillStyle(T.outline, 1).fillRect(x + L, y + L + (bands ? F.band - L : 0), w - 2 * L, UI.press.sinkPx);
  } else {
    g.fillStyle(body, 1).fillRect(x + L, y + L, w - 2 * L, h - 2 * L).fillStyle(dark, 1).fillRect(x + L, y + h - L - F.foot, w - 2 * L, F.foot);
    g.fillStyle(light, 1).fillRect(x + L, y + L, w - 2 * L, 2);
  }
  if (bands) for (const by of [y, y + h - F.band]) g.fillStyle(enabled ? T.frame : T.frameDark, 1).fillRect(x, by, w, F.band).fillStyle(enabled ? T.stud : T.dim, 1).fillRect(x + 2, by + 2, w - 4, 2).fillStyle(T.frameDark, 1).fillRect(x + 2, by + F.band - 2, w - 4, 2);
  return g;
}
export const buttonTextColor = (enabled = true, pressed = false, primary = false) => (!enabled ? UI.dim : primary ? UI.goldTheme.buttonText : UI.goldTheme.secondText);
// A MENU PAGE's background (Glossary, Heroes, Quests, Settings, Shop, Profile, Game Over): a full-screen rectangle in
// `bg` (UI.pageBg instead when set) + a dithered checker (UI.dither = [a, b, cellPx]).
// Returns the rectangle (pages make it block taps).
export function pageBackdrop(scene, bg) {
  const rect = scene.add.rectangle(0, 0, scene.scale.width, scene.scale.height, UI.pageBg ?? bg).setOrigin(0);
  if (UI.dither) scene.add.tileSprite(0, 0, scene.scale.width, scene.scale.height, ditherKey(scene)).setOrigin(0);
  return rect;
}
// The dither checker's texture (UI.dither = [a, b, cellPx]), made once. Returns its key.
function ditherKey(scene) {
  const [, b, c] = UI.dither, key = `dither-${b}-${c}`;
  if (!scene.textures.exists(key)) {
    const t = scene.textures.createCanvas(key, c * 2, c * 2), ctx = t.getContext();
    ctx.fillStyle = '#' + b.toString(16).padStart(6, '0');
    ctx.fillRect(c, 0, c, c); ctx.fillRect(0, c, c, c);
    t.refresh();
  }
  return key;
}
// The page background's top `h` px again (same colour + dither, lined up with it), returned as [rect, tile?] to put
// OVER content that scrolls up under a page's top bar: a cover instead of a mask (session 58: a Phaser 4 mask is a
// filter that redraws the content every frame and stalls the first time it is used = the glossary card stuttered).
export function backdropStrip(scene, h) {
  const out = [scene.add.rectangle(0, 0, scene.scale.width, h, UI.pageBg).setOrigin(0)];
  if (UI.dither) out.push(scene.add.tileSprite(0, 0, scene.scale.width, h, ditherKey(scene)).setOrigin(0));
  return out;
}
// A MENU PAGE's back box ('< CAMP' / '< BACK'; session 70, menu look 2): a plain flat box with small text, B = { x, y,
// w, h }. Returns its parts [graphics, text, tap zone] (add them to the page, mark them with markBar).
export function backBox(scene, B, label, onBack) {
  return [drawBox(scene.add.graphics(), B.x, B.y, B.w, B.h), uiText(scene, B.x + B.w / 2, B.y + B.h / 2, label, 'small').setOrigin(0.5),
    scene.add.zone(B.x - 4, B.y - 4, B.w + 8, B.h + 8).setOrigin(0).setInteractive({ useHandCursor: true }).onPress(onBack)];
}
// Where a menu page's big title sits when it shares the back box's row (look 2): the middle of the room right of it.
export const titleX = (B, W) => Math.round((B.x + B.w + 12 + W - B.x) / 2);
// A title strip across the top of a panel h px tall, `i` px inside the panel's left/top edge.
export function drawStrip(g, x, y, w, h) {
  const T = UI.goldTheme;
  g.fillStyle(T.strip, 1).fillRect(x, y, w, h);
  g.fillStyle(T.stripLine, 1).fillRect(x, y + h, w, 2);
  return g;
}
// A gear (28px across) centred on (m, n), for a Settings button. Returns g.
export function drawGear(g, m, n, color = 0xffffff) {
  g.fillStyle(color, 1).fillRect(m - 9, n - 9, 18, 18).fillRect(m - 3, n - 14, 6, 28).fillRect(m - 14, n - 3, 28, 6);
  g.fillStyle(UI.goldTheme.tileFill, 1).fillRect(m - 3, n - 3, 6, 6);
  return g;
}

// A filled disc made of 2px rows (crisp pixel edges, no smoothing), centred on (cx, cy). Returns g.
export function pixelDisc(g, cx, cy, r, color) {
  g.fillStyle(color, 1);
  for (let y = -r; y < r; y += 2) {
    const half = Math.round(Math.sqrt(Math.max(0, r * r - (y + 1) * (y + 1))) / 2) * 2;
    g.fillRect(Math.round(cx - half), Math.round(cy + y), half * 2, 2);
  }
  return g;
}

// The ▶ cursor (4 wide, 7 tall, in 2px steps when `px` is 2), with its left edge at x and centred on y.
export function drawCursor(g, x, y, color = UI.line, px = 2) {
  g.fillStyle(color, 1);
  for (let i = 0; i < 4; i++) g.fillRect(x + i * px, y - (3 - i) * px, px, (7 - i * 2) * px);
  return g;
}

// A button: a window with a centred label. `selected` adds the blinking ▶ cursor; pressing flips it to white.
// Returns { container, hit, setLabel, setSelected, setEnabled }.
export function uiButton(scene, x, y, w, h, label, { size = 'normal', selected = false, enabled = true, onTap = null, depth = 0 } = {}) {
  const container = scene.add.container(x, y).setDepth(depth);
  const g = scene.add.graphics();
  const text = uiText(scene, w / 2, h / 2, label, size).setOrigin(0.5);
  const cur = scene.add.graphics();
  container.add([g, text, cur]);
  let pressed = false;
  const draw = () => {
    g.clear();
    drawButton(g, 0, 0, w, h, { pressed, enabled });
    text.setColor(buttonTextColor(enabled, pressed));
    cur.clear();
    if (selected) drawCursor(cur, Math.round(w / 2 - text.width / 2 - 16), Math.round(h / 2), 0x000000);
  };
  draw();
  const blink = scene.time.addEvent({ delay: 500, loop: true, callback: () => cur.setVisible(!cur.visible) });
  container.once('destroy', () => blink.remove());
  const hit = scene.add.zone(0, 0, w, h).setOrigin(0).setInteractive({ useHandCursor: true }); // the tap area
  container.add(hit);
  pressable(scene, hit, { redraw: (p) => { pressed = p; draw(); }, sink: [text, cur], onTap: () => { if (onTap) onTap(); }, enabled: () => enabled });
  return {
    container,
    hit,
    setLabel: (s) => { text.setText(s); draw(); },
    setSelected: (v) => { selected = v; draw(); },
    setEnabled: (v) => { enabled = v; draw(); },
  };
}

// A 'Coming soon' window in the middle of the screen (black, over a dark shade): a title, a dim line saying what it
// will be, 'Coming soon' in gold. Tap anywhere to close; onClose runs then. Returns the container.
export function comingSoonWindow(scene, title, who, { w = 280, h = 160, depth = 3000, onClose = null } = {}) {
  const W = scene.scale.width, H = scene.scale.height, x = (W - w) / 2, y = (H - h) / 2, cx = W / 2;
  const shadeRect = scene.add.rectangle(0, 0, W, H, 0x000000, 0.55).setOrigin(0).setInteractive();
  const box = scene.add.container(0, 0, [
    shadeRect,
    drawWindow(scene.add.graphics(), x, y, w, h),
    uiText(scene, cx, y + 26, title, 'normal').setOrigin(0.5, 0),
    uiText(scene, cx, y + 56, who, 'small', UI.dim, { align: 'center', wordWrap: { width: w - 40 } }).setOrigin(0.5, 0),
    uiText(scene, cx, y + 92, 'Coming soon', 'normal', UI.gold).setOrigin(0.5, 0),
    uiText(scene, cx, y + h - 22, 'Tap to close', 'small', UI.dim).setOrigin(0.5, 0),
  ]).setDepth(depth);
  sfx.play('cardOpen');
  popIn(scene, box.list.slice(1), [shadeRect]);
  // A short wait, so the tap that opened it does not close it at once.
  scene.time.delayedCall(150, () => shadeRect.once('pointerup', () => {
    sfx.play('cardClose');
    popOut(scene, box.list.slice(1), [shadeRect], () => { box.destroy(); if (onClose) onClose(); });
  }));
  return box;
}

// Menu UI in and out (user: when a screen slides to the next, its buttons leave first, the new screen's buttons come in
// after; fast). `parts` = { up: [...], down: [...], fade: [...] }: `up` slide up and fade, `down` slide down and fade,
// `fade` only fade. show = false: out from where they are; show = true: in from off-set and invisible. `instant` puts
// them at the hidden spot at once (a screen that waits for its slide). onDone runs once when all are done.
export function uiShift(scene, parts, show, { ms = UI.motion.fast, dy = 28, instant = false, onDone = null } = {}) {
  const all = [];
  for (const [kind, list] of Object.entries(parts)) for (const o of list) if (o && o.active) all.push([o, kind === 'up' ? -dy : kind === 'down' ? dy : 0]);
  for (const [o] of all) if (!o.uiHome) o.uiHome = { y: o.y, alpha: o.alpha };
  if (instant) { for (const [o, off] of all) { o.setAlpha(0); if (off) o.setY(o.uiHome.y + off); } if (onDone) onDone(); return; }
  if (!all.length) { if (onDone) onDone(); return; }
  let left = all.length;
  const done = () => { if (--left === 0 && onDone) onDone(); };
  for (const [o, off] of all) {
    // FADE-only parts (off 0) keep their place: the screen may have moved them since uiHome was taken (session 49,
    // user: the squad names showed 'above their heads' for a split second while fading in)
    const to = off ? { y: o.uiHome.y + (show ? 0 : off) } : {};
    scene.tweens.add({ targets: o, ...to, alpha: show ? o.uiHome.alpha : 0, duration: ms,
      ease: show ? UI.motion.easeOut : UI.motion.easeIn, onComplete: done });
  }
}

// SCREEN SLIDE, NEXT SCREEN BUILT EARLY (session 49, user: the camp <-> squad slide 'looks stuck, like low FPS'):
// building the next screen froze the game ~0.26s on a phone-speed CPU at the START of the slide, then the slide jumped
// to catch up. Now the next screen is built while the finger still holds the button (prepareScreen on finger down,
// dropScreen if the finger slides off), hidden off screen (camera at startY) with its taps off; slideToScreen waits
// until it has drawn once (its first draw uploads its textures), then slides both cameras (motion.slow, easeMove).
// At the end this one stops, then (60ms later, after the teardown) the next screen's arrive() runs (its buttons come in). Each screen sets
// this.nextScreen = null in create() (Phaser reuses scene objects).
export function prepareScreen(scene, key, data, startY) {
  if (scene.nextScreen) return;
  const next = scene.scene.get(key), state = { key, ready: false };
  scene.nextScreen = state;
  next.events.once(Phaser.Scenes.Events.CREATE, () => {
    next.cameras.main.scrollY = startY;
    next.input.enabled = false;
    next.events.once(Phaser.Scenes.Events.RENDER, () => { state.ready = true; });
  });
  scene.scene.launch(key, data);
}
export function dropScreen(scene) {
  if (!scene.nextScreen || scene.leaving) return;
  scene.scene.stop(scene.nextScreen.key);
  scene.nextScreen = null;
}
// whenScreenReady: run fn once the early-built screen has drawn (prepares it if needed): a quick tap's build freeze
// then happens BEFORE the buttons start leaving, not in the middle of their animation.
export function whenScreenReady(scene, key, data, startY, fn) {
  prepareScreen(scene, key, data, startY);
  const state = scene.nextScreen;
  const wait = () => (state.ready ? fn() : scene.time.delayedCall(16, wait));
  wait();
}
export function slideToScreen(scene, key, data, startY) {
  prepareScreen(scene, key, data, startY);
  const next = scene.scene.get(key), state = scene.nextScreen, M = UI.motion;
  scene.input.enabled = false;
  const go = () => {
    scene.tweens.add({ targets: next.cameras.main, scrollY: 0, duration: M.slow, ease: M.easeMove });
    scene.tweens.add({ targets: scene.cameras.main, scrollY: -startY, duration: M.slow, ease: M.easeMove, onComplete: () => {
      next.input.enabled = true;
      scene.scene.stop(); // tearing this screen down takes a moment: the new buttons start after it, not during it
      if (next.arrive) next.time.delayedCall(60, () => next.arrive());
    } });
  };
  const wait = () => (state.ready ? go() : scene.time.delayedCall(16, wait));
  wait();
}

// MENU PAGE TRANSITIONS (user, session 41: like camp -> squad, in three beats). Opening: the camp's buttons leave
// (BaseScene.openOver), then the page slides in from its own side (UI.page.from; pageEnter, in its create(); its top bar is
// hidden meanwhile), then its top bar ('< CAMP', the Shop's gems) slides down into place. Closing (pageLeave(scene,
// done)): the top bar slides up and away, then the page slides back out the same side, then `done` resumes the camp,
// whose buttons come back in. Timing: systems/motion.js. A second close while leaving is ignored.
// The top bar = objects marked with markBar (each page marks its back button row when it draws it); tap zones stay put.
export const markBar = (list) => { for (const o of list) o.pageBar = true; return list; };
export function pageBar(scene) {
  const out = [];
  const walk = (list) => { for (const o of list) { if (o.pageBar) { if (o.type !== 'Zone') out.push(o); } else if (o.list) walk(o.list); } };
  walk(scene.children.list);
  return out;
}
export function pageEnter(scene) {
  scene.pageSide = pageSide(scene.scene.key, scene.from); // each page has its own side (UI.page.from)
  const P = pagePlan(true, scene.pageSide), cam = scene.cameras.main;
  scene.pageLeaving = false; // Phaser reuses a scene between visits: a fresh page can close again
  scene.input.enabled = true;
  uiShift(scene, { up: pageBar(scene) }, false, { instant: true }); // the bar waits until the page is in
  cam[P.axis] = P.from; // the page waits one screen away, then slides over the screen behind
  // The slide starts after the page has been drawn twice (session 58, like RewardScene): building a page and its first
  // draw take one long frame on a phone; started at once, the slide jumped to catch up = the 'fps drop' on page open.
  const go = () => {
    if (scene.pageLeaving) return;
    scene.tweens.add({ targets: cam, [P.axis]: P.to, duration: P.ms, ease: P.ease });
    scene.time.delayedCall(P.ms, () => { if (!scene.pageLeaving) uiShift(scene, { up: pageBar(scene) }, true); });
  };
  scene.events.once(Phaser.Scenes.Events.RENDER, () => scene.events.once(Phaser.Scenes.Events.RENDER, go));
}
export function pageLeave(scene, done) {
  if (scene.pageLeaving) return;
  scene.pageLeaving = true;
  const P = pagePlan(false, scene.pageSide), cam = scene.cameras.main;
  scene.input.enabled = false; // no taps while it goes
  uiShift(scene, { up: pageBar(scene) }, false, { onDone: () => { // the bar leaves first, then the page
    scene.tweens.add({ targets: cam, [P.axis]: P.to, duration: P.ms, ease: P.ease });
    scene.time.delayedCall(P.ms, done);
  } });
}

// The objects' resting spot (x, y, alpha), saved the first time a helper moves them.
const home = (o) => (o.motionHome ||= { x: o.x, y: o.y, alpha: o.alpha });
const live = (list) => (list || []).filter((o) => o && o.active);

// POP-UP WINDOW IN (user, session 41: drops from above): `parts` (the window, its text...) drop in from
// UI.motion.popDropPx above and settle; `shades` (the dark cover) only fade in. A tap while it drops finishes it at
// once (never trap the player). onDone runs when it has landed.
export function popIn(scene, parts, shades = [], onDone = null) {
  const P = popPlan(true), box = live(parts), sh = live(shades), tweens = [];
  for (const o of box) { const h = home(o); o.setY(h.y + P.box.fromDy).setAlpha(h.alpha * P.box.fromAlpha); }
  for (const o of sh) { const h = home(o); o.setAlpha(h.alpha * P.shade.fromAlpha); }
  let left = box.length + sh.length;
  const finish = () => { scene.input.off('pointerdown', skip); if (onDone) onDone(); };
  const skip = () => { for (const t of tweens) if (t.isPlaying()) t.complete(); };
  const one = () => { if (--left === 0) finish(); };
  if (!left) { if (onDone) onDone(); return; }
  scene.input.on('pointerdown', skip);
  for (const o of box) tweens.push(scene.tweens.add({ targets: o, y: home(o).y, alpha: home(o).alpha, duration: P.ms, ease: P.box.ease, onComplete: one }));
  for (const o of sh) tweens.push(scene.tweens.add({ targets: o, alpha: home(o).alpha, duration: P.ms, ease: P.shade.ease, onComplete: one }));
}

// POP-UP WINDOW OUT: the reverse of popIn (the window lifts back up and fades, the shade fades), then onDone (destroy
// it there). Taps on the window are off while it goes.
export function popOut(scene, parts, shades = [], onDone = null) {
  const P = popPlan(false), box = live(parts), sh = live(shades);
  let left = box.length + sh.length;
  if (!left) { if (onDone) onDone(); return; }
  const one = () => { if (--left === 0 && onDone) onDone(); };
  for (const o of [...box, ...sh]) { scene.tweens.killTweensOf(o); if (o.input) o.disableInteractive(); }
  for (const o of box) scene.tweens.add({ targets: o, y: home(o).y + P.box.toDy, alpha: 0, duration: P.ms, ease: P.box.ease, onComplete: one });
  for (const o of sh) scene.tweens.add({ targets: o, alpha: 0, duration: P.ms, ease: P.shade.ease, onComplete: one });
}

// TAB / CHAPTER CONTENT SWAP (user, session 41: slides SIDEWAYS; the frame stays still): `outParts` slide away and
// fade, `inParts` come in from the other side. dir = +1 next tab (content moves left), -1 back (moves right). The old
// parts are destroyed when gone unless keepOut. onDone runs when the new content has arrived.
export function slideSwap(scene, outParts, inParts, dir = 1, { keepOut = false, onDone = null } = {}) {
  const P = slidePlan(dir), olds = live(outParts), news = live(inParts);
  for (const o of news) { const h = home(o); o.setX(h.x + P.in.fromDx).setAlpha(h.alpha * P.in.fromAlpha); }
  for (const o of olds) {
    const h = home(o);
    scene.tweens.killTweensOf(o);
    scene.tweens.add({ targets: o, x: h.x + P.out.toDx, alpha: 0, duration: P.ms, ease: P.out.ease,
      onComplete: () => { if (keepOut) o.setX(h.x); else o.destroy(); } });
  }
  let left = news.length;
  if (!left) { if (onDone) onDone(); return; }
  for (const o of news) scene.tweens.add({ targets: o, x: home(o).x, alpha: home(o).alpha, duration: P.ms, ease: P.in.ease,
    onComplete: () => { if (--left === 0 && onDone) onDone(); } });
}

// SCENE TO SCENE: fade to black (taps off), then start `key` with `data`. sceneFadeIn: the new scene fades in from
// black (call it in create()). kind = a UI.motion token ('normal' by default).
export function sceneFade(scene, key, data, kind = 'normal') {
  const cam = scene.cameras.main;
  scene.input.enabled = false;
  cam.fadeOut(fadePlan(kind).outMs, 0, 0, 0);
  cam.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => scene.scene.start(key, data));
}
export function sceneFadeIn(scene, kind = 'normal') {
  scene.input.enabled = true;
  scene.cameras.main.fadeIn(fadePlan(kind).inMs, 0, 0, 0);
}

// A red pixel X over an item icon that does nothing right now (Sharpest Blade turns element items off).
export function drawOffCross(g, x, y, size) {
  const n = Math.max(4, Math.round(size / 3)), p = Math.max(2, Math.round(size / 11)), o = 2;
  for (const [grow, colour] of [[1, 0x000000], [0, hexNum(UI.red)]]) {
    g.fillStyle(colour, 1);
    for (let i = 0; i < n; i++) {
      const d = Math.round((i * (size - p - 4)) / (n - 1));
      for (const px of [d, size - p - 4 - d]) g.fillRect(Math.round(x + o + px) - grow, Math.round(y + o + d) - grow, p + grow * 2, p + grow * 2);
    }
  }
  return g;
}

// ---- the menu pages' shared parts (tidy round 2026-12-26: every menu has the same top row, tabs and page arrows) ----
// The top row: the back box and the big title beside it (null = no title). Returns the objects to put on the page.
export function menuHead(scene, B, label, title, onBack) {
  const out = backBox(scene, B, label, onBack);
  markBar(out.slice()); // the page's top bar: it does not slide with the page
  if (title) out.push(uiText(scene, titleX(B, scene.scale.width), B.y + B.h / 2 + 2, title, 'big').setOrigin(0.5));
  return out;
}
// A row of tabs [[id, label], ...] over the width w: the open one lit with a gold line, the others quiet. The widths are
// equal, or follow the words when a word would not fit. `T` = { y, h, gap }; `pick(id)` only for another tab.
export function menuTabs(scene, x, w, T, tabs, open, pick, size = 'normal') {
  const out = [], room = w - T.gap * (tabs.length - 1), words = tabs.map(([id, label]) => uiText(scene, 0, 0, label, size, id === open ? UI.gold : UI.dim).setOrigin(0.5));
  const spare = (room - words.reduce((n, t) => n + t.width, 0)) / tabs.length, even = room / tabs.length, fits = words.every((t) => t.width + 12 <= even);
  let tx = x;
  tabs.forEach(([id], i) => {
    const tw = fits ? even : words[i].width + spare, x0 = Math.round(tx), x1 = Math.round(tx + tw);
    out.push(drawBox(scene.add.graphics(), x0, T.y, x1 - x0, T.h, { sel: id === open }), words[i].setPosition(Math.round((x0 + x1) / 2), T.y + T.h / 2));
    out.push(scene.add.zone(x0, T.y, x1 - x0, T.h).setOrigin(0).setInteractive({ useHandCursor: true }).onPress(() => { if (id !== open) pick(id); }));
    tx += tw + T.gap;
  });
  return out;
}
// '< 1 / 4 >': both arrows always stand there, the one with nowhere to go is dark. Nothing for a single page.
export function menuPager(scene, x, w, y, at, pages, go) {
  if (pages <= 1) return [];
  const out = [], bw = 64, bh = 40;
  for (const [d, bx, label] of [[-1, x, '<'], [1, x + w - bw, '>']]) {
    const on = at + d >= 0 && at + d < pages;
    out.push(drawBox(scene.add.graphics(), bx, y, bw, bh, on ? { fill: UI.goldTheme.pressedFill } : { off: true }), uiText(scene, bx + bw / 2, y + bh / 2, label, 'normal', on ? UI.text : UI.dim).setOrigin(0.5));
    if (on) out.push(scene.add.zone(bx, y, bw, bh).setOrigin(0).setInteractive({ useHandCursor: true }).onPress(() => go(at + d)));
  }
  out.push(uiText(scene, x + w / 2, y + bh / 2, `${at + 1} / ${pages}`, 'small', UI.dim).setOrigin(0.5));
  return out;
}
