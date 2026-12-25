// Fight pop-ups (systems/popNumbers.js): hits close together become one running number; rows never pile up.
import fs from 'fs';
import { addHit, hitText, runSize, freeRow } from '../../src/systems/popNumbers.js';
const P = JSON.parse(fs.readFileSync(new URL('../../src/data/combat.json', import.meta.url))).popups;
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const hit = (amount, o = {}) => ({ amount, color: '#ffffff', mult: 1, ...o });
let a = addHit(null, hit(10), 0, P);
ok('the first hit starts a number', !a.joined && hitText(a.run) === '10');
const b = addHit(a.run, hit(30, { color: '#ff0000' }), P.collectMs - 1, P);
ok('a hit soon after adds up, in the colour of the biggest hit', b.joined && hitText(b.run) === '40' && b.run.color === '#ff0000');
ok('a pause ends the number: the next hit starts a fresh one', !addHit(b.run, hit(5), b.run.end, P).joined);
let run = null, now = 0, joins = 0;
for (; now < P.collectMaxMs; now += 100) { const q = addHit(run, hit(10), now, P); run = q.run; joins += q.joined ? 1 : 0; }
ok('hits that keep landing keep one number rolling', joins === P.collectMaxMs / 100 - 1 && run.total === 10 * P.collectMaxMs / 100);
ok('but not for the whole fight', !addHit(run, hit(10), P.collectMaxMs, P).joined);
const streak = (n, o) => { let q = null; for (let i = 0; i < n; i++) q = addHit(q, hit(1, o), i, P).run; return runSize(q, P); };
ok('a streak grows the number: small, big, huge', streak(1) === 0 && streak(P.bigHits) === 1 && streak(P.hugeHits) === 2);
ok('damage over time never makes a streak', streak(P.hugeHits * 2, { tick: true }) === 0);
a = addHit(null, hit(50), 0, P);
const c = addHit(a.run, hit(8, { color: '#ffd000', big: true }), 10, P);
ok('a small crit or skill hit makes the number big, in its colour', runSize(c.run, P) === 1 && c.run.color === '#ffd000');
ok('! = a weakness was hit, ... = every hit was resisted', hitText(addHit(null, hit(5, { mult: 1.5 }), 0, P).run) === '5!'
  && hitText(addHit(null, hit(5, { mult: 0.5 }), 0, P).run) === '5...'
  && hitText(addHit(addHit(null, hit(5, { mult: 0.5 }), 0, P).run, hit(5), 1, P).run) === '10');
ok('small fractions add up before rounding', hitText(addHit(addHit(null, hit(0.4), 0, P).run, hit(0.4), 1, P).run, '+') === '+1');
ok('a pop-up takes the lowest free row, -1 when all are taken', freeRow([], 0, 3) === 0 && freeRow([100, 50], 60, 3) === 1 && freeRow([9, 9, 9], 0, 3) === -1);
