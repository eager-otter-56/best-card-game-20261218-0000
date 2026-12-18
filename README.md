# The Night Conductor — 夜行列車の車掌

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/eager-otter-56/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/eager-otter-56/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

An original deckbuilding card game for the browser. You are the conductor of the
last night train north: eight stations through the blizzard, and at every stop
the **Disruption** itself — delay, fare-dodger, frozen points, breakdown — sits
across the table playing trouble cards against your train.

## How it plays

- **Your cards are punched paper tickets** and onboard duties: Ticket Punch,
  Warm Tea Service, Lantern Swing, Dining Car Feast, the Golden Punch…
  36 distinct tickets across common / uncommon / rare / power, plus two
  unplayable Trouble cards the enemy slips into your deck.
- **The opponent's hand is face-up.** Its next move is highlighted and printed
  on the delay board, including how much damage will get through your
  **Satisfaction** (block, which halves each turn). A red **LETHAL** tag
  appears when your hand can finish the fight this turn.
- **Resources are diegetic:** Steam pressure on a brass gauge (3 per turn),
  **Punctuality** as your life total (minutes late as it falls), Satisfaction
  as block, and a running **Train Log / 運行記録** ledger narrating every play.
- **Stamp combos:** cards marked 検札 fill the stamp row; every third stamp
  slams the combo — draw a card, gain Satisfaction, serve bonus passengers.
- **The route:** 8 stations on a timetable strip — normal disruptions, a
  buffet-car rest stop (heal / upgrade a ticket / remove one), an elite
  breakdown guarding a **Keepsake** passive (6 kinds), and the final boss
  **The Whiteout**, which grows stronger in phases as it weakens.
- After each battle, draft 1 of 3 new tickets (or skip for score). Score is
  passengers served; best run is kept in localStorage.

## Controls

Mouse, or keyboard: **1–9** play a card, **Space/E** end turn (pull the signal
lever), **Enter** confirm, **D** deck view, **?** help, **M** mute, **Esc** close.

Sound is generated WebAudio (paper, stamp thump, whistle, chime, a low strings
pad) — no audio files. Snow, train sway, window flicker, floating damage
numbers and the stamp slam are all CSS/canvas.

## Running it

Static files, no network, no build step:

```
node serve.ts          # then open http://localhost:8080
```

or open `game/index.html` in desktop Chrome. `?seed=N` makes a run
deterministic; `?shot=cover|title|reward|victory|defeat&seed=N` stages the
screenshot scenes (see `shots.json`).

## Layout

- `game/index.html` — the whole game (HTML/CSS/JS, no libraries)
- `screenshots/` — renders of the game's own code via the `?shot=` hooks
- `main.ts` + `vendor/makefun-game.ts` — make.fun hand-in (copies `game/` and
  `screenshots/` to the output dir and writes `dossier.json`)
- `serve.ts` — tiny local static server for play-testing

## License

MIT — see `LICENSE`.
