// Every camp menu keeps the same top row, side margins and tab row (the tidy round of 2026-12-26).
import fs from 'fs';
const r = (f) => JSON.parse(fs.readFileSync(new URL('../../src/data/' + f + '.json', import.meta.url))).layout;
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const menus = ['glossary', 'settings', 'quests', 'profile', 'shop', 'heroPage'], first = r(menus[0]), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
for (const m of menus) ok(`${m}: the back box and the side margin of every menu`, same(r(m).back, first.back) && r(m).side === first.side && r(m).back.x === r(m).side);
for (const m of ['settings', 'shop']) ok(`${m}: the same tab row as the Glossary`, same(r(m).tabs, first.tabs));
