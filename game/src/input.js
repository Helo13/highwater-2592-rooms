// HIGHWATER hotspots: every clickable thing in the one room, with the label
// the player (and the judge's screenshot) reads. Positions shift with the
// 18 layouts; floating things ride the waterline and drift after each lock.

import { ROOM } from './config.js';

// Water surface Y for a flood level: flood 48 fills the room frame.
export function waterY(flood) {
  return ROOM.y + ROOM.h - (flood / 48) * (ROOM.h - 30);
}

// Drift: after lock 1 and lock 2, untethered floating things slide right and
// down-current — visible consequence, still reachable with the hook pole.
export function driftX(state, baseX, tethered) {
  if (tethered) return baseX;
  const opened = state.locks.filter(Boolean).length;
  return baseX + opened * 46;
}

export function hotspots(state) {
  const dx = state.room.layout.dx;
  const wy = waterY(state.flood);
  const tethered = (id) => state.tethered.includes(id);
  const list = [
    { id: 'chart', label: 'READ tide chart', x: 470 + dx.chart, y: 150, w: 190, h: 140 },
    { id: 'window', label: 'LOOK porthole', x: 120, y: 110, w: 130, h: 130 },
    { id: 'safe', label: state.locks[0] ? 'SAFE — open' : 'DIAL safe · lock 1', x: 90 + dx.safe, y: 330, w: 150, h: 150 },
    { id: 'shelf', label: 'SEARCH shelf', x: 700 + dx.shelf, y: 150, w: 210, h: 110 },
    { id: 'clock', label: 'READ stopped clock', x: 955, y: 120, w: 96, h: 96 },
    { id: 'keypad', label: state.locks[1] ? 'SLUICE — open' : 'KEYPAD sluice · lock 2', x: 902, y: 300, w: 104, h: 150 },
    { id: 'gate', label: state.locks[2] ? 'GATE — open' : 'GEAR gate · lock 3', x: 1022, y: 170, w: 172, h: 330 },
    { id: 'table', label: 'SEARCH desk', x: 330 + dx.table, y: 430, w: 230, h: 90 },
    { id: 'hook', label: 'TAKE hook pole', x: 268, y: 250, w: 60, h: 190 },
    { id: 'ledger', label: 'TAKE / TETHER ledger', x: driftX(state, 520 + dx.table, tethered('ledger')), y: Math.min(wy - 34, 452), w: 96, h: 56 },
    { id: 'crate', label: 'CRATE — gear inside', x: driftX(state, 640 + dx.crate, tethered('crate')), y: wy - 62, w: 120, h: 72 },
    { id: 'boat', label: 'ROWBOAT — salvage', x: driftX(state, 392 + dx.boat, tethered('boat')), y: wy - 46, w: 210, h: 64 },
    { id: 'gauge', label: 'READ flood gauge', x: 1212, y: 110, w: 44, h: 400 },
  ];
  return list;
}

export function hotspotAt(state, mx, my) {
  // Smallest box wins, so the ledger on the desk beats the desk itself.
  const hits = hotspots(state).filter((h) => mx >= h.x && mx <= h.x + h.w && my >= h.y && my <= h.y + h.h);
  hits.sort((a, b) => a.w * a.h - b.w * b.h);
  return hits[0] || null;
}

// Bottom inventory strip geometry, shared by hud.js (draw) and main.js (click).
export const INVENTORY = { x: 24, y: 624, slot: 62, gap: 8, max: 12 };
export function inventorySlotAt(mx, my) {
  const { x, y, slot, gap, max } = INVENTORY;
  if (my < y || my > y + slot) return -1;
  const i = Math.floor((mx - x) / (slot + gap));
  if (i < 0 || i >= max) return -1;
  return mx - x - i * (slot + gap) <= slot ? i : -1;
}

// Panel buttons (dial / keypad / gear overlays), drawn by hud.js.
export function panelButtons(state) {
  if (!state.panel) return [];
  const cx = 640; const cy = 330;
  if (state.panel === 'dial') {
    const btns = [];
    for (let i = 0; i < 3; i++) {
      btns.push({ id: `dial-up-${i}`, label: '▲', x: cx - 150 + i * 110, y: cy - 108, w: 84, h: 40 });
      btns.push({ id: `dial-down-${i}`, label: '▼', x: cx - 150 + i * 110, y: cy + 52, w: 84, h: 40 });
    }
    btns.push({ id: 'dial-open', label: 'OPEN SAFE', x: cx - 110, y: cy + 112, w: 220, h: 48 });
    btns.push({ id: 'panel-close', label: 'STEP BACK', x: cx + 130, y: cy + 112, w: 130, h: 48 });
    return btns;
  }
  if (state.panel === 'keypad') {
    const btns = [];
    '123456789C0⌫'.split('').forEach((k, i) => {
      btns.push({ id: `key-${k}`, label: k, x: cx - 150 + (i % 3) * 104, y: cy - 60 + Math.floor(i / 3) * 62, w: 92, h: 52 });
    });
    btns.push({ id: 'key-enter', label: 'OPEN SLUICE', x: cx - 150, y: cy + 196, w: 200, h: 48 });
    btns.push({ id: 'panel-close', label: 'STEP BACK', x: cx + 62, y: cy + 196, w: 138, h: 48 });
    return btns;
  }
  if (state.panel === 'gear') {
    return [
      { id: 'crank-ccw', label: '⟲ CRANK CCW', x: cx - 260, y: cy + 120, w: 200, h: 54 },
      { id: 'crank-cw', label: 'CRANK CW ⟳', x: cx + 60, y: cy + 120, w: 200, h: 54 },
      { id: 'panel-close', label: 'STEP BACK', x: cx - 75, y: cy + 190, w: 150, h: 44 },
    ];
  }
  return [{ id: 'panel-close', label: 'CLOSE JOURNAL', x: cx - 90, y: 560, w: 180, h: 46 }];
}
