// Demo pages (built with VITE_DEMO): 'house' = the Monster House demo (npm run build:house-demo, starts on floor 61,
// every fight a Monster House), 'brood' = the Brood Mother demo (npm run build:brood-demo, floor 40 again and again).
// Each starts with a real squad saved by scripts/tests/make-demo-squad.mjs.
// 'sim' = the ANIMATION SIMULATOR (npm run build:sim-demo, session 66): straight into a fight, the same floor again and
// again with the squad in demoSquadSim.json, no title, no rewards, no defeat screen (a lost or costly fight just starts over).
import houseSquad from '../data/demoSquad.json';
import broodSquad from '../data/demoSquadBrood.json';
import simSquad from '../data/demoSquadSim.json';

export const DEMO = import.meta.env.VITE_DEMO || null;
export const SIM = DEMO === 'sim';
// The simulator's squads take turns: nextSimSquad() moves on to the next one (the scene restarts after calling it).
const simState = { floor: 0, heroes: [], at: -1, wins: 0, need: 1 };
export function nextSimSquad() {
  simState.at = (simState.at + 1) % simSquad.squads.length;
  const q = simSquad.squads[simState.at];
  Object.assign(simState, { wins: 0, need: q.wins, floor: q.floor, lineup: q.enemies || null, heroes: q.heroes.map((id) => ({ id, level: q.level, items: [], pages: [[], []] })) });
}
// A floor was cleared on the simulator page: true = this squad goes on, false = the next squad's turn (already picked).
export function simWon(allAlive) {
  simState.wins += 1;
  if (allAlive && simState.wins < simState.need) return true;
  nextSimSquad();
  return false;
}
if (SIM) nextSimSquad();
export const demoSquad = SIM ? simState : DEMO === 'brood' ? broodSquad : houseSquad;
