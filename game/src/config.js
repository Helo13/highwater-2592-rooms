// HIGHWATER — scope constants. Every number in the title, the HUD footer and
// the README is computed from these tables, never typed twice: the generator
// in world.js really enumerates 12 tides x 18 layouts x 12 lock-chains.

export const TITLE =
  'HIGHWATER — every lock you open floods the room one mark higher, so the next clue floats out of reach: ' +
  '2,592 flooded rooms (12 tides × 18 layouts × 12 lock-chains), 36 tools, 48 flood-marks, 9 endings';

export const SCOPE = Object.freeze({
  tides: 12,        // tide profiles: start water, rise rate, timer, palette
  layouts: 18,      // furniture / hotspot arrangements of the one room
  lockChains: 12,   // ordered lock recipes: code sources + gear order
  tools: 36,        // named tools in data.js; a seeded subset appears per run
  floodMarks: 48,   // 12 major flood-marks, each split into 4 gauge ticks
  endings: 9,       // 3 time bands x 3 salvage bands (see data.js ENDINGS)
  rooms: 12 * 18 * 12, // = 2,592 flooded rooms
});

export const FOOTER_SCOPE =
  '2,592 FLOODED ROOMS · 12 TIDES · 18 LAYOUTS · 12 LOCK-CHAINS · 36 TOOLS · 48 FLOOD-MARKS · 9 ENDINGS';

export const VIEW = Object.freeze({ width: 1280, height: 720 });
export const ROOM = Object.freeze({ x: 24, y: 64, w: 1232, h: 512 }); // the one frame
export const FLOOD_PER_LOCK = 4;   // one major mark = 4 ticks on the 48 gauge
export const FLOOD_PER_MISTAKE = 2; // wrong code: half a mark, never a soft-lock
export const KEEPER = 'MARA VOSS — LOCK-KEEPER, 31 YEARS ON THIS GATE';
