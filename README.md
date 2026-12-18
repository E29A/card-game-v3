# AETHERFALL ARCHIVE — 132 Cards · 6 Houses · 12 Rivals · 16 Keywords · 18 Relics · Shifting Season Dial

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/E29A/card-game-v3/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/E29A/card-game-v3/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

Entry for the make.fun bounty [Make the best card game](https://make.fun/bounty/best-card-game-20261218-0000).

You are the Sky Archivist. Defend the floating Aetherfall Archive across
3 terrain lanes (Sky +1 attack, Root heals, Deep grants Armor) against
12 rival archivists on a branching campaign road. Draft cards and
relics after every win, read the rival's telegraphed intent, and bend
the duel with the Shifting Season Dial.

- **132 cards** across **6 houses** (Solar Court, Moonveil, Verdant Root,
  Stormspire, Gravebell, Crystal Deep), each with layered SVG art,
  rarity frames, readable cost / attack / health.
- **16 keywords** that combine: Guard, Swift, Venom, Lifedrain, Aegis,
  Pierce, Rally, Echo, Surge, Frost, Thorns, Grow, Ward, Twin-strike,
  Scout, Armor.
- **12 rivals** in 6 branching tiers, **18 relics**, a full-pool codex,
  draft rewards, synth sound, mouse + keyboard (1–8, Q/W/E, Space).

## Play

Serve `game/` with any static server and open `index.html` — no build
step, no network. Add `?test=1` for the assertion + simulation harness.

## Layout

- `game/src/cards.js` — the 132-card pool, houses, rivals, relics, seasons
- `game/src/engine.js` — pure duel logic, AI rival, simulation
- `game/src/art.js` — layered SVG card art and portraits
- `game/src/ui.js` — title, map, battle, draft, codex, win/loss screens
- `game/src/main.js` — campaign state and input
- `main.ts` — hand-in program that writes the dossier

MIT licensed.
