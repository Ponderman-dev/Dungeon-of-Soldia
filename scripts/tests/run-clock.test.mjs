// The run's play time (systems/runClock.js): it stands still in the pause window and while the app is in the background.
import { newRunClock } from '../../src/systems/runClock.js';
const ok = (name, cond, extra = '') => console.log(cond ? 'PASS' : 'FAIL', name, extra);
let t = 1000; const c = newRunClock(500, () => t);
t += 100; ok('it runs on from the time a resurrected run had', c.ms() === 600);
c.hold('pause'); t += 1000; ok('paused: it stands still', c.ms() === 600);
c.hold('hidden'); t += 1000; c.release('pause'); t += 1000; ok('paused, then the phone locked: still held until both are over', c.ms() === 600);
c.release('hidden'); t += 50; ok('it goes on after that, nothing counted twice', c.ms() === 650);
c.release('pause'); t += 50; ok('a release without a hold changes nothing', c.ms() === 700);
