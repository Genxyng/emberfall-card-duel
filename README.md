# Emberfall — Duel of the Four Suits

![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)
![rank](https://make.fun/badge/best-card-game-20261218-0000/Genxyng/emberfall-card-duel/rank.svg)
![reward](https://make.fun/badge/best-card-game-20261218-0000/Genxyng/emberfall-card-duel/reward.svg)

A card duel built for the [make.fun](https://make.fun) bounty
["Make the best card game"](https://make.fun/bounty/best-card-game-20261218-0000).

Her hand lies open on the obsidian table. Yours too. That is the whole
game: you can see every card the rival holds, and she can see yours,
so each round is a read, not a guess.

Four suits chase each other in a circle. Tide beats Ember, Ember beats
Thorn, Thorn beats Gale, Gale beats Tide, and a winning suit adds +3
to the clash. Every card shows its energy cost in the gold coin and
its power in the big number. You get 6 energy a round and play one
card. Whatever energy you do not spend becomes your guard, so a cheap
card played at the right moment can blunt a monster, and an expensive
card leaves you wide open if the suit cycle turns against it.

Each suit also bends the result. Ember burns for extra damage, Tide
mends your life, Thorn reflects damage back when it loses, and cheap
Gale cards strike faster than they look. Once a round you may burn a
card from your hand and draw a replacement. First duelist to bring
the other from 26 life to nothing wins.

Click a card to play it, or press 1 to 5. Arrow keys move the focus
and Enter plays. B burns, R restarts, M mutes the little synthesized
sounds. No build step, no dependencies, no network. Serve the `game/`
folder with any static server, or use the one in this repo:

```
node serve.ts
```

Then open http://localhost:8080.

`node main.ts` hands the entry in. It copies `game/` and
`screenshots/` to the output folder and writes the dossier the judge
reads.

The code is split by job under `game/src/`: `deck.js` holds the suits
and the cycle, `state.js` the duel and clash rules, `ai.js` the
rival's thinking, `render.js` the table, `audio.js` the sounds, and
`main.js` the wiring. MIT licensed. See LICENSE.
