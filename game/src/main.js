// HIGHWATER main: state machine, mouse + keyboard play, the one-room loop.
// Click hotspots to read clues in plain sight, take and tether tools before
// each lock floods the room one mark higher, work the dial safe, the keypad
// sluice and the gear gate in order, and escape into one of 9 endings.

import { createState, giveTool, has, tryDial, tryKeypad, fitGear, tryCrank, remember, note, say } from './world.js';
import { HINTS, toolById } from './data.js';
import { drawRoom } from './render.js';
import { drawHud, drawSidePanel, drawPanelOverlay, drawEnding } from './hud.js';
import { hotspotAt, inventorySlotAt, panelButtons } from './input.js';
import { stageShot } from './shots.js';
import { sfx, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = 1280; canvas.height = 720;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let seed = Number(params.get('seed')) || (1 + Math.floor(Math.random() * 100000));
const meta = { escaped: Number(localStorage.getItem('highwater-escaped') || 0) };
let state = shot ? stageShot(shot, seed) : createState(seed);
let hover = null;
let lastTime = performance.now();

function newRoom(nextSeed) {
  seed = nextSeed;
  state = createState(seed);
}

function collect(id, hotspotId, line) {
  if (state.taken.includes(hotspotId)) { say(state, 'Already taken. The room remembers, even if I pretend not to.'); return; }
  state.taken.push(hotspotId);
  giveTool(state, id);
  remember(state, `took the ${toolById(id).name.toLowerCase()}`);
  say(state, line);
  sfx.pickup();
}

// Floating things drift after each lock; without the hook pole they are out
// of arm's reach — but never lost, which is the anti-soft-lock promise.
function reachable(floatingId) {
  const opened = state.locks.filter(Boolean).length;
  if (opened === 0 || state.tethered.includes(floatingId)) return true;
  if (has(state, 'hook-pole')) return true;
  say(state, 'It has drifted beyond my arm. The hook pole on the wall reaches anything that floats.');
  sfx.click();
  return false;
}

function tether(id, name) {
  if (!has(state, 'tether')) {
    say(state, 'I need the iron tether from the safe before I can weigh anything down.');
    return;
  }
  if (!state.tethered.includes(id)) {
    state.tethered.push(id);
    remember(state, `tethered the ${name} before the rise`);
    say(state, `Tethered. When the next lock floods the room a mark higher, the ${name} stays where I can reach it.`);
    sfx.gearClunk();
  } else say(state, `The ${name} is already tethered fast.`);
}

function salvageFrom(source, pool) {
  const next = state.room.salvage.find((id) => pool.includes(id) && !has(state, id) && !state.taken.includes(source + '-' + id));
  if (!next) { say(state, 'Nothing left here worth the wet sleeves.'); return; }
  state.taken.push(source + '-' + next);
  giveTool(state, next);
  remember(state, `salvaged the ${toolById(next).name.toLowerCase()}`);
  say(state, `${toolById(next).name}, saved from the tide. Salvage decides which ending I walk out with.`);
  sfx.pickup();
}

function useHotspot(h) {
  const s = state; const room = s.room;
  switch (h.id) {
    case 'chart':
      note(s, `Tide chart: three circled high waters — ${room.dialCode.join('-')} (dial safe).`);
      remember(s, 'read the tide chart');
      say(s, `The chart I painted myself: three circled high waters — ${room.dialCode.join(', ')}. The safe opens on those. In plain sight all along.`);
      sfx.click(); break;
    case 'window':
      say(s, room.chain.dialClue === 'window panes'
        ? `Three lit panes in the porthole glass: ${room.dialCode.join(', ')}. My own handwriting, in light.`
        : `The harbour is shouldering the gate. ${room.tide.name} tonight — the water will not wait for me.`);
      sfx.click(); break;
    case 'clock':
      note(s, `Stopped clock: hands at ${room.keypadCode[0]}:${room.keypadCode[1]}0 — first keypad digits.`);
      remember(s, 'read the stopped clock');
      say(s, `The clock stopped when the gate slammed: ${room.keypadCode[0]}:${room.keypadCode[1]}0. First two sluice digits, if the ledger agrees.`);
      sfx.click(); break;
    case 'gauge':
      say(s, `Flood-mark ${s.flood} of 48. Each lock I open adds one whole mark; a wrong code, half. At 48 the room is all tide.`);
      sfx.click(); break;
    case 'hook':
      collect('hook-pole', 'hook', 'Hook pole in hand. Now anything the water carries is still mine to reach.'); break;
    case 'safe':
      if (s.locks[0]) say(s, 'The safe hangs open and empty. It gave me the brass key and the tether, and cost me one mark of water.');
      else { s.panel = 'dial'; say(s, 'Three wheels. The combination is in this room, in plain sight — it always was.'); sfx.click(); }
      break;
    case 'keypad':
      if (s.locks[1]) say(s, 'The sluice stands open, breathing harbour water in and out.');
      else if (!s.locks[0]) say(s, 'Dead panel. The brass key in the dial safe wakes it — lock one before lock two.');
      else { s.panel = 'keypad'; say(s, 'Four digits. The clock and the ledger between them know them.'); sfx.click(); }
      break;
    case 'gate':
      if (s.selected && s.selected.startsWith('gear-')) {
        const result = fitGear(s, s.selected);
        if (result === 'fitted') sfx.gearClunk(); else sfx.wrong();
        s.selected = null;
      } else { s.panel = 'gear'; say(s, 'Three gear sockets, painted in order, and a crank that only turns the way the arrows say.'); sfx.click(); }
      break;
    case 'shelf':
      if (!s.taken.includes('shelf-gear')) collect('gear-sun', 'shelf-gear', 'The Sun Gear, off the shelf before the water reaches it.');
      else salvageFrom('shelf', s.room.salvage); break;
    case 'table':
      if (!s.taken.includes('desk-crank')) collect('crank', 'desk-crank', 'Crank handle off the desk. The gate will want this last.');
      else salvageFrom('desk', s.room.salvage); break;
    case 'ledger':
      if (s.selected === 'tether') { tether('ledger', 'ledger'); s.selected = null; }
      else if (!reachable('ledger')) break;
      else collect('ledger', 'ledger', `The tide ledger, still dry inside its oilcloth: sluice code ${room.keypadCode.join('')}, in my own hand.`);
      note(s, `Ledger page: sluice code ${room.keypadCode.join('')} — read before it floats away.`);
      break;
    case 'crate':
      if (s.selected === 'tether') { tether('crate', 'crate'); s.selected = null; }
      else if (!reachable('crate')) break;
      else if (!s.taken.includes('crate-gear')) collect('gear-tide', 'crate-gear', 'The Tide Gear out of the floating crate — it nearly drifted to the gate without me.');
      else salvageFrom('crate', s.room.salvage); break;
    case 'boat':
      if (s.selected === 'tether') { tether('boat', 'rowboat'); s.selected = null; }
      else if (!reachable('boat')) break;
      else if (!s.taken.includes('boat-gear')) collect('gear-moon', 'boat-gear', 'The Moon Gear from the rowboat bilge. The boat is indoors now; the tide decided that.');
      else salvageFrom('boat', s.room.salvage); break;
    default: break;
  }
}

function pressPanelButton(id) {
  const s = state;
  if (id === 'panel-close') { s.panel = null; sfx.click(); return; }
  if (id.startsWith('dial-up-')) { const i = Number(id.slice(8)); s.dial[i] = (s.dial[i] + 1) % 10; sfx.dialTick(); return; }
  if (id.startsWith('dial-down-')) { const i = Number(id.slice(10)); s.dial[i] = (s.dial[i] + 9) % 10; sfx.dialTick(); return; }
  if (id === 'dial-open') {
    const r = tryDial(s);
    if (r === 'opened') { s.panel = null; sfx.lockOpen(); sfx.floodRise(); } else sfx.wrong();
    return;
  }
  if (id.startsWith('key-') && id.length === 5) {
    const k = id.slice(4);
    if (k === 'C') s.keypadEntry = '';
    else if (k === '⌫') s.keypadEntry = s.keypadEntry.slice(0, -1);
    else if (s.keypadEntry.length < 4) s.keypadEntry += k;
    sfx.keyBeep(); return;
  }
  if (id === 'key-enter') {
    const r = tryKeypad(s);
    if (r === 'opened') { s.panel = null; sfx.lockOpen(); sfx.floodRise(); } else sfx.wrong();
    return;
  }
  if (id === 'crank-cw' || id === 'crank-ccw') {
    const r = tryCrank(s, id === 'crank-cw' ? 'CW' : 'CCW');
    if (r === 'escaped') {
      s.panel = null; meta.escaped++;
      localStorage.setItem('highwater-escaped', String(meta.escaped));
      sfx.escape(); sfx.floodRise();
    } else if (r === 'turned') sfx.crank();
    else sfx.wrong();
  }
}

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (1280 / rect.width),
    y: (event.clientY - rect.top) * (720 / rect.height),
  };
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = canvasPos(event);
  hover = state.panel ? null : hotspotAt(state, x, y);
  canvas.style.cursor = hover || state.panel ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  const { x, y } = canvasPos(event);
  if (state.phase !== 'play') return;
  if (state.panel) {
    const button = panelButtons(state).find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
    if (button) pressPanelButton(button.id);
    return;
  }
  const slot = inventorySlotAt(x, y);
  if (slot >= 0 && state.inventory[slot]) {
    state.selected = state.selected === state.inventory[slot] ? null : state.inventory[slot];
    say(state, state.selected
      ? `${toolById(state.selected).name} selected. ${state.selected === 'tether' ? 'Click the ledger, crate or rowboat to weigh it down.' : state.selected.startsWith('gear-') ? 'Click the gear gate to fit it.' : 'Click where to use it.'}`
      : 'Put away.');
    sfx.click();
    return;
  }
  const h = hotspotAt(state, x, y);
  if (h) useHotspot(h);
});

window.addEventListener('keydown', (event) => {
  const s = state; const key = event.key;
  if (key === 'm' || key === 'M') { setMuted(!isMuted()); say(s, isMuted() ? 'Sound off. Just the water.' : 'Sound on.'); return; }
  if (s.phase !== 'play') {
    if (key === 'n' || key === 'N') newRoom(seed + 1);
    if (key === 'r' || key === 'R') newRoom(seed);
    return;
  }
  if (key === 'p' || key === 'P') { s.paused = !s.paused; return; }
  if (key === 'r' || key === 'R') { newRoom(seed); return; }
  if (key === 'Escape') { s.panel = null; s.selected = null; return; }
  if (key === 'j' || key === 'J') { s.panel = s.panel === 'journal' ? null : 'journal'; return; }
  if (key === 'h' || key === 'H') {
    say(s, 'Hint: ' + HINTS[Math.min(s.hintsUsed, HINTS.length - 1)]);
    s.hintsUsed++; return;
  }
  if (/^[1-9]$/.test(key) && s.inventory[Number(key) - 1]) {
    s.selected = s.inventory[Number(key) - 1]; sfx.click(); return;
  }
  if (s.panel === 'keypad' && /^[0-9]$/.test(key)) { pressPanelButton('key-' + key); return; }
  if (s.panel === 'keypad' && key === 'Backspace') { pressPanelButton('key-⌫'); return; }
  if (s.panel === 'keypad' && key === 'Enter') { pressPanelButton('key-enter'); return; }
  if (s.panel === 'dial' && /^[0-9]$/.test(key)) {
    const idx = s.dial.findIndex((d, i) => i === (s._dialFocus || 0));
    s.dial[idx < 0 ? 0 : idx] = Number(key);
    s._dialFocus = ((s._dialFocus || 0) + 1) % 3;
    sfx.dialTick(); return;
  }
  if (s.panel === 'dial' && key === 'Enter') { pressPanelButton('dial-open'); return; }
  if (s.panel === 'gear' && (key === 'ArrowRight' || key === 'd')) pressPanelButton('crank-cw');
  if (s.panel === 'gear' && (key === 'ArrowLeft' || key === 'a')) pressPanelButton('crank-ccw');
});

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!shot && state.phase === 'play' && !state.paused) {
    state.elapsed += dt;
    state.secondsLeft -= dt;
    if (state.secondsLeft <= 0) {
      state.phase = 'drowned';
      say(state, 'The tide clock ran out. The room is all tide now.');
      sfx.drown();
    }
  }
  const t = now / 1000;
  drawHud(ctx, state, meta);       // background + header/dialog/inventory/footer
  drawRoom(ctx, state, t);         // the one room, single frame
  drawSidePanel(ctx, state);       // lock checklist + room remembers
  if (hover && !state.panel && state.phase === 'play') {
    ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2.5; ctx.setLineDash([7, 5]);
    ctx.strokeRect(hover.x, hover.y, hover.w, hover.h); ctx.setLineDash([]);
  }
  drawPanelOverlay(ctx, state);
  if (state.phase !== 'play') drawEnding(ctx, state, meta);
  if (shot) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test hooks for the local click-through check (read-only state snapshot).
window.__highwater = () => ({
  phase: state.phase, flood: state.flood, locks: [...state.locks],
  inventory: [...state.inventory], roomNumber: state.room.roomNumber,
  dialCode: state.room.dialCode.join(''), keypadCode: state.room.keypadCode.join(''),
});
