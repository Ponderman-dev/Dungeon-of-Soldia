// HOW TO PLAY tutorial rules (src/systems/tutorial.js, src/data/tutorial.json, the save's `tutorial` in progress.js).
import fs from 'fs';
import { emptyProgress, cleanProgress } from '../../src/systems/progress.js';
import { tutorialOn, tipsFor, markSeen, skipTutorial, endTutorialRun, resetTutorial, tipNumber } from '../../src/systems/tutorial.js';
const data = JSON.parse(fs.readFileSync(new URL('../../src/data/tutorial.json', import.meta.url)));
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);

const WHERE = ['camp', 'squad', 'battle', 'reward'];
const WHEN = ['open', 'fightStart', 'roomStart', 'skillReady', 'pick', 'assign', 'clear'];
const POINTS = ['none', 'expedition', 'begin', 'enemy', 'skill', 'hero', 'floor'];
const BAD = /[$;@\\^_{|}~]/; // missing from the font
ok('every tip has a known screen, moment and arrow target', data.steps.every((s) => WHERE.includes(s.where) && s.when.split('|').every((w) => WHEN.includes(w)) && POINTS.includes(s.point)));
ok('every tip has a title and text, no letters the font lacks', data.steps.every((s) => s.title && s.text && !BAD.test(s.title) && !BAD.test(s.text)));
ok('tip ids are unique', new Set(data.steps.map((s) => s.id)).size === data.steps.length);
ok('battle / reward tips stay inside the tutorial floors', data.steps.every((s) => !s.floor || s.floor <= data.rules.lastFloor));
const rooms = JSON.parse(fs.readFileSync(new URL('../../src/data/rooms.json', import.meta.url))).kinds;
ok('the tutorial room is a real room kind, inside the tutorial floors', !data.rules.room || (rooms[data.rules.room.kind] && data.rules.room.floor <= data.rules.lastFloor));
ok('every moment has a wait', data.steps.every((s) => s.when.split('|').every((w) => w in data.rules.delayMs)));

{ const p = emptyProgress();
  ok('a new player has the tutorial on', tutorialOn(p));
  const camp = tipsFor(p, data, 'camp', 'open');
  ok('the camp shows its tip(s)', camp.length > 0 && camp.every((s) => s.where === 'camp'));
  const f1 = tipsFor(p, data, 'battle', 'fightStart', 1);
  ok('floor 1 fight start: its tips in list order', f1.length > 0 && f1.every((s, i) => i === 0 || data.steps.indexOf(s) > data.steps.indexOf(f1[i - 1])));
  ok('...no later-floor tip on floor 1', f1.every((s) => (s.floor || 1) <= 1));
  for (const s of f1) markSeen(p, data, s.id);
  ok('a seen tip does not come back', tipsFor(p, data, 'battle', 'fightStart', 1).length === 0);
  const later = tipsFor(p, data, 'battle', 'fightStart', 3);
  ok('a later floor still shows a missed earlier-floor tip (floor 2 was a room)', later.some((s) => s.floor === 2));
  ok('a step listing two moments fires on either', tipsFor(p, data, 'battle', 'roomStart', 4).length > 0); }

{ const p = emptyProgress();
  for (const s of data.steps) markSeen(p, data, s.id);
  ok('the last tip ends the tutorial', !tutorialOn(p) && p.tutorial.done); }

{ const p = emptyProgress(); skipTutorial(p);
  ok('SKIP ends it: nothing more shows', !tutorialOn(p) && tipsFor(p, data, 'camp', 'open').length === 0); }

{ const p = emptyProgress(); markSeen(p, data, data.steps[0].id); endTutorialRun(p);
  ok('the first run ending ends it (first time only)', !tutorialOn(p));
  resetTutorial(p);
  ok('the TEST replay starts it again', tutorialOn(p) && p.tutorial.seen.length === 0); }

{ const old = emptyProgress(); delete old.tutorial; old.stats.runs = 4;
  ok('an old save that has played runs does not get the tutorial', !tutorialOn(cleanProgress(old)));
  const fresh = emptyProgress(); delete fresh.tutorial;
  ok('an old save with no runs gets it', tutorialOn(cleanProgress(fresh)));
  ok('a damaged tutorial entry is cleaned', JSON.stringify(cleanProgress({ tutorial: { done: 'yes', seen: [1, 'camp', 'camp'] } }).tutorial) === '{"done":false,"seen":["camp"]}'); }

ok('tip numbers count from 1', tipNumber(data, data.steps[0].id).n === 1 && tipNumber(data, data.steps[0].id).all === data.steps.length);
