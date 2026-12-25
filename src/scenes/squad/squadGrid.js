// SQUAD SCREEN: THE HERO GRID (session 54: HEAD TILES, every hero as its head in rows of 5, see SQUAD_VIEW.grid; session 47: the user picked layout C of the A/B/C trial, 'make it neater', then the
// TEASER way of showing locked heroes). Under the squad (standing in front of the gate) every OPEN hero is a framed
// TILE with the hero standing in it, plus ONE '?' tile: the locked hero closest to unlocking (nextUnlock), with its
// goal in two tiny lines. QUIET TILES (user: the grid 'looks busy and crowded'): a plain dark tile with a thin dark
// edge and a soft shadow under the hero (no gold frame, no studs); only a picked hero's tile gets the gold edge + a
// check mark. NEW = a green tag. A tap opens the details card.
// ONE ROW THAT SCROLLS (user: 'just make the hero grid scrollable', after two rows of 10 felt crowded): big tiles
// in a single row; when they fit (a new player: 3 + '?') the row is centred and still; when they do not, swipe it
// left / right (a swipe never taps a tile: cancelPress), a small gold scroll bar under it shows where you are. The
// row is centred in the space between the names and BEGIN DESCENT.
// Mixed into SquadScene.prototype (like roomMethods.js into BattleScene).
import { GAME_WIDTH, UI } from '../../config.js';
import { drawFlatButton, buttonTextColor, pressable, drawOct, drawBox, uiText, hexNum } from '../../entities/uiKit.js';
import Character from '../../entities/Character.js';
import heroDefs from '../../data/heroes.json';
import shop from '../../data/shop.json';
import { dressed } from '../../systems/looks.js';
import unlocks from '../../data/unlocks.json';
import { perkMods } from '../../systems/party.js';
import { nextUnlock } from '../../systems/progress.js';

const FONT = UI.font, MUTE = '#a8a8b8';
const STAT_SHORT = { attack: 'ATK', health: 'HP', defense: 'DEF', resist: 'RES', evasion: 'EVA', crit: 'CRIT', attackEfficiency: 'SPD' };
export const SQUAD_DEPTH = { floor: 0, slot: 1, bench: 2, hero: 5, doorFront: 8, ui: 20, panel: 40 };
const D = SQUAD_DEPTH;

// The squad's feet (slot order = battle order) and size; how far off the screen edge a hero walks in from;
// lockedWash = the grey of the '?' hero's shape; edge = how close a name may come to the screen side. grid: the area
// it is centred in (from the name style's gridTop to bottom), the tile size (max width, height, feet, hero scale), the
// gap, the most tiles in a row.
export const SQUAD_VIEW = {
  slots: [{ x: 90, y: 350 }, { x: GAME_WIDTH / 2, y: 336 }, { x: GAME_WIDTH - 90, y: 350 }], // outer ones nearer the middle (user)
  heroScale: 4, sideOffPx: 48, lockedWash: 0x4a4458, edge: 8,
  lockedCard: { h: 396, goalY: 292, barY: 350, barH: 8 }, // a locked hero's small card; goalY = the MIDDLE of the goal text (1 to 3 lines) (SquadScene.lockedCardBody)
  // The hero card (SquadScene.openPanel): bright body text, the gap between its lines, the skill boxes' fill / edge /
  // inner padding / gap between boxes, the tip's colour.
  // Body text = the user's pick A (session 47: 'more space between text, not bold'): 1px between letters, more between
  // lines, a softer cream.
  card: { get body() { return UI.goldTheme.body; }, lineGap: 8, letterGap: 1, get fill() { return UI.goldTheme.tileFill; }, get edge() { return UI.goldTheme.tileEdge; }, pad: 10, gap: 8, spreadMax: 26, tip: '#ffd88a',
    portraitH: 100, heroScale: 3 }, // the portrait (an open hero) and the hero's size in it
  // HEAD TILES (session 54, user: 'just show the characters' heads', picked B of a row / grid trial): every hero as a
  // small tile with only its HEAD picture (headScale), in rows of `cols` (5 x 2 = all 10 heroes, nothing hidden). Was a
  // swiping row of big standing tiles (session 48); the swipe, arrow tabs and scroll bar stay for a row wider than the
  // screen (not with 5 per row). rowGap = between the rows.
  // Session 70 (the navy look): ALL 10 heroes as eight-sided tiles 5 x 2 in the bottom box, from `top` down; a locked
  // hero is a dim '?' tile.
    grid: { tilesDy: 42, w: 56, h: 56, gap: 14, rowGap: 12, cols: 5, headScale: 3, side: 24, dragPx: 8,
    bar: { w: 120, h: 4, gap: 12 }, // bar = the scroll bar under the row (gap = from the row)
    // SCROLL HINTS (user: 'not clear how people will know to scroll'): arrow tabs on the row's ends (only where more is
    // hidden; tap = one tile along), darker edges there, and a nudge when the screen opens (the row slides nudgePx
    // left and back after nudgeDelayMs).
    hint: { tabW: 18, tabH: 40, tabGap: 4, shade: [], shadeW: 6, nudgePx: 44, nudgeDelayMs: 700, nudgeMs: 380, stepMs: 220 } },
  // The quiet tile's colours: fill, edge, a picked tile's edge, the '?' tile's edge, a pushed tile's fill.
  tile: { get fill() { return UI.goldTheme.tileFill; }, get edge() { return UI.goldTheme.tileEdge; }, get picked() { return UI.goldTheme.picked; },
    get locked() { return UI.goldTheme.tileLocked; }, get pressed() { return UI.goldTheme.strip; }, shadow: 0.35 }, // getters: read when drawn
};
// THE NAMES UNDER THE SQUAD ('slope', the user's pick of 3, session 47): big names, the middle one a row higher
// (following the V of the heroes), the outer ones kept on the screen, a small X button beside each = send back.
// Session 48 (user's pick of 4, 'not neat yet'): each name in CAPITALS (squadLabel: the small font at 2x) on a dark plate
// like the tiles, with the X inside the plate.
// (Session 70 tried a plain name with a short line under it; the user wanted the plate + X back.)
export const NAMES = { middleY: 352, outerY: 388, h: 30, pad: 8, xSize: 22, xGap: 6 };

// The squad screen's labels (names, title, dock buttons; session 48, user's pick): CAPITALS in the small font at 2x
// (crisp: its 8px grid doubled), so they match the small text. BEGIN DESCENT stays Ironslab.
export const squadLabel = (scene, x, y, str, color, extra = {}) =>
  scene.add.text(x, y, str.toUpperCase(), { fontFamily: UI.smallFont.family, fontSize: '16px', color, lineSpacing: 8, ...extra });
const G = SQUAD_VIEW.grid;

const text = (scene, x, y, str, color = UI.text) => scene.add.text(x, y, str, { fontFamily: FONT, fontSize: '8px', color });

export const squadGrid = {
  // The team perk as a short line ('+10% ATK').
  perkLine(def) {
    return perkMods({ def, level: 1 }).map((m) => `${m.percent !== undefined ? `+${m.percent}%` : `+${m.flat}`} ${STAT_SHORT[m.stat] || ({ skillDamage: 'skill dmg', regen: 'HP/s', dotDamage: 'DoT dmg' })[m.special] || m.special}`).join(', ');
  },

  // The tiles: every open hero, then the '?' (the locked hero closest to unlocking). hidden = locked heroes not shown.
  tileList() {
    // The starting heroes first (Knight, Rogue, Archer: unlocks.json start), then the others in heroes.json order
    // (user: Berserker next to Archer, not next to Knight).
    const order = [...unlocks.start, ...heroDefs.map((h) => h.id).filter((id) => !unlocks.start.includes(id))];
    // the heroes you own + ONE '?' tile for the next one to unlock: the row grows as you unlock (user, session 70:
    // 'start with four and expand, not all 10 slots all the time')
    const open = order.filter((id) => this.unlocked(id));
    const locked = heroDefs.length - open.length;
    const next = nextUnlock(heroDefs, this.progress, unlocks);
    return { ids: next ? [...open, next] : open, hidden: locked - (next ? 1 : 0) };
  },

  // The tile layout: { w, h, gap, rowGap, cols, scale }.
  gridDims() {
    return { w: G.w, h: G.h, gap: G.gap, rowGap: G.rowGap, cols: G.cols, scale: G.headScale };
  },

  // (Re)builds the row: every tile in a container (masked to the screen between the side gaps) that scrolls sideways;
  // the scroll bar and the 'n more heroes to find' line under it. Returns its parts (also kept in this.gridParts).
  buildGrid() {
    (this.gridParts || []).forEach((o) => o.destroy());
    const parts = (this.gridParts = []);
    this.tiles = new Map();
    const { ids, hidden } = this.tileList();
    const B = G.bar, viewW = GAME_WIDTH - 2 * G.side, M = (this.gridDim = this.gridDims());
    const perRow = Math.min(ids.length, M.cols), rows = Math.ceil(ids.length / perRow);
    const rowW = perRow * M.w + (perRow - 1) * M.gap, areaH = rows * M.h + (rows - 1) * M.rowGap;
    this.gridMax = Math.max(0, rowW - viewW); // how far the row can scroll
    const top = this.dockTop + G.tilesDy; // right under the box's hint line (the box grows with the rows: SquadScene.placeDock)
    this.gridTopY = top;
    const x0 = this.gridMax ? G.side : Math.round((GAME_WIDTH - rowW) / 2);
    const box = (this.gridBox = this.add.container(0, 0).setDepth(D.ui));
    ids.forEach((id, i) => { // rows of perRow; a short last row is centred
      const r = Math.floor(i / perRow), c = i % perRow, inRow = Math.min(perRow, ids.length - r * perRow);
      const rx = r ? Math.round((GAME_WIDTH - (inRow * M.w + (inRow - 1) * M.gap)) / 2) : x0;
      box.add(this.makeTile(id, rx + c * (M.w + M.gap), top + r * (M.h + M.rowGap), M.w, M.h));
    });
    this.gridAreaH = areaH;
    this.gridHidden = hidden;
    // The mask only when the row is wider than the screen and scrolls (never with 5 head tiles a row: everything
    // fits). A Phaser 4 mask is a filter: full-screen buffers made on the first frame and the whole row drawn through
    // them every frame, a cost on phones during the slide in (session 68).
    if (this.gridMax > 0) {
      const maskG = this.make.graphics({ add: false }).fillStyle(0xffffff, 1).fillRect(G.side - 2, top - 4, viewW + 4, areaH + 8);
      box.enableFilters().filters.external.addMask(maskG); // Phaser 4: masks are filters (setMask did nothing)
    }
    this.gridScroll = 0;
    this.gridBar = this.add.graphics().setDepth(D.ui);
    this.gridShade = this.add.graphics().setDepth(D.ui + 1); // the darker edges where more is hidden
    parts.push(box, this.gridBar, this.gridShade);
    this.gridTabs = [-1, 1].map((dir) => { // the arrow tabs: push in, scroll one tile along
      const H = G.hint, tx = dir < 0 ? G.side - H.tabGap - H.tabW : GAME_WIDTH - G.side + H.tabGap, ty = top + Math.round((areaH - H.tabH) / 2);
      const tg = this.add.graphics().setDepth(D.ui + 2);
      const tab = { dir, g: tg, x: tx, y: ty, pressed: false };
      tab.draw = () => {
        tg.clear();
        const more = dir < 0 ? this.gridScroll > 0 : this.gridScroll < this.gridMax;
        tab.hit.setVisible(more);
        if (!more) return;
        drawFlatButton(tg, tx, ty, H.tabW, H.tabH, { pressed: tab.pressed });
        const cx = tx + H.tabW / 2, cy = ty + H.tabH / 2 + (tab.pressed ? UI.press.sinkPx : 0); // a pixel arrow < or >
        tg.fillStyle(Number('0x' + buttonTextColor().slice(1)), 1);
        for (let i = 0; i < 3; i++) tg.fillRect(cx - dir * (2 - i) * 2 - 1, cy - 5 + i * 2, 2, 2).fillRect(cx - dir * (2 - i) * 2 - 1, cy + 3 - i * 2, 2, 2); // a small pixel < or >
      };
      tab.hit = this.add.zone(tx + H.tabW / 2, ty + H.tabH / 2, H.tabW + 12, H.tabH).setInteractive().setDepth(D.ui + 2);
      pressable(this, tab.hit, { redraw: (p) => { tab.pressed = p; tab.draw(); }, enabled: () => tab.hit.visible && !this.panel && !this.leaving,
        onTap: () => { const step = M.w + M.gap; this.glideGrid((Math.round(this.gridScroll / step) + dir) * step, G.hint.stepMs); } });
      parts.push(tg, tab.hit);
      return tab;
    });
    if (hidden > 0) parts.push(text(this, GAME_WIDTH / 2, top + areaH + B.gap + (this.gridMax ? B.h + 8 : 0), `${hidden} more heroes to find`, MUTE).setOrigin(0.5, 0).setDepth(D.ui));
    this.scrollGrid(0);
    if (this.gridMax && !this.gridNudged) { // once per visit: the row slides a little left and back (it can move)
      this.gridNudged = true;
      this.time.delayedCall(G.hint.nudgeDelayMs, () => {
        if (this.gridDrag || this.gridScroll) return;
        this.glideGrid(G.hint.nudgePx, G.hint.nudgeMs / 2, () => this.glideGrid(0, G.hint.nudgeMs / 2));
      });
    }
    return parts;
  },

  // Slides the row to x over ms (eased), then calls done.
  glideGrid(x, ms, done = null) {
    if (this.gridGlide) this.gridGlide.stop();
    const from = this.gridScroll, to = clamp(x, 0, this.gridMax);
    this.gridGlide = this.tweens.addCounter({ from: 0, to: 1, duration: ms, ease: 'Sine.easeInOut',
      onUpdate: (tw) => this.scrollGrid(from + (to - from) * tw.getValue()),
      onComplete: () => { this.gridGlide = null; if (done) done(); } });
  },

  // Scrolls the row to x (clamped, whole pixels) and redraws the scroll bar (hidden when nothing scrolls).
  scrollGrid(x) {
    this.gridScroll = clamp(Math.round(x), 0, this.gridMax);
    this.gridBox.x = -this.gridScroll;
    const B = G.bar, g = this.gridBar.clear(), sh = this.gridShade.clear(), H = G.hint;
    if (this.gridTabs) this.gridTabs.forEach((t) => t.draw());
    if (!this.gridMax) return;
    const y0 = this.gridTopY - 2, hh = this.gridAreaH + 4; // darker steps at an edge with more hidden behind it
    H.shade.forEach((a, k) => {
      if (this.gridScroll > 0) sh.fillStyle(0x000000, a).fillRect(G.side - 2 + k * H.shadeW, y0, H.shadeW, hh);
      if (this.gridScroll < this.gridMax) sh.fillStyle(0x000000, a).fillRect(GAME_WIDTH - G.side + 2 - (k + 1) * H.shadeW, y0, H.shadeW, hh);
    });
    const viewW = GAME_WIDTH - 2 * G.side, rowW = this.gridMax + viewW;
    const bx = Math.round((GAME_WIDTH - B.w) / 2), by = this.gridTopY + this.gridAreaH + B.gap;
    const tw = Math.max(16, Math.round((B.w * viewW) / rowW)), tx = bx + Math.round(((B.w - tw) * this.gridScroll) / this.gridMax);
    g.fillStyle(0x000000, 0.6).fillRect(bx - 1, by - 1, B.w + 2, B.h + 2).fillStyle(SQUAD_VIEW.tile.edge, 1).fillRect(bx, by, B.w, B.h);
    g.fillStyle(SQUAD_VIEW.tile.picked, 1).fillRect(tx, by, tw, B.h);
  },

  // Swiping the row (SquadScene.setupInput calls these): a drag past dragPx cancels the tile press under the finger.
  gridDown(p) {
    if (this.gridTabs && this.gridTabs.some((t) => t.hit.visible && Math.abs(p.x - t.hit.x) <= t.hit.width / 2)) return; // on an arrow tab
    if (this.gridGlide) { this.gridGlide.stop(); this.gridGlide = null; }
    if (!this.gridMax || this.panel || this.leaving || p.y < this.gridTopY || p.y > this.gridTopY + this.gridAreaH) return;
    this.gridDrag = { x: p.x, from: this.gridScroll, moved: false };
  },
  gridMove(p) {
    const d = this.gridDrag;
    if (!d || !p.isDown) return;
    if (!d.moved && Math.abs(p.x - d.x) > G.dragPx) { d.moved = true; for (const t of this.tiles.values()) t.hit.cancelPress(); }
    if (d.moved) this.scrollGrid(d.from - (p.x - d.x));
  },
  gridUp() { // a swipe ends on a whole tile
    const d = this.gridDrag;
    this.gridDrag = null;
    if (d && d.moved) { const step = this.gridDim.w + this.gridDim.gap; this.glideGrid(Math.round(this.gridScroll / step) * step, G.hint.stepMs); }
  },

  // One tile. Returns its parts; the tile goes in this.tiles.
  makeTile(id, x, y, w, h) {
    const def = dressed(heroDefs.find((d) => d.id === id), this.progress, shop.looks);
    const open = this.unlocked(id);
    const g = this.add.graphics().setDepth(D.ui);
    const M = this.gridDim, hp = def.parts.head;
    // Only the head picture (a Character of just the head part), its middle on the tile's middle; still (user: no bounce).
    const ch = new Character(this, x + w / 2 - hp.x * M.scale, y + h / 2 + 2 - hp.y * M.scale, { ...def, parts: { head: { ...hp, idle: undefined } }, anims: {} }).setDepth(D.ui);
    ch.setScale(M.scale);
    ch.setWash(SQUAD_VIEW.lockedWash, open ? 0 : 1);
    const mark = this.add.graphics().setDepth(D.ui + 1); // the check mark of a picked hero
    const out = [g, ch, mark];
    if (!open) { // the '?' tile: a big gold '?' over the grey head (its goal is on the card a tap opens)
      out.push(this.add.text(x + w / 2, y + h / 2, '?', { fontFamily: FONT, fontSize: '16px', color: UI.dim, stroke: '#000000', strokeThickness: 4 }).setOrigin(0.5).setDepth(D.ui + 1));
    }
    // NEW: a green tag drawn behind black text (a text backgroundColor is lost to the small font's pixel snapping).
    const tag = this.add.container(x + w / 2, y + h - 12).setDepth(D.ui + 1); // the NEW tag at the tile's foot
    tag.add([this.add.graphics().fillStyle(hexNum(UI.green), 1).fillRect(-16, 0, 32, 14), text(this, 1, 8, 'NEW', '#000000').setOrigin(0.5)]);
    out.push(tag);
    const tile = { id, g, ch, mark, tag, x, y, w, h, pressed: false, hit: null };
    tile.draw = () => {
      const picked = this.slots.includes(id);
      const C = SQUAD_VIEW.tile, T = UI.goldTheme;
      // an eight-sided tile; a picked hero's has the gold rim and a lit fill (the only gold on the screen)
      drawOct(g.clear(), x, y, w, h, picked ? C.picked : open ? C.edge : C.locked, tile.pressed ? C.pressed : picked ? T.pickedFill : open ? C.fill : T.offFill);
      mark.clear();
      if (picked) { // a gold check mark on a dark square over the top right corner (2px pixels)
        const mx = x + w - 14, my = y - 4;
        mark.fillStyle(T.outline, 1).fillRect(mx, my, 16, 12);
        mark.fillStyle(C.picked, 1);
        [[0, 4], [2, 6], [4, 4], [6, 2], [8, 0]].forEach(([dx, dy]) => mark.fillRect(mx + 3 + dx, my + 1 + dy, 2, 4));
      }
      tag.setVisible(open && !picked && this.isNew(id));
    };
    const hit = this.add.zone(x + w / 2, y + h / 2, w, h).setInteractive().setDepth(D.ui);
    pressable(this, hit, { redraw: (p) => { tile.pressed = p; tile.draw(); }, sink: [ch], onTap: () => this.openPanel(id), enabled: () => !this.panel && !this.leaving });
    tile.hit = hit;
    this.tiles.set(id, tile);
    tile.draw();
    return [...out, hit];
  },

  // The labels under the squad (NAMES): per slot a big name, the X button's graphics and a tap zone on it that sends
  // the hero back (it pushes in: pressable). Returns their parts.
  buildLabels() {
    const out = [];
    this.labels = this.L.slots.map((s, i) => {
      const big = squadLabel(this, 0, 0, '', UI.goldTheme.title).setOrigin(0.5).setDepth(D.ui + 1);
      const g = this.add.graphics().setDepth(D.ui);
      const hit = this.add.zone(0, 0, 10, 10).setInteractive().setDepth(D.ui + 1);
      const L = { big, g, hit, pressed: false };
      pressable(this, hit, {
        redraw: (p) => { L.pressed = p; this.drawLabel(i); },
        enabled: () => { const id = this.slots[i]; return !!id && !this.walkers.has(id) && !this.panel && !this.leaving; },
        onTap: () => { const id = this.slots[i]; if (id && !this.walkers.has(id)) this.sendBack(id); },
      });
      out.push(big, g);
      return L;
    });
    return out;
  },

  // A small pixel X (2px squares) centred on (cx, cy).
  drawX(g, cx, cy, color) {
    g.fillStyle(color, 1);
    for (let k = -2; k <= 2; k++) g.fillRect(cx + 2 * k - 1, cy + 2 * k - 1, 2, 2).fillRect(cx + 2 * k - 1, cy - 2 * k - 1, 2, 2);
  },

  // One slot's label (hidden while its hero walks, or with nobody there): the name on a dark plate with the X inside.
  drawLabel(i) {
    const L = this.labels[i], s = this.L.slots[i], id = this.slots[i], N = NAMES;
    const show = !!id && !this.walkers.has(id) && !this.descending;
    L.g.clear();
    L.big.setVisible(show);
    if (!show) { L.hit.setPosition(-50, -50); return; }
    const ink = Number('0x' + buttonTextColor().slice(1)), sink = L.pressed ? UI.press.sinkPx : 0, edge = SQUAD_VIEW.edge;
    L.big.setText(heroDefs.find((h) => h.id === id).name.toUpperCase());
    const y = (i === 1 ? N.middleY : N.outerY) + (this.nameDy || 0), xs = N.xSize;
    const w = Math.ceil(L.big.width) + N.xGap + xs + N.pad * 2 - 2;
    const left = clamp(s.x - w / 2, edge, GAME_WIDTH - edge - w), top = y - N.h / 2;
    this.drawPlate(L.g, left, top, w, N.h);
    L.big.setPosition(Math.round(left + N.pad + L.big.width / 2), y);
    const bx = Math.round(left + w - N.pad - xs + 4), by = Math.round(y - xs / 2);
    drawFlatButton(L.g, bx, by, xs, xs, { pressed: L.pressed });
    this.drawX(L.g, bx + xs / 2, by + xs / 2 + sink, ink);
    L.hit.setPosition(bx + xs / 2, by + xs / 2).setSize(xs + 12, xs + 12);
  },

  drawNames() {
    this.slots.forEach((id, i) => this.drawLabel(i));
  },

  // A dark plate like the quiet tiles (outline, edge, fill).
  drawPlate(g, x, y, w, h) {
    const C = SQUAD_VIEW.tile;
    g.fillStyle(UI.goldTheme.outline, 1).fillRect(x - 2, y - 2, w + 4, h + 4);
    g.fillStyle(C.edge, 1).fillRect(x, y, w, h).fillStyle(C.fill, 1).fillRect(x + 2, y + 2, w - 4, h - 4);
  },
};
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
