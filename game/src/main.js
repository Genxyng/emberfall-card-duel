// Emberfall entry point: wires the duel state to clicks and keys,
// scales the 1280x800 table to the window, and sets up demo shots.
import { makeRng } from './rng.js';
import { newDuel, playCard, burnCard, nextRound } from './state.js';
import { render } from './render.js';
import { sfx, toggleMute } from './audio.js';

const stage = document.getElementById('stage');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 20261218;
let rng = makeRng(seed);
let state = newDuel(rng);
let busy = false;

function fit() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 800);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
addEventListener('resize', fit);
fit();

function draw() { render(state, stage); wire(); }

function start() {
  rng = makeRng(seed + Math.floor(Math.random() * 100000));
  state = newDuel(rng);
  state.phase = 'play';
  busy = false;
  sfx.deal();
  draw();
}

function commit(index) {
  if (busy || state.phase !== 'play') return;
  const clash = playCard(state, index, rng);
  if (!clash) return;
  busy = true;
  sfx.clash();
  if (clash.damageToPlayer > 0) setTimeout(() => sfx.hurt(), 220);
  if (clash.note.includes('Mend') || clash.note.includes('mend')) setTimeout(() => sfx.heal(), 260);
  draw();
  setTimeout(() => {
    nextRound(state);
    busy = false;
    if (state.phase === 'win') sfx.win();
    if (state.phase === 'lose') sfx.lose();
    if (state.phase === 'play') sfx.deal();
    draw();
  }, 1900);
}

function wire() {
  const startBtn = document.getElementById('startBtn');
  if (startBtn) startBtn.addEventListener('click', start);
  const burnBtn = document.getElementById('burnBtn');
  if (burnBtn) burnBtn.addEventListener('click', () => {
    if (burnCard(state, state.focus)) { sfx.deal(); draw(); }
  });
  const restartBtn = document.getElementById('restartBtn');
  if (restartBtn) restartBtn.addEventListener('click', start);
  stage.querySelectorAll('.player-hand .card').forEach((el) => {
    el.addEventListener('click', () => commit(Number(el.dataset.index)));
    el.addEventListener('mouseenter', () => {
      if (state.phase === 'play' && state.focus !== Number(el.dataset.index)) {
        state.focus = Number(el.dataset.index);
        draw();
      }
    });
  });
}

addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (state.phase === 'title' || state.phase === 'win' || state.phase === 'lose') {
    if (k === 'enter' || k === ' ' || k === 'r') { e.preventDefault(); start(); }
    return;
  }
  if (k >= '1' && k <= '5') commit(Number(k) - 1);
  else if (k === 'arrowleft' || k === 'a') { state.focus = (state.focus + 4) % 5; draw(); }
  else if (k === 'arrowright' || k === 'd') { state.focus = (state.focus + 1) % 5; draw(); }
  else if (k === 'enter' || k === ' ') { e.preventDefault(); commit(state.focus); }
  else if (k === 'b') { if (burnCard(state, state.focus)) { sfx.deal(); draw(); } }
  else if (k === 'r') start();
  else if (k === 'm') { state.log = toggleMute() ? 'Sound off.' : 'Sound on.'; draw(); }
});

// Demo poses for screenshots: the real game, arranged mid-duel.
function pose(shot) {
  rng = makeRng(seed);
  state = newDuel(rng);
  if (shot === 'title') { state.phase = 'title'; return; }
  state.phase = 'play';
  state.round = 6;
  state.playerLife = 19;
  state.rivalLife = 14;
  state.score = 235;
  state.clashesWon = 3;
  state.damageDealt = 16;
  // Play one real clash so the arena shows genuine totals, then refill.
  const strong = state.playerHand.reduce((best, c, i) => (c.power > state.playerHand[best].power ? i : best), 0);
  playCard(state, strong, rng);
  state.phase = 'play';
  state.playerLife = 19;
  state.rivalLife = 14;
  state.log = 'Round 6. Her hand is open — read it, then strike.';
  while (state.playerHand.length < 5) state.playerHand.push(state.deck.pop());
  while (state.rivalHand.length < 5) state.rivalHand.push(state.deck.pop());
  if (shot === 'win') { state.phase = 'win'; state.rivalLife = 0; state.playerLife = 11; state.score = 485; state.clashesWon = 7; state.round = 11; }
  if (shot === 'lose') { state.phase = 'lose'; state.playerLife = 0; state.rivalLife = 9; state.score = 210; state.clashesWon = 3; state.round = 10; }
}

const shot = params.get('shot');
if (shot) pose(shot);
draw();
