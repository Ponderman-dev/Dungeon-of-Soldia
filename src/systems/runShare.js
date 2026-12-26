// A whole run packed into one short text (no Phaser), kept in the save per run (progress.stats.recentRuns `share`): it is
// what Profile > RUNS reads when a run is tapped (savedSummary). Made by packRun from a finishRun summary. Players no longer
// see or copy it (user, 2026-12-26); one copied before that: `node scripts/read-run.mjs <code>`.
//   SOL-XXXX-XXXX-XXXX.1.<version>.<run>.<hero>.<hero>.<hero>.<bosses>.<check>       (. between parts, - inside one)
//   version = 0-2-8 | run = floor-kills-seconds | bosses = id-floor-seconds repeated (0 = none)
//   hero = id-damage-healing-taken-kills-fellFloor-killer-items (killer 0 = unknown; items = tag + 2 for the copies, 0 = none)
// Numbers are base 36. Ids are 4-letter tags worked out from the id itself (idTag), so old codes still read after the
// data files are re-ordered or grow. `check` catches a cut-off or mistyped code. It is NOT proof against cheating.
import { OLD_HERO_IDS } from './oldIds.js';

const FORMAT = '1';
const n36 = (n) => Math.max(0, Math.round(n || 0)).toString(36).toUpperCase();
const from36 = (s) => (/^[0-9A-Z]+$/.test(s || '') ? parseInt(s, 36) : NaN);

function hash(str) { // FNV-1a, 32 bit
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 0x01000193) >>> 0;
  return h;
}
const tag4 = (str) => (hash(str) % 36 ** 4).toString(36).toUpperCase().padStart(4, '0');
export const idTag = (id) => tag4(id);

export function packRun(summary, version = '0') {
  const heroes = summary.heroes.map((h) => [
    idTag(h.id), n36(h.damage), n36(h.healing), n36(h.taken), n36(h.kills), n36(h.fellFloor), h.killer ? idTag(h.killer.id) : '0',
    h.items.map((id) => idTag(id) + n36(Math.min((h.copies && h.copies[id]) || 1, 36 ** 2 - 1)).padStart(2, '0')).join('') || '0',
  ].join('-'));
  const bosses = summary.bosses.map((b) => `${idTag(b.id)}-${n36(b.floor)}-${n36(b.ms / 1000)}`).join('-') || '0';
  const body = [summary.code, FORMAT, String(version).replace(/[^0-9A-Za-z]+/g, '-').toUpperCase(),
    `${n36(summary.floor)}-${n36(summary.kills)}-${n36(summary.ms / 1000)}`, ...heroes, bosses].join('.');
  return `${body}.${tag4(body)}`;
}

// Reads a code back. `ids` = every hero, item and enemy id (an id no longer in the game reads as '?TAG').
// { ok: false, why, code } when there is no run in it; else { ok, code, version, floor, kills, ms, heroes, bosses }.
export function readRun(text, ids = []) {
  const str = String(text || '').replace(/\s+/g, '').toUpperCase(); // chat apps may break a long code over lines
  const code = (/^(?:RUN)?(SOL(?:-[2-9A-HJKMNP-Z]{4}){3})(?=\.|$)/.exec(str) || [])[1] || null;
  if (!code) return { ok: false, why: 'not a run code', code };
  const body = str.slice(str.indexOf(code));
  if (body === code) return { ok: false, why: 'short code: a name only, the run is not in it', code };
  const parts = body.split('.'), check = parts.pop();
  if (check !== tag4(parts.join('.'))) return { ok: false, why: 'the code is cut off or has a typo', code };
  if (parts[1] !== FORMAT) return { ok: false, why: `made by another game version (format ${parts[1]})`, code };
  const old = Object.entries(OLD_HERO_IDS).filter(([, id]) => ids.includes(id)).map(([was, id]) => [idTag(was), id]); // codes from before a rename
  const byTag = new Map([...old, ...ids.map((id) => [idTag(id), id])]), name = (t) => byTag.get(t) || `?${t}`;
  const [floor, kills, sec] = parts[3].split('-').map(from36);
  const heroes = parts.slice(4, -1).map((p) => {
    const [id, damage, healing, taken, killed, fell, killer, held] = p.split('-');
    const items = held === '0' ? [] : (held.match(/.{6}/g) || []).map((t) => ({ id: name(t.slice(0, 4)), copies: from36(t.slice(4)) }));
    return { id: name(id), damage: from36(damage), healing: from36(healing), taken: from36(taken), kills: from36(killed), fellFloor: from36(fell), killer: killer === '0' ? null : name(killer), items };
  });
  const b = parts.at(-1) === '0' ? [] : parts.at(-1).split('-'), bosses = [];
  for (let i = 0; i + 2 < b.length; i += 3) bosses.push({ id: name(b[i]), floor: from36(b[i + 1]), ms: from36(b[i + 2]) * 1000 });
  return { ok: true, code, version: parts[2].replace(/-/g, '.'), floor, kills, ms: sec * 1000, heroes, bosses };
}

// A saved run (progress.stats.recentRuns) as a summary like finishRun's, for entities/runSummary.js; null when only its
// floor / time / kills were kept (runs from before 2026-12-24). heroes / items / enemies = the data files.
export function savedSummary(run, { heroes, items, enemies }) {
  const r = run.share ? readRun(run.share, [...heroes.map((h) => h.id), ...Object.keys(items), ...Object.keys(enemies)]) : null;
  if (!r || !r.ok) return null;
  const foe = (id) => ({ id, name: enemies[id] ? enemies[id].name : '???' }); // ??? = no longer in the game
  const squad = r.heroes.map((h) => ({ ...h, def: heroes.find((d) => d.id === h.id) })).filter((h) => h.def);
  if (!squad.length) return null;
  return {
    floor: r.floor, kills: r.kills, ms: r.ms,
    heroes: squad.map(({ def, ...h }) => ({ ...h, name: def.name, killer: h.killer && foe(h.killer), items: h.items.map((i) => i.id), copies: Object.fromEntries(h.items.map((i) => [i.id, i.copies])) })),
    bosses: r.bosses.map((b) => ({ ...b, ...foe(b.id) })), nextBoss: null,
  };
}
