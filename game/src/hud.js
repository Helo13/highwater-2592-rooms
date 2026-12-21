// HIGHWATER HUD: the dense frame around the one room — header counters, the
// three-lock checklist, "the room remembers" deeds, Mara's dialog line, the
// labelled inventory strip, control hints and the scope footer. Plus the
// dial / keypad / gear / journal panels and the ending debrief.

import { FOOTER_SCOPE, KEEPER, SCOPE } from './config.js';
import { toolById, FLOOD_MARKS } from './data.js';
import { salvageCount, endingFor } from './world.js';
import { INVENTORY, panelButtons } from './input.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function panel(ctx, x, y, w, h, alpha = 0.88) {
  ctx.fillStyle = `rgba(7,26,36,${alpha})`; rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(255,196,86,0.65)'; ctx.lineWidth = 1.5; ctx.stroke();
}
const mmss = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;

export function drawHud(ctx, state, meta) {
  const { room } = state;
  ctx.fillStyle = '#08161f'; ctx.fillRect(0, 0, 1280, 720);
  // Header: name, room identity, tide clock, flood gauge readout.
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#ffd98a'; ctx.font = '900 27px Georgia, serif';
  ctx.fillText('HIGHWATER', 24, 38);
  ctx.fillStyle = '#aee6f7'; ctx.font = 'bold 14px system-ui';
  ctx.fillText(`Room ${room.roomNumber.toLocaleString('en-US')} of 2,592 · Tide ${room.tide.id + 1}/12 “${room.tide.name}” · Layout ${room.layout.id + 1}/18 “${room.layout.name}” · Chain ${room.chain.id + 1}/12 “${room.chain.name}”`, 212, 26);
  ctx.fillStyle = '#d7eef7'; ctx.font = '13px system-ui';
  ctx.fillText('Every lock you open floods the room one mark higher — tether what floats before you turn the next key.', 212, 47);
  ctx.textAlign = 'right';
  ctx.fillStyle = state.secondsLeft < 60 ? '#ff8a7a' : '#ffd98a'; ctx.font = '900 26px ui-monospace, monospace';
  ctx.fillText(`⏱ ${mmss(state.secondsLeft)}`, 1256, 34);
  ctx.fillStyle = '#54c8e8'; ctx.font = 'bold 14px system-ui';
  const mark = FLOOD_MARKS[Math.min(47, Math.max(0, state.flood - 1))];
  ctx.fillText(`FLOOD-MARK ${state.flood}/48 (${mark.name}) · escaped ${meta.escaped}`, 1256, 54);
  drawDialog(ctx, state);
  drawInventory(ctx, state);
  // Footer scope, on every frame.
  ctx.textAlign = 'center'; ctx.fillStyle = '#8fb8c9'; ctx.font = 'bold 13px system-ui';
  ctx.fillText(FOOTER_SCOPE, 872, 712);
  ctx.textAlign = 'left'; ctx.fillStyle = '#6f97a8'; ctx.font = '12px system-ui';
  ctx.fillText('Click hotspots · H hint · J journal · P pause · R restart', 24, 712);
  if (state.paused) {
    panel(ctx, 490, 300, 300, 90, 0.94);
    ctx.fillStyle = '#ffd98a'; ctx.font = '900 30px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('⏸ PAUSED', 640, 345);
    ctx.font = '14px system-ui'; ctx.fillStyle = '#d7eef7'; ctx.fillText('The tide waits for no one — except now. P to resume.', 640, 372);
  }
}

function drawDialog(ctx, state) {
  panel(ctx, 24, 580, 1232, 28, 0.92);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffb35c'; ctx.font = 'bold 12px system-ui';
  ctx.fillText(KEEPER.split(' — ')[0] + ':', 36, 599);
  ctx.fillStyle = '#f3ecd9'; ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText(state.dialog, 150, 599);
}

function drawInventory(ctx, state) {
  const { x, y, slot, gap, max } = INVENTORY;
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 12px system-ui';
  ctx.fillText('INVENTORY — what you have found (click to select, then click where to use it)', x, y - 6);
  for (let i = 0; i < max; i++) {
    const sx = x + i * (slot + gap);
    const id = state.inventory[i];
    ctx.fillStyle = id ? 'rgba(23,52,66,0.95)' : 'rgba(13,32,42,0.7)';
    rr(ctx, sx, y, slot, slot, 8); ctx.fill();
    ctx.strokeStyle = state.selected === id && id ? '#ffd98a' : 'rgba(255,196,86,0.4)';
    ctx.lineWidth = state.selected === id && id ? 3 : 1.5; ctx.stroke();
    if (id) {
      const tool = toolById(id);
      ctx.font = '26px system-ui'; ctx.textAlign = 'center';
      ctx.fillText(tool.icon, sx + slot / 2, y + 30);
      ctx.fillStyle = '#d7eef7'; ctx.font = 'bold 9px system-ui';
      const words = tool.name.split(' ');
      ctx.fillText(words.slice(0, 2).join(' '), sx + slot / 2, y + 46);
      if (words.length > 2) ctx.fillText(words.slice(2).join(' '), sx + slot / 2, y + 57);
      ctx.fillStyle = '#8fb8c9'; ctx.font = 'bold 10px system-ui'; ctx.textAlign = 'left';
      ctx.fillText(String(i + 1), sx + 5, y + 14);
    }
  }
  // Right of the strip: salvage + mistakes counters.
  const rx = x + max * (slot + gap) + 14;
  ctx.textAlign = 'left'; ctx.fillStyle = '#aee6f7'; ctx.font = 'bold 14px system-ui';
  ctx.fillText(`Salvage saved ${salvageCount(state)}/6`, rx, y + 22);
  ctx.fillStyle = '#ffb35c';
  ctx.fillText(`Mistakes ${state.mistakes} · hints ${state.hintsUsed}`, rx, y + 44);
}

// Lock checklist + deeds as two strips along the room's top edge, so no
// hotspot hides behind them: locks left, "the room remembers" right.
export function drawSidePanel(ctx, state) {
  panel(ctx, 32, 72, 606, 30, 0.88);
  ctx.textAlign = 'left'; ctx.font = 'bold 14px system-ui';
  const rows = [
    ['1 DIAL SAFE', state.locks[0]],
    ['2 KEYPAD SLUICE', state.locks[1]],
    [`3 GEAR GATE ${state.gearsFitted.length}/3 · crank ${state.crankDone}/3`, state.locks[2]],
  ];
  let x = 46;
  ctx.fillStyle = '#ffd98a'; ctx.fillText('LOCKS:', x, 92); x += 62;
  for (const [name, done] of rows) {
    ctx.fillStyle = done ? '#7dd87d' : '#ffb35c';
    const text = `${done ? '☑' : '☐'} ${name}`;
    ctx.fillText(text, x, 92);
    x += ctx.measureText(text).width + 22;
  }
  panel(ctx, 650, 72, 552, 30, 0.88);
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 13px system-ui';
  const last = state.deeds[state.deeds.length - 1];
  ctx.fillText(`THE ROOM REMEMBERS ${state.deeds.length} THINGS YOU DID` +
    (last ? ` — last: ${last}` : ''), 664, 92);
}

export function drawPanelOverlay(ctx, state) {
  if (!state.panel) return;
  ctx.fillStyle = 'rgba(4,14,20,0.45)'; ctx.fillRect(0, 0, 1280, 720);
  const cx = 640;
  if (state.panel === 'dial') {
    panel(ctx, cx - 300, 150, 600, 380, 0.96);
    ctx.textAlign = 'center'; ctx.fillStyle = '#ffd98a'; ctx.font = '900 26px Georgia, serif';
    ctx.fillText('LOCK 1 — THE DIAL SAFE', cx, 196);
    ctx.fillStyle = '#cfe8f2'; ctx.font = '14px system-ui';
    ctx.fillText(`Three wheels. The combination is painted on the ${state.room.chain.dialClue}, in plain sight.`, cx, 222);
    state.dial.forEach((d, i) => {
      const wx = cx - 150 + i * 110;
      ctx.fillStyle = '#17323c'; rr(ctx, wx, 252, 84, 84, 12); ctx.fill();
      ctx.strokeStyle = '#e0a83c'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#ffd98a'; ctx.font = '900 52px ui-monospace, monospace';
      ctx.fillText(String(d), wx + 42, 312);
    });
    ctx.fillStyle = '#ffb35c'; ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText('Opening it floods the room one mark. Tether what floats first.', cx, 514);
  } else if (state.panel === 'keypad') {
    panel(ctx, cx - 300, 120, 600, 470, 0.96);
    ctx.textAlign = 'center'; ctx.fillStyle = '#ffd98a'; ctx.font = '900 26px Georgia, serif';
    ctx.fillText('LOCK 2 — THE KEYPAD SLUICE', cx, 164);
    ctx.fillStyle = '#cfe8f2'; ctx.font = '14px system-ui';
    ctx.fillText(`Four digits from the ${state.room.chain.keypadClue}. Type them or click.`, cx, 190);
    ctx.fillStyle = '#0a1a12'; rr(ctx, cx - 150, 206, 300, 56, 9); ctx.fill();
    ctx.strokeStyle = '#54c8e8'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#7dd87d'; ctx.font = '900 38px ui-monospace, monospace';
    ctx.fillText(state.keypadEntry.padEnd(4, '·').split('').join(' '), cx, 246);
    ctx.fillStyle = '#ffb35c'; ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText('The sluice lets the harbour in: +1 flood-mark when it opens.', cx, 566);
  } else if (state.panel === 'gear') {
    panel(ctx, cx - 330, 140, 660, 420, 0.96);
    ctx.textAlign = 'center'; ctx.fillStyle = '#ffd98a'; ctx.font = '900 26px Georgia, serif';
    ctx.fillText('LOCK 3 — THE GEAR GATE', cx, 186);
    ctx.fillStyle = '#cfe8f2'; ctx.font = '14px system-ui';
    ctx.fillText('Fit the three gears in the painted order, then crank the arrows: ' +
      state.room.crankSeq.map((d) => (d === 'CW' ? '⟳ CW' : '⟲ CCW')).join(' · '), cx, 214);
    state.room.gearOrder.forEach((g, i) => {
      const gx = cx - 170 + i * 170; const fitted = state.gearsFitted.includes(g);
      ctx.fillStyle = fitted ? 'rgba(46,94,52,0.9)' : 'rgba(23,50,66,0.9)';
      rr(ctx, gx - 72, 244, 144, 120, 12); ctx.fill();
      ctx.strokeStyle = fitted ? '#7dd87d' : '#e0a83c'; ctx.lineWidth = 3; ctx.stroke();
      drawGearIcon(ctx, gx, 292, 30, fitted ? '#a8e6a8' : '#e0a83c');
      ctx.fillStyle = '#f3ecd9'; ctx.font = 'bold 15px system-ui';
      ctx.fillText(g.replace('gear-', '').toUpperCase() + ' GEAR', gx, 338);
      ctx.fillStyle = fitted ? '#7dd87d' : '#ffb35c'; ctx.font = 'bold 12px system-ui';
      ctx.fillText(fitted ? '✓ FITTED' : `step ${i + 1} · select it, click gate`, gx, 356);
    });
    ctx.fillStyle = '#ffb35c'; ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText(`Crank turns ${state.crankDone}/3 — the last turn floods the room and frees you.`, cx, 404);
  } else if (state.panel === 'journal') {
    panel(ctx, cx - 340, 110, 680, 480, 0.97);
    ctx.textAlign = 'left'; ctx.fillStyle = '#ffd98a'; ctx.font = '900 25px Georgia, serif';
    ctx.fillText('MARA\u2019S JOURNAL — clues read in plain sight', cx - 310, 156);
    ctx.fillStyle = '#f3ecd9'; ctx.font = '16px Georgia, serif';
    const lines = state.journal.length ? state.journal : ['Nothing read yet. Click the chart, the clock, the ledger.'];
    lines.slice(-11).forEach((line, i) => ctx.fillText('· ' + line, cx - 310, 198 + i * 32));
  }
  for (const b of panelButtons(state)) {
    ctx.fillStyle = b.id.includes('open') || b.id.includes('enter') ? '#8a5a16' : '#24485a';
    rr(ctx, b.x, b.y, b.w, b.h, 9); ctx.fill();
    ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 16px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 6);
  }
}

export function drawEnding(ctx, state, meta) {
  ctx.fillStyle = 'rgba(4,14,20,0.62)'; ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 290, 96, 700, 470, 0.97);
  ctx.textAlign = 'center';
  if (state.phase === 'escaped') {
    const ending = endingFor(state);
    ctx.fillStyle = '#7dd87d'; ctx.font = '900 21px system-ui';
    ctx.fillText(`ESCAPED — ENDING ${ending.id + 1} OF ${SCOPE.endings}`, 640, 152);
    ctx.fillStyle = '#ffd98a'; ctx.font = '900 46px Georgia, serif';
    ctx.fillText(ending.name, 640, 204);
    ctx.fillStyle = '#f3ecd9'; ctx.font = 'italic 17px Georgia, serif';
    wrapText(ctx, ending.text, 640, 244, 620, 25);
  } else {
    ctx.fillStyle = '#ff8a7a'; ctx.font = '900 21px system-ui';
    ctx.fillText('THE ROOM FILLED', 640, 152);
    ctx.fillStyle = '#ffd98a'; ctx.font = '900 46px Georgia, serif';
    ctx.fillText('OVERHEAD MARK', 640, 204);
    ctx.fillStyle = '#f3ecd9'; ctx.font = 'italic 17px Georgia, serif';
    wrapText(ctx, 'Forty-eight marks of harbour water, and the last of the air gone. Mara\u2019s lantern still burns somewhere under the gate — try the next tide.', 640, 244, 620, 25);
  }
  const stats = [
    [`Room ${state.room.roomNumber.toLocaleString('en-US')} / 2,592`, `Tide “${state.room.tide.name}”`],
    [`Time ${mmss(state.elapsed)}`, `Flood-mark ${state.flood}/48`],
    [`Salvage saved ${salvageCount(state)}/6`, `Mistakes ${state.mistakes} · hints ${state.hintsUsed}`],
    [`Deeds remembered ${state.deeds.length}`, `Rooms escaped ${meta.escaped}`],
  ];
  ctx.font = 'bold 17px system-ui';
  stats.forEach((row, i) => {
    ctx.fillStyle = '#aee6f7'; ctx.textAlign = 'right'; ctx.fillText(row[0], 622, 356 + i * 36);
    ctx.fillStyle = '#f3ecd9'; ctx.textAlign = 'left'; ctx.fillText(row[1], 658, 356 + i * 36);
  });
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 18px system-ui';
  ctx.fillText('Press N for the next flooded room · R to retry this one', 640, 532);
  ctx.fillStyle = '#8fb8c9'; ctx.font = 'bold 13px system-ui';
  ctx.fillText(FOOTER_SCOPE, 640, 554);
}

// A drawn gear (the ⚙ emoji renders near-black on dark panels).
function drawGearIcon(ctx, cx, cy, r, fill) {
  ctx.save(); ctx.translate(cx, cy); ctx.fillStyle = fill;
  for (let i = 0; i < 9; i++) {
    ctx.save(); ctx.rotate((i / 9) * Math.PI * 2);
    ctx.fillRect(-r * 0.16, -r * 1.2, r * 0.32, r * 0.44); ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#12262e'; ctx.beginPath(); ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function wrapText(ctx, text, cx, y, maxWidth, lineHeight) {
  const words = text.split(' '); let line = ''; let ly = y;
  for (const word of words) {
    if (ctx.measureText(line + word).width > maxWidth) {
      ctx.fillText(line.trim(), cx, ly); line = ''; ly += lineHeight;
    }
    line += word + ' ';
  }
  ctx.fillText(line.trim(), cx, ly);
}
