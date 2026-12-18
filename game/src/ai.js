// The rival duelist. Her hand is face up, so her thinking is readable:
// she weighs raw power, the suit cycle against your strongest suit,
// and how much guard a cheap card leaves her.
import { clashPower, SUITS } from './deck.js';

export function chooseRivalCard(state, rng) {
  const affordable = state.rivalHand.filter((c) => c.cost <= state.energy);
  const pool = affordable.length ? affordable : state.rivalHand;
  let best = pool[0];
  let bestScore = -Infinity;
  for (const card of pool) {
    let score = card.power * 1.6 - card.cost * 0.9;
    // Counter the suit you are most likely to lead with.
    for (const yours of state.playerHand) {
      if (SUITS[card.suit].beats === yours.suit) score += 0.55;
      if (SUITS[yours.suit].beats === card.suit) score -= 0.4;
    }
    // Behind on life she gambles on power; ahead, she banks guard.
    if (state.rivalLife < state.playerLife) score += card.power * 0.35;
    else score += (state.energy - card.cost) * 0.8;
    if (state.playerLife <= 8) score += card.power * 0.8; // go for the finish
    score += rng() * 2.2; // a little theatre, never fully predictable
    if (score > bestScore) { bestScore = score; best = card; }
  }
  return best;
}

export function rivalIntent(state) {
  // The suit she holds most of is the suit she is leaning toward.
  const counts = {};
  for (const c of state.rivalHand) counts[c.suit] = (counts[c.suit] || 0) + 1;
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
}

export { clashPower };
