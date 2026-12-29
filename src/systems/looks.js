// Hero looks (skins), no Phaser. A look = the hero's parts REDRAWN with new shapes (shop.json looks[].parts, drawn in
// scripts/art/skins/draw.mjs). Same part names and turning points as the hero, so every animation clip works on it.
// Also the shop's daily deals (picked from the date).

import { ownsGenesis } from './seeker.js';

// The body's width / height in character pixels, weapon left out.
const bodyParts = (parts) => Object.entries(parts).filter(([n]) => n !== 'weapon').map(([, p]) => p);
const widthOf = (parts) => { const b = bodyParts(parts); return Math.max(...b.map((p) => p.x + p.w / 2)) - Math.min(...b.map((p) => p.x - p.w / 2)); };
const topOf = (parts) => Math.max(...bodyParts(parts).map((p) => p.h / 2 - p.y));

// A copy of hero `def` wearing `look` (null = the hero as is). ONLY the picture changes. The fight measures a fighter by
// its art (BattleState.bodySize: reach, pushing), so `bodyWidth` keeps the hero's own width: wings must never give reach.
// `lookHeight` = how tall the skin is drawn (health bar and words above the head); `height` (rules) stays the hero's.
export function lookDef(def, look) {
  return look && look.parts ? { ...def, parts: look.parts, bodyWidth: def.bodyWidth || widthOf(def.parts), lookHeight: topOf(look.parts) } : def;
}

// How tall a character is drawn: what stands above its head (health bar, words) starts here.
export const headHeight = (def) => def.lookHeight || def.height;

// ---- owning a look ----

// TEST builds open every look (user: 'make them unlocked'; main.js turns it on). Store / playtest builds never do.
let allOpen = false;
export function openAllLooks(on = true) { allOpen = on; }
// Owned = bought / earned (progress.looks); a Genesis skin only while the player is a Seeker owner.
export const ownsLook = (look, progress) => allOpen || (look.seeker ? ownsGenesis(look, progress) : ((progress && progress.looks) || []).includes(look.id));

// ---- wearing a look: progress.wearing = { hero id: look id }; no entry = CLASSIC, the hero as is ----

// The look hero `heroId` wears, or null. Only an OWNED look of that very hero counts (a save can be edited by hand).
export function wornLook(heroId, progress, looks) {
  const id = progress && progress.wearing && progress.wearing[heroId];
  const look = id && looks.find((l) => l.id === id && l.hero === heroId);
  return look && ownsLook(look, progress) ? look : null;
}

// Puts a look on its hero (lookId null = takes it off). Returns false (nothing changed) if it is not owned / not theirs.
export function wearLook(progress, heroId, lookId, looks) {
  const wearing = { ...(progress.wearing || {}) };
  if (lookId === null) delete wearing[heroId];
  else {
    const look = looks.find((l) => l.id === lookId && l.hero === heroId);
    if (!look || !ownsLook(look, progress)) return false;
    wearing[heroId] = lookId;
  }
  progress.wearing = wearing;
  return true;
}

// Hero `def` as the player dressed them: what every screen that shows the player's own hero draws.
export const dressed = (def, progress, looks) => lookDef(def, wornLook(def.id, progress, looks));

// What the shop sells: every look but the Seeker ones (free for owners of a Seeker phone) and the ones earned by playing (free, Champions).
export const forSale = (looks) => looks.filter((l) => !l.seeker && !l.free && !l.earned);

// Today's deals: `count` different looks picked from the day's number, each with a discount. Returns
// [{ look, discount, price }]. `day` = days since 1970 (local), so deals change at midnight.
export function dailyDeals(looks, deals, day) {
  let seed = (day * 2654435761) >>> 0;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const pool = looks.slice(), out = [];
  while (out.length < deals.count && pool.length) {
    const look = pool.splice(Math.floor(rnd() * pool.length), 1)[0], discount = deals.discounts[out.length % deals.discounts.length];
    out.push({ look, discount, price: Math.round((look.price * (100 - discount)) / 100 / 10) * 10 });
  }
  return out;
}

// Days since 1970 in the phone's own time zone.
export function localDay(now = new Date()) {
  return Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 86400000);
}

// Has a new day begun since `saved`? Only a LATER date counts: turning the phone's date back and forth must not give the
// daily tokens and quests again and again. (Turning it ever further ahead still works: only a server could tell.)
export const isNewDay = (saved, day) => day > saved;
// A saved day more than this far in the future = the clock was wrong once; it is mended on load (progress.js mendDays).
export const CLOCK_BACK_DAYS = 2;
