// HIGHWATER screenshot staging: ?shot=cover|dial|flood|ending&seed=N builds a
// real mid-game state through the same lock logic the player uses (no mock
// numbers): cover = lock 1 open, water half the room, tools in hand; dial =
// the dial panel over the flooded room; flood = locks 1+2 open, gear panel,
// inventory full; ending = escaped debrief. window.__shotReady tells the
// screenshot script the staged frame is on screen.

import { createState, giveTool, tryDial, tryKeypad, fitGear, tryCrank, remember, note } from './world.js';

function readClues(s) {
  note(s, `Tide chart: three circled high waters — ${s.room.dialCode.join('-')} (dial safe).`);
  note(s, `Ledger page: sluice code ${s.room.keypadCode.join('')} — read before it floats away.`);
  note(s, `Gate arrows: crank ${s.room.crankSeq.join(' → ')}.`);
  remember(s, 'read the tide chart');
  remember(s, 'tethered the ledger before the rise');
  s.tethered.push('ledger', 'crate');
}

function openFirstLock(s) {
  giveTool(s, 'hook-pole');
  s.dial = [...s.room.dialCode];
  tryDial(s);
  giveTool(s, 'ledger'); giveTool(s, 'oil-can'); giveTool(s, 'lantern');
  s.taken.push('hook', 'ledger');
}

export function stageShot(name, seed) {
  const s = createState(seed);
  if (name === 'cover') {
    readClues(s); openFirstLock(s);
    giveTool(s, 'gear-sun'); s.taken.push('shelf-gear');
    s.elapsed = 96; s.secondsLeft -= 96;
    s.dialog = 'Safe open, water one mark higher, and the ledger is already drifting. Tether first, Mara — then the keypad.';
  } else if (name === 'dial') {
    readClues(s);
    giveTool(s, 'hook-pole'); s.taken.push('hook');
    s.dial = [...s.room.dialCode];
    s.panel = 'dial'; s.elapsed = 41; s.secondsLeft -= 41;
    s.dialog = 'Three wheels, three circled high waters on the chart behind me. In plain sight, where I painted them.';
  } else if (name === 'flood') {
    readClues(s); openFirstLock(s);
    s.keypadEntry = s.room.keypadCode.join(''); tryKeypad(s);
    giveTool(s, 'gear-sun'); giveTool(s, 'gear-moon'); giveTool(s, 'gear-tide'); giveTool(s, 'crank');
    s.taken.push('shelf-gear', 'boat-gear', 'crate-gear', 'desk-crank');
    fitGear(s, s.room.gearOrder[0]); fitGear(s, s.room.gearOrder[1]);
    s.panel = 'gear'; s.elapsed = 188; s.secondsLeft -= 188;
    s.dialog = 'Two locks open, two marks of harbour in the room, and the crate gear is floating at chin height. One lock left.';
  } else if (name === 'ending') {
    readClues(s); openFirstLock(s);
    s.keypadEntry = s.room.keypadCode.join(''); tryKeypad(s);
    for (const g of s.room.gearOrder) { giveTool(s, g); fitGear(s, g); }
    giveTool(s, 'crank'); giveTool(s, 'compass'); giveTool(s, 'letter'); giveTool(s, 'photo');
    s.tethered.push('boat');
    for (const dir of s.room.crankSeq) tryCrank(s, dir);
    s.elapsed = 214; s.secondsLeft -= 214;
  }
  return s;
}
