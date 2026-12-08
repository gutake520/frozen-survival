import { PHASES } from '../data/balance.js';
export function phaseName(time) { return PHASES[time.phase]; }
export function advancePhase(time) {
  time.phase += 1;
  if (time.phase === PHASES.length) { time.phase = 0; time.day += 1; }
}
