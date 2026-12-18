// Everything the eye sees: the obsidian table, both open hands,
// the clash arena in the middle, and the title / win / loss veils.
import { SUITS, SUIT_ORDER } from './deck.js';
import { MAX_LIFE } from './state.js';
import { rivalIntent } from './ai.js';

const GLYPH = {
  ember: '<svg viewBox="0 0 100 100"><path d="M50 4 C58 26 84 38 84 64 a34 34 0 1 1 -68 0 C16 42 34 34 40 18 C44 28 48 32 52 34 C48 24 48 14 50 4Z"/></svg>',
  tide: '<svg viewBox="0 0 100 100"><path d="M6 38 q14 -18 28 0 t28 0 t28 0 l0 16 q-14 -18 -28 0 t-28 0 t-28 0Z"/><path d="M6 68 q14 -18 28 0 t28 0 t28 0 l0 14 q-14 -18 -28 0 t-28 0 t-28 0Z" opacity=".55"/></svg>',
  thorn: '<svg viewBox="0 0 100 100"><path d="M50 96 C20 78 12 44 22 8 C56 14 82 36 82 66 C82 86 68 96 50 96Z"/><path d="M30 84 C42 58 56 38 74 22" stroke="#0c2410" stroke-width="6" fill="none"/></svg>',
  gale: '<svg viewBox="0 0 100 100"><path d="M14 34 h44 a16 16 0 1 0 -16 -16" fill="none" stroke-width="11" stroke-linecap="round"/><path d="M8 58 h62 a16 16 0 1 1 -16 16" fill="none" stroke-width="11" stroke-linecap="round"/></svg>',
};

export function suitGlyph(suit, cls = '') {
  return `<span class="glyph ${cls}" style="color:${SUITS[suit].color};fill:${SUITS[suit].color};stroke:${SUITS[suit].color}">${GLYPH[suit]}</span>`;
}

function cardHtml(card, opts = {}) {
  const s = SUITS[card.suit];
  const cls = ['card', opts.small ? 'small' : '', opts.focused ? 'focused' : '',
    opts.dim ? 'dim' : '', opts.clash ? 'clash-card' : ''].join(' ');
  const key = opts.key ? `<span class="keyhint">${opts.key}</span>` : '';
  return `<article class="${cls}" data-index="${opts.index ?? ''}" style="--suit:${s.color};--deep:${s.deep}"
      aria-label="${card.name}, ${s.name}, power ${card.power}, cost ${card.cost}">
    <header><span class="cost" title="energy cost">${card.cost}</span>${suitGlyph(card.suit, 'mini')}<span class="suitname">${s.name}</span></header>
    <div class="art">${suitGlyph(card.suit, 'big')}</div>
    <div class="power">${card.power}</div>
    <h3>${card.name}</h3>
    <p class="ability">${s.ability}</p>${key}
  </article>`;
}

function lifeBar(life, side) {
  const pct = Math.max(0, Math.min(100, (life / MAX_LIFE) * 100));
  return `<div class="life ${side}"><div class="life-num">${Math.max(0, life)}</div>
    <div class="life-track"><div class="life-fill" style="width:${pct}%"></div></div>
    <div class="life-label">LIFE</div></div>`;
}

function cycleStrip() {
  const order = ['tide', 'ember', 'thorn', 'gale'];
  return `<div class="cycle">${order.map((id) =>
    `<span class="cycle-suit" style="color:${SUITS[id].color}">${suitGlyph(id, 'mini')}${SUITS[id].name}</span><span class="beats">beats</span>`
  ).join('')}<span class="cycle-suit" style="color:${SUITS.tide.color}">${suitGlyph('tide', 'mini')}Tide</span>
  <span class="cycle-note">suit advantage +3</span></div>`;
}

function arena(state) {
  const c = state.lastClash;
  if (!c) {
    return `<div class="arena empty"><div class="arena-word">CLASH</div>
      <p>Both cards land here at once.<br>Higher total wounds. Leftover energy guards.</p></div>`;
  }
  const verdict = c.myTotal === c.herTotal ? 'EVEN'
    : c.myTotal > c.herTotal ? `YOU WIN THE CLASH · ${c.damageToRival} DAMAGE`
    : `SHE WINS THE CLASH · ${c.damageToPlayer} DAMAGE`;
  return `<div class="arena">
    <div class="clash-side">${cardHtml(c.hers, { small: true, clash: true })}<div class="total">${c.herTotal}</div></div>
    <div class="versus">VS<div class="verdict">${verdict}</div><p>${c.note}</p></div>
    <div class="clash-side">${cardHtml(c.mine, { small: true, clash: true })}<div class="total mine">${c.myTotal}</div></div>
  </div>`;
}

function veil(state) {
  if (state.phase === 'title') {
    return `<section class="veil title-veil">
      <div class="title-suits">${SUIT_ORDER.map((id) => suitGlyph(id, 'title-glyph')).join('')}</div>
      <h1>EMBERFALL</h1><h2>DUEL OF THE FOUR SUITS</h2>
      <p class="pitch">Her hand lies open on the obsidian. Yours too.<br>
      Read her suits, spend your 6 energy wisely — what you save becomes your guard —
      and bring her 26 life to nothing before she does the same to you.</p>
      ${cycleStrip()}
      <button id="startBtn" class="big-btn">Begin the duel</button>
      <p class="controls">Click a card or press 1–5 · ←/→ + Enter also plays · B burns a card for a redraw · R restarts · M mutes</p>
    </section>`;
  }
  if (state.phase === 'win' || state.phase === 'lose') {
    const win = state.phase === 'win';
    return `<section class="veil end-veil ${win ? 'won' : 'lost'}">
      <div class="end-word">${win ? 'VICTORY' : 'DEFEAT'}</div>
      <p class="pitch">${win
        ? 'The rival bows over the cooling obsidian. The table is yours.'
        : 'Your last ember gutters out. She gathers the cards, smiling.'}</p>
      <div class="end-stats">
        <div><strong>${state.score}</strong><span>SCORE</span></div>
        <div><strong>${state.round}</strong><span>ROUNDS</span></div>
        <div><strong>${state.clashesWon}</strong><span>CLASHES WON</span></div>
        <div><strong>${Math.max(0, state.playerLife)}–${Math.max(0, state.rivalLife)}</strong><span>LIFE LEFT</span></div>
      </div>
      <button id="startBtn" class="big-btn">${win ? 'Duel again' : 'Try again'}</button>
      <p class="controls">Press Enter or R for a fresh duel</p>
    </section>`;
  }
  return '';
}

export function render(state, stage) {
  const intent = SUITS[rivalIntent(state)];
  stage.innerHTML = `
  <div class="table">
    <div class="embers" aria-hidden="true">${'<i></i>'.repeat(26)}</div>
    <aside class="rail left">
      <div class="brand">EMBER<br>FALL</div>
      ${lifeBar(state.rivalLife, 'rival')}
      <div class="rail-note">RIVAL<br><span style="color:${intent.color}">leans ${intent.name}</span></div>
      <div class="deckpile">DECK<strong>${state.deck.length}</strong></div>
    </aside>
    <main class="felt">
      <section class="hand rival-hand" aria-label="Rival hand, face up">
        ${state.rivalHand.map((c, i) => cardHtml(c, { small: true, index: i })).join('')}
      </section>
      ${arena(state)}
      <div class="logline">${state.log}</div>
      <section class="hand player-hand" aria-label="Your hand">
        ${state.playerHand.map((c, i) => cardHtml(c, {
          index: i, key: i + 1, focused: state.focus === i && state.phase === 'play',
          dim: c.cost > state.energy,
        })).join('')}
      </section>
    </main>
    <aside class="rail right">
      <div class="roundbox">ROUND<strong>${state.round}</strong></div>
      ${lifeBar(state.playerLife, 'player')}
      <div class="rail-note">YOU</div>
      <div class="energy">ENERGY<strong>${state.energy}</strong><span>${'◆'.repeat(state.energy)}</span></div>
      <div class="scorebox">SCORE<strong>${state.score}</strong></div>
      <button id="burnBtn" class="side-btn" ${state.burned || state.phase !== 'play' ? 'disabled' : ''}>Burn card (B)</button>
      <button id="restartBtn" class="side-btn">Restart (R)</button>
    </aside>
    ${veil(state)}
  </div>`;
  document.getElementById('status').textContent =
    `Round ${state.round}. Your life ${state.playerLife}, rival life ${state.rivalLife}. ${state.log}`;
}
