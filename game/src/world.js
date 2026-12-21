// HIGHWATER room generator + pure lock logic (no DOM, so node can test it).
// A seed picks one tide, one layout and one lock-chain: 12 x 18 x 12 = 2,592
// flooded rooms, each with its own codes, gear order and salvage set. The
// chain is always solvable in order and nothing critical can be lost: loose
// tools float, and the hook pole reaches anything that floats.

import { TIDES, LAYOUTS, LOCK_CHAINS, TOOLS, ENDINGS } from './data.js';
import { FLOOD_PER_LOCK, FLOOD_PER_MISTAKE, SCOPE } from './config.js';

// mulberry32: small deterministic PRNG, same room on every machine.
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateRoom(seed) {
  const rng = makeRng(seed * 2654435761);
  const tide = TIDES[Math.floor(rng() * TIDES.length)];
  const layout = LAYOUTS[Math.floor(rng() * LAYOUTS.length)];
  const chain = LOCK_CHAINS[Math.floor(rng() * LOCK_CHAINS.length)];
  const digit = () => Math.floor(rng() * 10);
  const dialCode = [digit(), digit(), digit()];            // read off the chart
  const keypadCode = [digit(), digit(), digit(), digit()]; // clock / ledger
  const crankSeq = Array.from({ length: 3 }, () => (rng() < 0.5 ? 'CW' : 'CCW'));
  const gearOrder = ['gear-sun', 'gear-moon', 'gear-tide']
    .map((g) => [rng(), g]).sort((a, b) => a[0] - b[0]).map(([, g]) => g);
  // 6 salvage tools drawn from the 28 non-essential tools, seeded per room.
  const salvagePool = TOOLS.slice(8).map((t) => t.id);
  const salvage = [];
  while (salvage.length < 6) {
    const pick = salvagePool[Math.floor(rng() * salvagePool.length)];
    if (!salvage.includes(pick)) salvage.push(pick);
  }
  return {
    seed, tide, layout, chain, dialCode, keypadCode, crankSeq, gearOrder, salvage,
    roomNumber: (tide.id * 18 + layout.id) * 12 + chain.id + 1, // 1..2592
  };
}

// Every combination the title claims, enumerated — used by the logic test.
export function allRoomNumbers() {
  const seen = new Set();
  for (const tide of TIDES) for (const layout of LAYOUTS) for (const chain of LOCK_CHAINS) {
    seen.add((tide.id * 18 + layout.id) * 12 + chain.id + 1);
  }
  return seen; // size must equal SCOPE.rooms (2,592)
}

export function createState(seed) {
  const room = generateRoom(seed);
  return {
    room, seed,
    flood: room.tide.startFlood,       // gauge ticks, 0..48
    secondsLeft: room.tide.seconds,
    locks: [false, false, false],      // dial safe, keypad sluice, gear gate
    inventory: [], selected: null,
    tethered: [],                      // tools weighed down before a rise
    taken: [],                         // hotspot ids already emptied
    dial: [0, 0, 0], keypadEntry: '', crankDone: 0, gearsFitted: [],
    mistakes: 0, hintsUsed: 0, deeds: [], journal: [],
    phase: 'play',                     // play | escaped | drowned
    dialog: 'The gate slammed behind me and the tide is already inside. Three locks, Mara. And mind what floats.',
    panel: null,                       // null | dial | keypad | gear | journal
    paused: false, elapsed: 0,
  };
}

export const has = (s, id) => s.inventory.includes(id);
export function remember(s, deed) { if (!s.deeds.includes(deed)) s.deeds.push(deed); }
export function note(s, line) { if (!s.journal.includes(line)) s.journal.push(line); }
export function say(s, line) { s.dialog = line; }

export function giveTool(s, id) {
  if (!has(s, id)) s.inventory.push(id);
  return id;
}

// The one physical rule of the game: opening a lock floods the room one mark.
export function raiseWater(s, ticks, why) {
  s.flood = Math.min(SCOPE.floodMarks, s.flood + ticks);
  if (s.flood >= SCOPE.floodMarks && s.phase === 'play') {
    s.phase = 'drowned';
    say(s, 'The last mark went under. The room is all tide now.');
  }
  return why;
}

export function tryDial(s) {
  if (s.locks[0]) return 'already-open';
  if (s.dial.join('') !== s.room.dialCode.join('')) {
    s.mistakes++; raiseWater(s, FLOOD_PER_MISTAKE);
    say(s, 'Wrong wheels. The safe sighs and the sluice lets in half a mark for my trouble.');
    return 'wrong';
  }
  s.locks[0] = true;
  giveTool(s, 'brass-key'); giveTool(s, 'tether');
  raiseWater(s, FLOOD_PER_LOCK);
  remember(s, 'opened the dial safe');
  say(s, 'Brass key and iron tether — and there goes the water, one whole mark up. Everything loose just floated away from me.');
  return 'opened';
}

export function tryKeypad(s) {
  if (s.locks[1]) return 'already-open';
  if (!s.locks[0]) { say(s, 'The sluice keypad is dead until the safe gives up its brass key.'); return 'locked-out'; }
  if (s.keypadEntry !== s.room.keypadCode.join('')) {
    s.mistakes++; s.keypadEntry = ''; raiseWater(s, FLOOD_PER_MISTAKE);
    say(s, 'The keypad buzzes red and the sluice coughs in half a mark of harbour.');
    return 'wrong';
  }
  s.locks[1] = true;
  raiseWater(s, FLOOD_PER_LOCK);
  remember(s, 'opened the keypad sluice');
  say(s, 'The sluice gate groans open — and the room floods another mark. The crate with the gear is drifting to the far wall.');
  return 'opened';
}

export function fitGear(s, gearId) {
  if (!s.locks[1]) { say(s, 'The gear gate will not turn against a closed sluice. Keypad first.'); return 'locked-out'; }
  const want = s.room.gearOrder[s.gearsFitted.length];
  if (gearId !== want) {
    s.mistakes++;
    say(s, `That gear meshes wrong — the gate wants the ${want.replace('gear-', '')} gear next. The painted order does not lie.`);
    return 'wrong-order';
  }
  s.gearsFitted.push(gearId);
  remember(s, `fitted the ${gearId.replace('gear-', '')} gear`);
  say(s, `${s.gearsFitted.length} of 3 gears seated. ${s.gearsFitted.length === 3 ? 'Now the crank, in the painted directions.' : 'Next gear.'}`);
  return 'fitted';
}

export function tryCrank(s, dir) {
  if (s.gearsFitted.length < 3) { say(s, 'The crank spins free — the gate needs all three gears first.'); return 'no-gears'; }
  if (!has(s, 'crank')) { say(s, 'No crank handle. It is in this room somewhere; everything is.'); return 'no-crank'; }
  if (dir !== s.room.crankSeq[s.crankDone]) {
    s.mistakes++; s.crankDone = 0; raiseWater(s, FLOOD_PER_MISTAKE);
    say(s, 'Wrong way — the gate jams, resets, and lets in half a mark. Arrows, Mara. Read the arrows.');
    return 'wrong';
  }
  s.crankDone++;
  if (s.crankDone < 3) { say(s, `The gate shudders ${s.crankDone} of 3 turns open.`); return 'turned'; }
  s.locks[2] = true;
  raiseWater(s, FLOOD_PER_LOCK);
  s.phase = 'escaped';
  remember(s, 'cranked the gear gate open');
  say(s, 'The gate lifts on a wall of harbour water — and I go out with it, one mark ahead of the drowning.');
  return 'escaped';
}

// Salvage band counts tethered + carried salvage tools (not the working set).
export function salvageCount(s) {
  const working = new Set(TOOLS.slice(0, 8).map((t) => t.id));
  const known = new Set(TOOLS.map((t) => t.id));
  const saved = new Set([...s.tethered, ...s.inventory].filter((id) => known.has(id) && !working.has(id)));
  return saved.size;
}

export function endingFor(s) {
  const timeBand = s.elapsed < 120 ? 0 : s.elapsed < 240 ? 1 : 2;
  const saved = salvageCount(s);
  const salvageBand = saved >= 4 ? 0 : saved >= 2 ? 1 : 2;
  return ENDINGS[timeBand * 3 + salvageBand];
}

// A scripted perfect run, used by the logic test to prove no seed soft-locks.
export function simulateSolution(seed) {
  const s = createState(seed);
  giveTool(s, 'hook-pole'); giveTool(s, 'ledger');
  s.dial = [...s.room.dialCode]; tryDial(s);
  s.keypadEntry = s.room.keypadCode.join(''); tryKeypad(s);
  for (const g of s.room.gearOrder) { giveTool(s, g); fitGear(s, g); }
  giveTool(s, 'crank');
  for (const dir of s.room.crankSeq) tryCrank(s, dir);
  return s;
}
