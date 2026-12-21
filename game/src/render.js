// HIGHWATER scene painter: the one tidal lock-keeper's room, drawn whole in a
// single frame — porthole, tide chart with the dial code hidden in plain
// sight, dial safe, keypad sluice, gear gate, desk, shelf, floating crate and
// rowboat, Mara on her platform, and the water that rises one mark per lock.

import { ROOM } from './config.js';
import { FLOOD_MARKS } from './data.js';
import { waterY, driftX } from './input.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function label(ctx, text, x, y, align = 'center') {
  ctx.font = 'bold 12px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 14;
  const lx = align === 'center' ? x - w / 2 : x;
  ctx.fillStyle = 'rgba(6,24,34,0.82)'; rr(ctx, lx, y - 11, w, 20, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(255,196,86,0.75)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = '#ffd98a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, lx + w / 2, y);
}
function gear(ctx, cx, cy, r, teeth, rot, fill) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.fillStyle = fill;
  for (let i = 0; i < teeth; i++) {
    ctx.save(); ctx.rotate((i / teeth) * Math.PI * 2);
    ctx.fillRect(-r * 0.16, -r * 1.18, r * 0.32, r * 0.42); ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#12262e'; ctx.beginPath(); ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawRoom(ctx, state, t) {
  const { room } = state; const dx = room.layout.dx;
  const hue = room.tide.hue;
  // Wall: deep teal plaster over brick, lamp-warm at the top.
  const wall = ctx.createLinearGradient(0, ROOM.y, 0, ROOM.y + ROOM.h);
  wall.addColorStop(0, `hsl(${hue},42%,26%)`); wall.addColorStop(0.6, `hsl(${hue},48%,17%)`);
  wall.addColorStop(1, `hsl(${hue},55%,10%)`);
  ctx.fillStyle = wall; ctx.fillRect(ROOM.x, ROOM.y, ROOM.w, ROOM.h);
  ctx.strokeStyle = 'rgba(255,255,255,0.045)'; ctx.lineWidth = 1;
  for (let y = ROOM.y + 28; y < ROOM.y + ROOM.h; y += 28) {
    ctx.beginPath(); ctx.moveTo(ROOM.x, y); ctx.lineTo(ROOM.x + ROOM.w, y); ctx.stroke();
    for (let x = ROOM.x + ((y / 28) % 2) * 34; x < ROOM.x + ROOM.w; x += 68) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 28); ctx.stroke();
    }
  }
  // Ceiling beams + hanging lamp.
  ctx.fillStyle = '#2a1c12';
  for (let x = ROOM.x + 60; x < ROOM.x + ROOM.w; x += 210) ctx.fillRect(x, ROOM.y, 26, 34);
  const lampX = 640 + Math.sin(t * 0.7) * 6;
  ctx.strokeStyle = '#0c0c0c'; ctx.beginPath(); ctx.moveTo(640, ROOM.y); ctx.lineTo(lampX, ROOM.y + 52); ctx.stroke();
  const glow = ctx.createRadialGradient(lampX, ROOM.y + 66, 4, lampX, ROOM.y + 66, 340);
  glow.addColorStop(0, 'rgba(255,205,110,0.5)'); glow.addColorStop(1, 'rgba(255,205,110,0)');
  ctx.fillStyle = glow; ctx.fillRect(ROOM.x, ROOM.y, ROOM.w, ROOM.h);
  ctx.fillStyle = '#ffcf7a'; ctx.beginPath(); ctx.arc(lampX, ROOM.y + 62, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#17323c'; ctx.beginPath(); ctx.moveTo(lampX - 26, ROOM.y + 58); ctx.lineTo(lampX + 26, ROOM.y + 58); ctx.lineTo(lampX + 12, ROOM.y + 40); ctx.lineTo(lampX - 12, ROOM.y + 40); ctx.fill();

  drawPorthole(ctx, state, t);
  drawChart(ctx, state);
  drawShelf(ctx, state);
  drawSafe(ctx, state);
  drawKeypad(ctx, state);
  drawGate(ctx, state, t);
  drawClock(ctx, state);
  drawDesk(ctx, state);
  drawHookPole(ctx, state);
  drawKeeper(ctx, state, t);
  drawWater(ctx, state, t);
  drawFloating(ctx, state, t);
  drawGauge(ctx, state);
  ctx.strokeStyle = 'rgba(255,217,138,0.35)'; ctx.lineWidth = 2;
  ctx.strokeRect(ROOM.x, ROOM.y, ROOM.w, ROOM.h);
}

function drawPorthole(ctx, state, t) {
  const cx = 185; const cy = 175; const r = 62;
  ctx.fillStyle = '#0a2e44'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8f2f7'; ctx.beginPath(); ctx.arc(cx + 26, cy - 28, 15, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(150,220,240,0.8)'; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    for (let x = -r + 8; x <= r - 8; x += 6) {
      const y = cy + 14 + i * 17 + Math.sin(x * 0.09 + t * 2 + i) * 4;
      if (x === -r + 8) ctx.moveTo(cx + x, y); else ctx.lineTo(cx + x, y);
    }
    ctx.stroke();
  }
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(cx, cy, r + 4, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#7a5a22';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath(); ctx.arc(cx + Math.cos(a) * (r + 4), cy + Math.sin(a) * (r + 4), 4, 0, Math.PI * 2); ctx.fill();
  }
  // Window-pane clue: three lit panes spell the dial code on window chains.
  if (state.room.chain.dialClue === 'window panes') {
    ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 20px system-ui'; ctx.textAlign = 'center';
    state.room.dialCode.forEach((d, i) => ctx.fillText(String(d), cx - 30 + i * 30, cy + 2));
  }
  label(ctx, 'PORTHOLE — tide coming in', cx, cy + r + 26);
}

function drawChart(ctx, state) {
  const x = 470 + state.room.layout.dx.chart; const y = 150; const w = 190; const h = 140;
  ctx.fillStyle = '#e9dcbc'; rr(ctx, x, y, w, h, 4); ctx.fill();
  ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#5b4322'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('TIDE CHART — ' + state.room.tide.name.toUpperCase(), x + w / 2, y + 20);
  // Painted tide curve with three circled marks: the dial code, in plain sight.
  ctx.strokeStyle = '#2e6f8e'; ctx.lineWidth = 3; ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const px = x + 14 + (i / 40) * (w - 28);
    const py = y + 78 - Math.sin(i / 40 * Math.PI * 1.6) * 34;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
  state.room.dialCode.forEach((d, i) => {
    const px = x + 42 + i * 54; const py = y + 52 + (i % 2) * 26;
    ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(px, py, 17, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#c0392b'; ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText(String(d), px, py + 7);
  });
  ctx.fillStyle = '#5b4322'; ctx.font = 'italic 11px Georgia, serif';
  ctx.fillText('“the safe opens on the three high waters”', x + w / 2, y + h - 12);
  label(ctx, 'CLUE IN PLAIN SIGHT — tide chart', x + w / 2, y - 14);
}

function drawShelf(ctx, state) {
  const x = 700 + state.room.layout.dx.shelf; const y = 196;
  ctx.fillStyle = '#4a3220'; ctx.fillRect(x, y, 210, 12); ctx.fillRect(x, y + 52, 210, 12);
  const jars = ['#b5651d', '#2e6f8e', '#7a9e43', '#a03d5c', '#c9973f'];
  jars.forEach((c, i) => {
    ctx.fillStyle = c; rr(ctx, x + 12 + i * 40, y - 34, 28, 34, 5); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x + 16 + i * 40, y - 30, 6, 24);
  });
  if (!state.taken.includes('shelf-gear')) gear(ctx, x + 52, y + 34, 19, 9, 0.4, '#e0a83c');
  ctx.font = '20px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('🛢', x + 120, y + 44); ctx.fillText('🏮', x + 168, y + 44);
  label(ctx, 'SHELF — Sun Gear + salvage', x + 105, y - 52);
}

function drawClock(ctx, state) {
  const cx = 1003; const cy = 168; const r = 46;
  ctx.fillStyle = '#efe6cf'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6b4f26'; ctx.lineWidth = 7; ctx.stroke();
  ctx.fillStyle = '#333'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
  for (let i = 1; i <= 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(String(i), cx + Math.cos(a) * (r - 13), cy + Math.sin(a) * (r - 13) + 4);
  }
  // Stopped hands encode the first two keypad digits on clock chains.
  const [a, b] = state.room.keypadCode;
  const hand = (frac, len, wdt) => {
    const ang = frac * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = '#222'; ctx.lineWidth = wdt; ctx.beginPath();
    ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len); ctx.stroke();
  };
  hand(((a % 12) + b / 10) / 12, 24, 5); hand(b / 10, 36, 3);
  ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
  label(ctx, 'STOPPED CLOCK', cx, cy + r + 20);
}

function drawSafe(ctx, state) {
  const x = 90 + state.room.layout.dx.safe; const y = 330; const w = 150; const h = 150;
  ctx.fillStyle = '#23343d'; rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = state.locks[0] ? '#0d1a20' : '#2e4552'; rr(ctx, x + 14, y + 14, w - 28, h - 28, 8); ctx.fill();
  if (state.locks[0]) {
    ctx.font = '34px system-ui'; ctx.textAlign = 'center'; ctx.fillText('🔑⛓', x + w / 2, y + 88);
    ctx.fillStyle = '#9fd8a8'; ctx.font = 'bold 13px system-ui'; ctx.fillText('SAFE OPEN', x + w / 2, y + 118);
  } else {
    const cx = x + w / 2; const cy = y + 66;
    ctx.strokeStyle = '#e0a83c'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(cx, cy, 40, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2;
      ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 12px system-ui'; ctx.textAlign = 'center';
      ctx.fillText(String(i), cx + Math.cos(ang) * 52, cy + Math.sin(ang) * 52 + 4);
    }
    ctx.strokeStyle = '#ff5a4e'; ctx.lineWidth = 4; ctx.beginPath();
    ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 38); ctx.stroke();
    ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 14px system-ui';
    ctx.fillText('DIAL · LOCK 1', cx, y + h - 18);
  }
  label(ctx, state.locks[0] ? 'LOCK 1 ✓ DIAL SAFE' : 'LOCK 1 — DIAL SAFE', x + w / 2, y - 14);
}

function drawKeypad(ctx, state) {
  const x = 902; const y = 300; const w = 104; const h = 150;
  ctx.fillStyle = '#1b2c35'; rr(ctx, x, y, w, h, 9); ctx.fill();
  ctx.strokeStyle = state.locks[1] ? '#7dd87d' : '#e0a83c'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#0a1a12'; rr(ctx, x + 12, y + 12, w - 24, 34, 5); ctx.fill();
  ctx.fillStyle = state.locks[1] ? '#7dd87d' : '#ffd98a';
  ctx.font = 'bold 19px ui-monospace, monospace'; ctx.textAlign = 'center';
  ctx.fillText(state.locks[1] ? 'OPEN' : (state.keypadEntry.padEnd(4, '·')), x + w / 2, y + 36);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
    ctx.fillStyle = '#33505e'; rr(ctx, x + 14 + c * 30, y + 56 + r * 22, 24, 17, 4); ctx.fill();
    ctx.fillStyle = '#d7eef7'; ctx.font = 'bold 11px system-ui';
    ctx.fillText('123456789*0#'[r * 3 + c], x + 26 + c * 30, y + 69 + r * 22);
  }
  label(ctx, state.locks[1] ? 'LOCK 2 ✓ KEYPAD SLUICE' : 'LOCK 2 — KEYPAD SLUICE', x + w / 2, y - 14);
}

function drawGate(ctx, state, t) {
  const x = 1022; const y = 170; const w = 172; const h = 330;
  const lift = state.locks[2] ? 120 : state.crankDone * 26;
  ctx.fillStyle = '#101e26'; ctx.fillRect(x, y, w, h);
  const sea = ctx.createLinearGradient(0, y, 0, y + h);
  sea.addColorStop(0, '#1d5f7a'); sea.addColorStop(1, '#0a3049');
  ctx.fillStyle = sea; ctx.fillRect(x + 8, y + 8, w - 16, h - 16);
  ctx.strokeStyle = 'rgba(170,230,250,0.75)'; ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    for (let px = 0; px <= w - 24; px += 8) {
      const py = y + 60 + i * 52 + Math.sin(px * 0.07 + t * 2.4 + i * 2) * 5;
      if (px === 0) ctx.moveTo(x + 12 + px, py); else ctx.lineTo(x + 12 + px, py);
    }
    ctx.stroke();
  }
  // Iron gate bars, lifting as the crank turns.
  ctx.fillStyle = '#3d4a52';
  for (let i = 0; i < 6; i++) ctx.fillRect(x + 14 + i * 27, y - lift, 13, h - 6);
  ctx.fillRect(x + 6, y + 40 - lift, w - 12, 16); ctx.fillRect(x + 6, y + h - 70 - lift, w - 12, 16);
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 4; ctx.strokeRect(x, y, w, h);
  // Three gear sockets above the gate, filled in the painted order.
  const names = { 'gear-sun': '#e0a83c', 'gear-moon': '#b9c7d6', 'gear-tide': '#4fb3a9' };
  state.room.gearOrder.forEach((g, i) => {
    const gx = x + 30 + i * 56; const gy = y - 34;
    if (state.gearsFitted.includes(g)) gear(ctx, gx, gy, 21, 9, t * (state.locks[2] ? 1.4 : 0.15) + i, names[g]);
    else {
      ctx.strokeStyle = 'rgba(255,217,138,0.8)'; ctx.setLineDash([5, 5]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(gx, gy, 21, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 10px system-ui'; ctx.textAlign = 'center';
      ctx.fillText(g.replace('gear-', '').toUpperCase(), gx, gy + 3);
    }
  });
  // Painted crank arrows on the gate frame: the crank clue, in plain sight.
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 17px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(state.room.crankSeq.map((d) => (d === 'CW' ? '⟳' : '⟲')).join('  '), x + w / 2, y + h + 26);
  label(ctx, state.locks[2] ? 'LOCK 3 ✓ GEAR GATE — ESCAPE!' : 'LOCK 3 — GEAR GATE + CRANK', x + w / 2, y + 24);
}

function drawDesk(ctx, state) {
  const x = 330 + state.room.layout.dx.table; const y = 470;
  ctx.fillStyle = '#5a3d22'; ctx.fillRect(x, y, 230, 16);
  ctx.fillRect(x + 12, y + 16, 14, 64); ctx.fillRect(x + 204, y + 16, 14, 64);
  ctx.font = '24px system-ui'; ctx.textAlign = 'center';
  if (!state.taken.includes('desk-crank')) ctx.fillText('🕹', x + 44, y - 6);
  ctx.fillText('🕯', x + 196, y - 6); ctx.fillText('🍞', x + 150, y - 4);
  label(ctx, 'DESK — crank handle', x + 115, y + 96);
}

function drawHookPole(ctx, state) {
  if (state.taken.includes('hook')) return;
  ctx.strokeStyle = '#c9a35c'; ctx.lineWidth = 6; ctx.beginPath();
  ctx.moveTo(286, 440); ctx.lineTo(306, 258); ctx.stroke();
  ctx.strokeStyle = '#e0a83c'; ctx.lineWidth = 5; ctx.beginPath();
  ctx.arc(312, 250, 13, Math.PI * 0.9, Math.PI * 2.1); ctx.stroke();
  label(ctx, 'HOOK POLE — reaches floaters', 296, 232);
}

function drawKeeper(ctx, state, t) {
  // Mara on her raised platform, water at her boots — silhouette with lantern.
  const x = 292; const baseY = 404; const bob = Math.sin(t * 1.6) * 2;
  ctx.fillStyle = '#4a3220'; ctx.fillRect(x - 62, baseY, 124, 14);
  ctx.fillRect(x - 52, baseY + 14, 12, 150); ctx.fillRect(x + 40, baseY + 14, 12, 150);
  const hipY = baseY - 58 + bob; const shY = baseY - 108 + bob; const headY = shY - 24;
  ctx.strokeStyle = '#16232b'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, hipY); ctx.lineTo(x - 14, baseY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, hipY); ctx.lineTo(x + 16, baseY); ctx.stroke();
  ctx.fillStyle = '#c8542e'; // oilskin coat
  ctx.beginPath(); ctx.moveTo(x - 24, hipY + 12); ctx.lineTo(x - 17, shY); ctx.lineTo(x + 17, shY);
  ctx.lineTo(x + 24, hipY + 12); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#a8431f'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(x + 15, shY + 8); ctx.lineTo(x + 46, shY + 38); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 15, shY + 8); ctx.lineTo(x - 38, shY + 44); ctx.stroke();
  ctx.fillStyle = '#e8b48c'; ctx.beginPath(); ctx.arc(x, headY, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2c2118'; ctx.beginPath(); ctx.arc(x, headY - 5, 18, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(x - 21, headY - 8, 42, 6); // sou'wester brim
  ctx.fillStyle = '#2c2118';
  ctx.beginPath(); ctx.arc(x - 6, headY + 2, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 6, headY + 2, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, headY + 7, 6, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  ctx.fillStyle = '#ffd98a'; ctx.fillRect(x - 14, shY - 4, 28, 9); // scarf
  ctx.font = '26px system-ui'; ctx.textAlign = 'center'; ctx.fillText('🏮', x + 54, shY + 52);
  label(ctx, 'MARA VOSS, LOCK-KEEPER', x, headY - 42);
}

function drawWater(ctx, state, t) {
  const wy = waterY(state.flood);
  const grad = ctx.createLinearGradient(0, wy, 0, ROOM.y + ROOM.h);
  grad.addColorStop(0, 'rgba(64,178,205,0.62)'); grad.addColorStop(1, 'rgba(10,64,92,0.88)');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.moveTo(ROOM.x, ROOM.y + ROOM.h);
  for (let x = ROOM.x; x <= ROOM.x + ROOM.w; x += 16) {
    ctx.lineTo(x, wy + Math.sin(x * 0.045 + t * 2.6) * 4);
  }
  ctx.lineTo(ROOM.x + ROOM.w, ROOM.y + ROOM.h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(210,245,255,0.9)'; ctx.lineWidth = 3; ctx.beginPath();
  for (let x = ROOM.x; x <= ROOM.x + ROOM.w; x += 16) {
    const y = wy + Math.sin(x * 0.045 + t * 2.6) * 4;
    if (x === ROOM.x) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  // Foam flecks + rising bubbles under the surface.
  ctx.fillStyle = 'rgba(230,250,255,0.55)';
  for (let i = 0; i < 46; i++) {
    const bx = ROOM.x + ((i * 173) % ROOM.w);
    const by = wy + 12 + ((i * 67 + Math.floor(t * 26)) % Math.max(30, ROOM.y + ROOM.h - wy - 16));
    ctx.beginPath(); ctx.arc(bx, by, 1.6 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
  // Submerged floor, barrels and crates under the surface, so the flooded
  // half of the room reads as a drowned workplace, not empty blue.
  ctx.fillStyle = 'rgba(24,16,10,0.55)';
  ctx.fillRect(ROOM.x, ROOM.y + ROOM.h - 26, ROOM.w, 26);
  ctx.strokeStyle = 'rgba(255,220,170,0.18)'; ctx.lineWidth = 2;
  for (let x = ROOM.x + 40; x < ROOM.x + ROOM.w; x += 90) {
    ctx.beginPath(); ctx.moveTo(x, ROOM.y + ROOM.h - 26); ctx.lineTo(x - 18, ROOM.y + ROOM.h); ctx.stroke();
  }
  for (const [bx2, bh] of [[420, 74], [486, 58], [820, 82], [888, 60]]) {
    ctx.fillStyle = 'rgba(70,44,24,0.75)';
    rr(ctx, bx2, ROOM.y + ROOM.h - 26 - bh, 52, bh, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(20,12,6,0.8)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(bx2, ROOM.y + ROOM.h - 26 - bh * 0.66);
    ctx.lineTo(bx2 + 52, ROOM.y + ROOM.h - 26 - bh * 0.66);
    ctx.moveTo(bx2, ROOM.y + ROOM.h - 26 - bh * 0.33);
    ctx.lineTo(bx2 + 52, ROOM.y + ROOM.h - 26 - bh * 0.33); ctx.stroke();
  }
  ctx.font = '22px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('🐟', 560 + Math.sin(t * 0.9) * 30, Math.min(wy + 90, 520));
  ctx.fillText('🐟', 760 + Math.cos(t * 0.7) * 36, Math.min(wy + 140, 545));
  label(ctx, `WATERLINE ${state.flood}/48 · next lock +1 mark`, 176, wy + 26);
}

function drawFloating(ctx, state, t) {
  const wy = waterY(state.flood); const dx = state.room.layout.dx;
  const bob = (ph) => Math.sin(t * 2 + ph) * 4;
  // Rowboat with salvage, drifting right after each lock unless tethered.
  const bx = driftX(state, 392 + dx.boat, state.tethered.includes('boat'));
  const by = wy - 8 + bob(0);
  ctx.fillStyle = '#7a4a26';
  ctx.beginPath(); ctx.moveTo(bx, by - 26); ctx.lineTo(bx + 210, by - 26);
  ctx.lineTo(bx + 178, by + 14); ctx.lineTo(bx + 34, by + 14); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#96602f'; ctx.fillRect(bx + 6, by - 34, 198, 10);
  ctx.font = '24px system-ui'; ctx.textAlign = 'center';
  if (!state.taken.includes('boat-gear')) gear(ctx, bx + 60, by - 44 + bob(1), 17, 9, 0.8, '#b9c7d6');
  ctx.fillText('🧭', bx + 116, by - 38 + bob(2)); ctx.fillText('✉', bx + 158, by - 38 + bob(3));
  if (state.tethered.includes('boat')) tetherLine(ctx, bx + 20, by - 30);
  label(ctx, 'ROWBOAT — Moon Gear + salvage' + (state.tethered.includes('boat') ? ' ⛓' : ''), bx + 105, by - 76);
  // Crate with the third gear.
  const cx = driftX(state, 640 + dx.crate, state.tethered.includes('crate'));
  const cy = wy - 40 + bob(2.4);
  ctx.fillStyle = '#8a5f31'; rr(ctx, cx, cy, 120, 66, 5); ctx.fill();
  ctx.strokeStyle = '#5e3f1e'; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 120, cy + 66);
  ctx.moveTo(cx + 120, cy); ctx.lineTo(cx, cy + 66); ctx.stroke();
  if (!state.taken.includes('crate-gear')) gear(ctx, cx + 60, cy - 14 + bob(0.5), 19, 10, 1.9, '#4fb3a9');
  if (state.tethered.includes('crate')) tetherLine(ctx, cx + 12, cy);
  label(ctx, 'CRATE — Tide Gear' + (state.tethered.includes('crate') ? ' ⛓ TETHERED' : ' — tether me!'), cx + 60, cy - 48);
  // The ledger, floating on a plank — keypad clue that drifts away.
  if (!state.taken.includes('ledger')) {
    const lx = driftX(state, 520 + dx.table, state.tethered.includes('ledger'));
    const ly = Math.min(wy - 12, 464) + bob(4);
    ctx.fillStyle = '#6e4b28'; ctx.fillRect(lx - 8, ly, 112, 10);
    ctx.fillStyle = '#7d2e35'; rr(ctx, lx + 18, ly - 30, 60, 32, 3); ctx.fill();
    ctx.fillStyle = '#f3e5c3'; ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('LEDGER', lx + 48, ly - 16);
    ctx.fillText(state.room.keypadCode.join(' '), lx + 48, ly - 4);
    if (state.tethered.includes('ledger')) tetherLine(ctx, lx + 10, ly - 6);
    label(ctx, 'TIDE LEDGER — keypad clue' + (state.tethered.includes('ledger') ? ' ⛓' : ''), lx + 48, ly - 46);
  }
}

function tetherLine(ctx, x, y) {
  ctx.strokeStyle = '#d8d8d8'; ctx.lineWidth = 3; ctx.setLineDash([6, 4]);
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 30, y - 120); ctx.stroke(); ctx.setLineDash([]);
  ctx.font = '18px system-ui'; ctx.textAlign = 'center'; ctx.fillText('⚓', x - 32, y - 126);
}

function drawGauge(ctx, state) {
  const x = 1218; const top = ROOM.y + 46; const h = ROOM.h - 92;
  ctx.fillStyle = 'rgba(6,24,34,0.85)'; rr(ctx, x - 6, top - 30, 40, h + 62, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,196,86,0.7)'; ctx.stroke();
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 10px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('FLOOD', x + 14, top - 18); ctx.fillText('48', x + 14, top - 6);
  FLOOD_MARKS.forEach((mark, i) => {
    const y = top + h - ((i + 1) / 48) * h;
    const reached = state.flood >= i + 1;
    ctx.strokeStyle = reached ? '#54c8e8' : 'rgba(255,255,255,0.28)';
    ctx.lineWidth = mark.major ? 3 : 1;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (mark.major ? 24 : 13), y); ctx.stroke();
    if (mark.major) {
      ctx.fillStyle = reached ? '#aee6f7' : 'rgba(255,255,255,0.45)';
      ctx.font = 'bold 9px system-ui'; ctx.textAlign = 'left';
      ctx.fillText(String(i + 1), x + 26, y + 3);
    }
  });
  const wy = waterY(state.flood);
  ctx.fillStyle = '#ff5a4e';
  ctx.beginPath(); ctx.moveTo(x - 4, wy); ctx.lineTo(x + 6, wy - 6); ctx.lineTo(x + 6, wy + 6); ctx.fill();
}
