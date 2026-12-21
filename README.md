# highwater-2592-rooms

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/Helo13/highwater-2592-rooms/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/Helo13/highwater-2592-rooms/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**HIGHWATER — every lock you open floods the room one mark higher, so the next clue floats out of reach: 2,592 flooded rooms (12 tides × 18 layouts × 12 lock-chains), 36 tools, 48 flood-marks, 9 endings**

One tidal lock-keeper's room in a single frame. Mara Voss, 31 years on this
gate, is locked in as the tide comes through the floor. Three locks stand
between her and the harbour: a dial safe, a keypad sluice and a gear gate
with a crank. Every clue is hidden in plain sight — the dial combination is
circled on her own tide chart, the keypad code sits in the floating tide
ledger and the stopped clock, the crank directions are painted as arrows on
the gate frame.

The catch is physical: **opening each lock floods the room one whole
flood-mark higher** (4 ticks on the 48-mark gauge; a wrong code costs half a
mark). Everything loose — the ledger, the crate with the Tide Gear, the
rowboat with the Moon Gear — floats up and drifts out of arm's reach. So
before you turn the next key, take what you need and weigh the rest down
with the iron tether from the safe. Nothing critical is ever lost: the hook
pole reaches anything that floats, so no room can soft-lock.

Scope, all generated from the data tables in `game/src/data.js`: 12 tide
profiles × 18 furniture layouts × 12 lock-chains = **2,592 flooded rooms**,
36 named tools (a seeded salvage set per room), a 48-tick flood gauge
(12 named marks, ankle to overhead), and 9 endings from 3 time bands × 3
salvage bands. The room remembers what you did; Mara narrates every step.

## How to play

- **Click hotspots** to read clues, take tools and work the locks. Hovering
  outlines what can be used; every hotspot is labelled.
- **Lock 1 — dial safe:** read the tide chart (or the porthole panes), set
  the three wheels (click ▲▼ or type digits), OPEN SAFE. You get the brass
  key and the iron tether — and one mark of water.
- **Tether before you flood:** select the Iron Tether in the inventory strip
  (click it, or press its number), then click the ledger, crate or rowboat
  to weigh it down. Untethered things drift right after each lock; the hook
  pole (on the wall) still reaches them.
- **Lock 2 — keypad sluice:** the four digits are in the tide ledger (and
  hinted by the stopped clock). Click the keys or type, then OPEN SLUICE.
  Another mark of water.
- **Lock 3 — gear gate:** collect the Sun, Moon and Tide gears (shelf,
  rowboat, crate), select each in the inventory and click the gate to fit
  them in the painted order, take the crank handle from the desk, then crank
  CW/CCW in the arrow order painted on the gate frame. The last turn floods
  the room — and frees you.
- **Keys:** `1`–`9` select a tool, `H` hint, `J` journal of clues read,
  `P` pause, `R` restart room, `M` mute, `Esc` step back, `N` next room
  after escaping. Beat the tide clock and stay under flood-mark 48.
- Salvage tethered or carried decides your ending, with your time: nine
  named endings from DRY-SHOD to THE LONG DROWNING.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Static files only, no build step, no network: `game/index.html` plus ES
modules (`config`, `data`, `world`, `render`, `hud`, `input`, `audio`,
`shots`, `main`). `node main.ts` writes the make.fun dossier to `/output`
(or `$MAKEFUN_OUTPUT_DIR`).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
