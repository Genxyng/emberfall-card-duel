// Duel state and the clash rules. Pure logic, no DOM in here.
import { buildDeck, clashPower, SUITS } from './deck.js';
import { chooseRivalCard } from './ai.js';

export const MAX_LIFE = 26;
export const ENERGY = 6;
export const HAND_SIZE = 5;

export function newDuel(rng) {
  const deck = buildDeck(rng);
  return {
    phase: 'title', // title | play | clash | win | lose
    round: 1,
    energy: ENERGY,
    playerLife: MAX_LIFE,
    rivalLife: MAX_LIFE,
    playerHand: deck.splice(0, HAND_SIZE),
    rivalHand: deck.splice(0, HAND_SIZE),
    deck,
    discard: [],
    focus: 2,
    burned: false,
    lastClash: null,
    log: 'Pick a card. Unspent energy becomes your guard.',
    score: 0,
    clashesWon: 0,
    damageDealt: 0,
  };
}

function draw(state, hand) {
  while (hand.length < HAND_SIZE) {
    if (!state.deck.length) {
      state.deck = state.discard.splice(0);
      if (!state.deck.length) break;
    }
    hand.push(state.deck.pop());
  }
}

export function burnCard(state, index) {
  // Once per round, trade a card you do not want for a fresh draw.
  if (state.phase !== 'play' || state.burned) return false;
  const [gone] = state.playerHand.splice(index, 1);
  if (!gone) return false;
  state.discard.push(gone);
  state.burned = true;
  draw(state, state.playerHand);
  state.log = `You burned ${gone.name} and drew again.`;
  return true;
}

export function playCard(state, index, rng) {
  if (state.phase !== 'play') return null;
  const mine = state.playerHand[index];
  if (!mine || mine.cost > state.energy) return null;
  const hers = chooseRivalCard(state, rng);
  state.playerHand.splice(index, 1);
  state.rivalHand.splice(state.rivalHand.indexOf(hers), 1);

  const myTotal = clashPower(mine, hers);
  const herTotal = clashPower(hers, mine);
  const myGuard = state.energy - mine.cost;
  const herGuard = state.energy - hers.cost;
  let damageToRival = 0;
  let damageToPlayer = 0;
  let note = '';

  if (myTotal > herTotal) {
    damageToRival = Math.max(1, myTotal - herTotal + 3 - Math.floor(herGuard / 2));
    if (mine.suit === 'ember') { damageToRival += 2; note = 'Burn bites for +2.'; }
    if (mine.suit === 'tide') { state.playerLife = Math.min(MAX_LIFE, state.playerLife + 3); note = 'Mend restores 3 life.'; }
    if (hers.suit === 'thorn') { damageToPlayer += 2; note = 'Her thorns reflect 2.'; }
    state.clashesWon++;
  } else if (herTotal > myTotal) {
    damageToPlayer = Math.max(1, herTotal - myTotal + 3 - Math.floor(myGuard / 2));
    if (hers.suit === 'ember') { damageToPlayer += 2; note = 'Her burn bites for +2.'; }
    if (hers.suit === 'tide') { state.rivalLife = Math.min(MAX_LIFE, state.rivalLife + 3); note = 'She mends 3 life.'; }
    if (mine.suit === 'thorn') { damageToRival += 2; note = 'Your thorns reflect 2.'; }
  } else {
    note = 'A dead-even clash. Nobody bleeds.';
  }

  state.rivalLife -= damageToRival;
  state.playerLife -= damageToPlayer;
  state.damageDealt += damageToRival;
  state.score = state.damageDealt * 10 + state.clashesWon * 25;
  state.lastClash = { mine, hers, myTotal, herTotal, myGuard, herGuard, damageToRival, damageToPlayer, note };
  state.discard.push(mine, hers);
  state.phase = 'clash';
  state.log = note || (damageToRival > damageToPlayer ? 'Your card takes the clash.' : 'Her card takes the clash.');
  return state.lastClash;
}

export function nextRound(state) {
  if (state.rivalLife <= 0 && state.playerLife > 0) { state.phase = 'win'; return; }
  if (state.playerLife <= 0) { state.phase = 'lose'; return; }
  state.round++;
  state.burned = false;
  state.focus = Math.min(state.focus, HAND_SIZE - 1);
  draw(state, state.playerHand);
  draw(state, state.rivalHand);
  state.phase = 'play';
  state.log = `Round ${state.round}. Her hand is open — read it, then strike.`;
}

export function suitBeatsLine() {
  return ['tide', 'ember', 'thorn', 'gale']
    .map((id) => SUITS[id].name)
    .join(' beats ') + ' beats Tide';
}
