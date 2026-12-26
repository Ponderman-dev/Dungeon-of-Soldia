// Game-wide constants. Gameplay data (heroes, items...) goes in src/data/*.json, not here.
export const GAME_WIDTH = 390;
export const GAME_HEIGHT = 844;
export const BG_COLOR = '#14101f';

// Characters are designed on a ~32x32 pixel grid, then scaled up by this whole number.
export const CHAR_SCALE = 3;

// A shooter's built-in attack motion (no attack clip drawn): the weapon kicks up and the body leans back.
// kick = degrees, lean = pixels back (art pixels), up/back = ms for the kick and the return.
export const SHOOT_MOTION = { kick: 30, lean: 2, up: 70, back: 170 };
// The Cleric's Grace heal (built-in, when she has no `bless` clip): she hops up `lift` px with her staff raised
// `raise` degrees, holds it `hold` ms, then lowers it; she glows `glow` colour for `glowMs`.
export const BLESS_MOTION = { lift: 6, raise: 70, up: 120, hold: 220, down: 200, glow: 0xfff2a0, glowMs: 160 };

// Skill buttons: attack skills are red, support skills are green. face = the bright button face, edge = its darker
// rim and raised side (hud.js); ready = the same bright colour for cast bars and labels; idle = not ready.
export const SKILL_COLORS = {
  // deeper faces (user, session 70: 'the buttons feel too light coloured'; were c8525e / 52a892)
  attack: { ready: 0xa23644, idle: 0x47201b, face: 0xa23644, edge: 0x66182a },
  support: { ready: 0x2f7d6a, idle: 0x1b3d27, face: 0x2f7d6a, edge: 0x154a40 },
};

// The interface look (user's pick, session 6: "Classic RPG Window"): black windows with a white 2px line and stepped
// corners, white Ironslab text (the game's own pixel font), colour only where it means something. Drawing helpers: src/entities/uiKit.js.
export const UI = {
  font: "'Ironslab', monospace", // the game's own pixel font, packed into the game (src/assets/fonts), so it works offline
  // Scenes ask for 8 / 16 / 24px (the old Press Start 2P sizes); entities/uiKit.js gridPx() turns them into Ironslab's
  // crisp sizes: x scale, rounded to the px grid (8 -> 10, 16 -> 20, 24 -> 30).
  fontGrid: { px: 10, scale: 1.25 },
  // Small text (asked for at maxPx or less) uses Press Start 2P instead (user, session 21: Ironslab is hard to read
  // small; Pixelify Sans and Tiny5 were tried). Press Start 2P is drawn on an 8px grid: crisp at 8 / 16 / 24px. Letters
  // are drawn one by one on whole pixels and every edge pixel is snapped (alpha >= snap), so nothing blurs.
  smallFont: { family: "'SoldiaSmall', monospace", maxPx: 8, px: 8, snap: 110, letterSpacing: 0.01 },
  size: { small: 8, normal: 16, big: 24, huge: 32 },
  window: 0x000000, // window fill
  line: 0xffffff, // window line
  // THE NAVY LOOK (session 70, the UI upgrade; spec: docs/systems/ui.md 'UI UPGRADE: THE FINAL SPEC'). Was the Dusk
  // look (session 49, lavender + salmon + maroon: `git show 59c56f7:src/config.js`).
  text: '#f4e6c4', // cream
  dim: '#7c86a8', // disabled / hints
  soft: '#9aa3c0', // quiet labels (kind tags, Lv, the X of a squad name)
  gold: '#e8b84e', // ONLY what is selected or the one main choice; also rarity, stacks, important numbers
  fightGold: '#f6b49a', // fight pop-ups: crits, Lv labels, LEVEL UP, passive words (soft peach)
  red: '#f25a4a', // attack skills, damage; in menus only GIVE UP and SQUAD DEFEATED
  green: '#5fe36a', // support skills, heals
  pressed: 0xffffff, // a pressed window (drawn as goldTheme.pressedFill)
  pageBg: 0x0e0d1a, // every menu page's background (uiKit pageBackdrop) ...
  dither: [0x0e0d1a, 0x12111f, 4], // ... with a 2-colour checker: [base, checker colour, cell px]
  // THE THEME (keeps its old name goldTheme): navy boxes (fill, lit = strip / pressedFill) with one thin grey-blue line
  // (frame; lighter = stud), FLAT buttons with a line and no band under them. Gold (chosen / picked) only marks what is
  // selected. The MAIN button (EXPEDITION, BEGIN DESCENT) is flat crimson with a light edge; every other button is a
  // navy box. Drawn by uiKit (squareWindow, squareButton, drawOct).
  goldTheme: {
    outline: 0x0b0f20, frame: 0x46507a, frameDark: 0x2a3050, stud: 0x5a658f, fill: 0x141a2e, strip: 0x1b2240,
    stripLine: 0x46507a, slot: 0x0b0f20, chosen: 0xe8b84e, dim: 0x1a2036, dimEdge: 0x2a3050, pressedFill: 0x24305a,
    studs: false, square: true, flatEdge: true,
    // PRIMARY button (only THE main action of a screen: EXPEDITION, BEGIN DESCENT): flat crimson, light edge, cream text.
    button: 0xa32e2e, buttonEdge: 0xd2606a, buttonDark: 0x7a2222, buttonLight: 0xd2606a, buttonText: '#ffe9c8', title: '#f4e6c4',
    // SECONDARY buttons (every other button): a lit navy box with the grey-blue line, cream text.
    second: 0x24305a, secondEdge: 0x46507a, secondDark: 0x1b2240, secondLight: 0x5a658f, secondText: '#f4e6c4',
    // Quiet tiles + boxes (squad hero tiles, hero card boxes, name plates, header boxes): fill, edge, locked edge, a
    // picked tile's edge + fill, the card's body text. off* = a locked / switched-off box (menu pages).
    tileFill: 0x1e2746, tileEdge: 0x46507a, tileLocked: 0x2a3050, picked: 0xe8b84e, pickedFill: 0x3d4f8a, body: '#cfd3e6',
    offFill: 0x12162a, offEdge: 0x2a3050,
    band: 0x46507a, bandLight: 0x5a658f, bandDark: 0x2a3050, bandP: 0x46507a, bandLightP: 0x5a658f, bandDarkP: 0x2a3050,
  },
  // EIGHT-SIDED badges and tiles (uiKit drawOct): how far the corners are cut (px, in 2px steps) and the line's width.
  oct: { cut: 0, line: 2 }, // cut 0 = square corners (user, session 70: camp + squad had cut corners, the rest of the game square: all square now)
  // How a menu page (Glossary, Heroes, Leaders, Shop, Settings, Profile) comes and goes (uiKit pageEnter / pageLeave):
  // it slides in over the screen behind and back out the same side, motion.normal both ways (user, session 41: 'slides
  // from the side instead of appearing', then 'variationize, not all from one side'). from = the side each page comes
  // from, matching where its camp button sits ('left' | 'right' | 'top' | 'bottom'); a page opened over another page
  // (Glossary -> Heroes) comes from `overPage`; any other page from `fallback`.
  page: {
    from: { Glossary: 'left', Heroes: 'bottom', Leaders: 'bottom', Shop: 'right', Settings: 'top', Profile: 'top' },
    overPage: 'right', fallback: 'right',
  },
  // ONE MOTION LANGUAGE (docs/transition-plan.md; user, session 41: QUICK and snappy, tab content slides SIDEWAYS,
  // pop-ups DROP from above, sounds later). Every transition takes its time from here (systems/motion.js):
  // fast = tabs, buttons, pop-ups; normal = menu pages, sheets, scene fades; slow = big moves (camp <-> squad, into the
  // camp); story = the title's fly to the tower (only story moments may run past ~0.6s). Arriving things ease OUT,
  // leaving things ease IN, big camera moves ease in-out. popDropPx = how far a pop-up drops in from; slidePx = how
  // far tab content slides sideways.
  // Reward / book page cards (uiKit drawRarityFrame, rarityShine): the frame's dark outline, and the legendary shine
  // (a glint glintPx long runs round the frame in loopMs, then waits pauseMs; corner sparkles twinkle).
  cardOutline: 0x0e0a0c,
  cardShine: { glintPx: 28, loopMs: 1600, pauseMs: 900, twinkleMs: 700, twinkleGapMs: 1300 },
  // BUTTON PRESS (uiKit pressable / drawButton pressed, user session 47: 'look like it's being pushed'): while held,
  // the button face sinks in (dark inset band on top, no shine) and the label drops sinkPx; the action runs on
  // RELEASE, after the press has shown for at least holdMs (a very quick tap still shows the push).
  press: { sinkPx: 2, holdMs: 90, shade: 0x000000, shadeAlpha: 0.35, textAlpha: 0.7 },
  // (textAlpha = how much a pressed button's own words / icon fade, so they darken with the face: user, session 70)
  // BEVEL (user's pick A, session 70: 'buttons and boxes need a tactile feel'): every box and button is a raised tile:
  // a dark outline, then a light edge on its top and left and a dark edge on its bottom and right (px wide), mixed
  // from its own face colour (hi towards hiTint, lo towards black). Pressed = the two edges swap (pushed in).
  bevel: { px: 2, outline: 0x0b0f20, hiTint: 0xaebcff, hi: 0.22, lo: 0.45 },
  // (shade = the dark cover any onPress() button gets while held, session 49: 'every button responsive on the clicks')
  // FLAT BUTTON (uiKit drawFlatButton; the camp's look, session 44 'cleaner and sleeker', shared with the squad screen
  // session 47): gold line px, darker foot px, the gold band px of a banded main button (EXPEDITION, BEGIN DESCENT).
  flat: { line: 2, foot: 6, band: 8 },
  motion: {
    fast: 140, normal: 220, slow: 450, story: 1100,
    easeIn: 'Cubic.easeIn', easeOut: 'Cubic.easeOut', easeMove: 'Sine.easeInOut', easeDrop: 'Back.easeOut',
    popDropPx: 48, slidePx: 40,
  },
};

// NO WHITE FLASHES (user, 2026-12-25: 'white flashes needs to go'): a fighter's body is never painted white or nearly
// white (hits, burn / poison ticks, thorns, skill looks). The flinch clip, hit effect and number show the hit;
// coloured flashes (red crit, green heal...) stay. True for a colour that counts as white.
export const isWhiteFlash = (c) => Math.min((c >> 16) & 255, (c >> 8) & 255, c & 255) >= 0xb8;
