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
export const demoSquad = SIM ? simSquad : DEMO === 'brood' ? broodSquad : houseSquad;
