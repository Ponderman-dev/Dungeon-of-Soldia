// The covered part of a hero shows as a silhouette (systems/silhouette.js).
import { KEY } from '../../src/systems/shieldFx.js';
import { hiddenCells } from '../../src/systems/silhouette.js';
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
const box = (x0, x1, y0, y1) => { const on = new Set(); for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) on.add(KEY(x, y)); return on; };
const at = (on, x, y, more = {}) => ({ on, x, y, gx: 0, gy: 0, dir: 1, sx: 3, sy: 3, ...more });
const me = at(box(-5, 4, -20, -1), 100, 200);
ok('nobody in front: nothing is drawn', hiddenCells(me, []).length === 0 && hiddenCells(me, [at(box(-5, 4, -20, -1), 200, 200)]).length === 0);
const half = hiddenCells(me, [at(box(-5, 4, -20, -1), 115, 200)]); // 5 pixels to the right: covers the right half
ok('only the covered part', half.length === 100 && half.every(([x]) => x >= 0));
ok('the outer rim is marked, the middle is not', half.some((c) => c[2]) && half.some((c) => !c[2]) && half.every(([x, y, e]) => e === (x === 4 || y === -20 || y === -1)));
const left = hiddenCells({ ...me, dir: -1 }, [at(box(-5, 4, -20, -1), 115, 200)]);
ok('facing left: still the right half of the screen', left.length === 100 && left.every(([x]) => x >= 0));
ok('a bigger fighter in front (a boss) covers more', hiddenCells(me, [at(box(-5, 4, -20, -1), 100, 200, { sx: 6, sy: 6 })]).length === 200);
ok('a cell hidden by two fighters is drawn once', hiddenCells(me, [at(box(-5, 4, -20, -1), 100, 200), at(box(-5, 4, -20, -1), 100, 200)]).length === 200);
ok('never over another hero who stands in front', hiddenCells(me, [at(box(-5, 4, -20, -1), 100, 200)], [at(box(-5, 4, -20, -1), 115, 200)]).every(([x]) => x < 0));
