// The four suits, their cycle, and the deck both duelists draw from.
import { shuffle } from './rng.js';

export const SUITS = {
  ember: { id: 'ember', name: 'Ember', beats: 'thorn', color: '#ff7a2f', deep: '#7a2408', ability: 'BURN +2 damage on a win', word: 'Burn' },
  thorn: { id: 'thorn', name: 'Thorn', beats: 'gale', color: '#7ee06b', deep: '#1d4d16', ability: 'THORNS reflect 2 on a loss', word: 'Thorns' },
  gale:  { id: 'gale',  name: 'Gale',  beats: 'tide', color: '#c9a7ff', deep: '#3c2066', ability: 'SWIFT +2 power if cost 2 or less', word: 'Swift' },
  tide:  { id: 'tide',  name: 'Tide',  beats: 'ember', color: '#37c8e8', deep: '#0b4356', ability: 'MEND heal 3 on a win', word: 'Mend' },
};
export const SUIT_ORDER = ['ember', 'thorn', 'gale', 'tide'];

const NAMES = {
  ember: ['Cinder Imp', 'Ash Herald', 'Coal Sprite', 'Flare Dancer', 'Magma Hound', 'Pyre Knight', 'Sun Eater', 'Volcano Heart'],
  thorn: ['Bramble Cub', 'Moss Warden', 'Briar Archer', 'Root Singer', 'Venom Bloom', 'Thorn Matriarch', 'Oldwood Giant', 'Worldroot'],
  gale: ['Dust Moth', 'Kite Runner', 'Storm Finch', 'Cyclone Fox', 'Sky Dancer', 'Tempest Roc', 'Hurricane Saint', 'The Last Wind'],
  tide: ['Puddle Sprite', 'Reef Singer', 'Mist Heron', 'Wave Rider', 'Pearl Leviathan', 'Abyss Lantern', 'Moon Tide', 'The Deep Itself'],
};

// Power runs 2..10. Cost is what you pay from 6 energy; what is left
// unspent becomes your guard for the clash, so cheap cards defend.
export function buildDeck(rng) {
  const cards = [];
  let uid = 0;
  for (const suitId of SUIT_ORDER) {
    const powers = [2, 3, 4, 5, 6, 7, 8, 10];
    powers.forEach((power, i) => {
      cards.push({
        uid: uid++,
        suit: suitId,
        power,
        cost: Math.max(1, Math.ceil(power / 2)),
        name: NAMES[suitId][i],
      });
    });
  }
  return shuffle(cards, rng);
}

export function suitBonus(attacker, defender) {
  return SUITS[attacker.suit].beats === defender.suit ? 3 : 0;
}

export function clashPower(card, foeCard) {
  let total = card.power + suitBonus(card, foeCard);
  if (card.suit === 'gale' && card.cost <= 2) total += 2;
  return total;
}
