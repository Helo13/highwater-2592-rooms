// HIGHWATER data tables: the 12 tides, 18 layouts, 12 lock-chains, 36 tools,
// 48 flood-marks and 9 endings the title claims. world.js generates a room by
// picking one row from each of the first three tables (12 x 18 x 12 = 2,592).

// 12 tide profiles: [name, startFlood ticks, seconds on the tide clock, sea hue]
export const TIDES = [
  ['Slack Water', 10, 360, 210], ['First Push', 12, 340, 206], ['Harbour Breath', 12, 330, 214],
  ['Moon Pull', 14, 320, 202], ['Grey Surge', 14, 310, 198], ['Lantern Tide', 15, 305, 218],
  ['Half Drowned', 16, 300, 194], ['Widow\u2019s Rise', 16, 290, 190], ['Blackwater', 17, 285, 186],
  ['Storm Shoulder', 18, 275, 182], ['King Tide', 19, 265, 178], ['The Long Drowning', 20, 255, 174],
].map(([name, startFlood, seconds, hue], i) => ({ id: i, name, startFlood, seconds, hue }));

// 18 layouts: furniture offsets (px) that move every hotspot in the one room.
// [name, safeDx, chartDx, shelfDx, tableDx, crateDx, boatDx]
export const LAYOUTS = [
  ['Keeper\u2019s Usual', 0, 0, 0, 0, 0, 0], ['Chart Hung Low', 0, -40, 30, -30, 60, -50],
  ['Crates to Port', -30, 30, -20, 40, -90, 70], ['Shelf Over Safe', 40, -70, -60, 20, 30, -80],
  ['Table at the Gate', 20, 50, 40, 120, -40, 40], ['Boat Indoors', -50, 0, 60, -60, 90, -120],
  ['Ledger High', 30, -20, -40, -90, 0, 90], ['Narrow Watch', -20, 80, -70, 60, -70, -30],
  ['Storm Stowage', 60, -90, 20, -40, 120, 20], ['Low Shelves', 0, 40, -90, 90, -110, 60],
  ['Gate-Clear', -60, 60, 70, -120, 50, -60], ['Two Tables', 50, -50, -30, 30, -30, 110],
  ['Chart by Window', -40, -120, 50, 0, 80, -90], ['Deep Corner', 70, 20, -50, -70, -60, 30],
  ['Raised Desk', 10, -30, 80, -20, 40, -110], ['Sluice Side', -70, 90, -10, 110, -80, 80],
  ['Old Arrangement', 40, 70, -80, -110, 110, -20], ['Last Watch', -10, -60, 10, 70, -50, 100],
].map(([name, safe, chart, shelf, table, crate, boat], i) =>
  ({ id: i, name, dx: { safe, chart, shelf, table, crate, boat } }));

// 12 lock-chains: where each code hides, in plain sight, and the gear order.
// dial clue -> keypad clue -> crank clue; every chain is story-solvable.
export const LOCK_CHAINS = [
  ['Chart, Clock, Arrows', 'tide chart', 'stopped clock', 'painted arrows'],
  ['Chart, Ledger, Arrows', 'tide chart', 'floating ledger', 'painted arrows'],
  ['Window, Clock, Song', 'window panes', 'stopped clock', 'keeper\u2019s song'],
  ['Chart, Ledger, Song', 'tide chart', 'floating ledger', 'keeper\u2019s song'],
  ['Gauge, Clock, Arrows', 'flood gauge', 'stopped clock', 'painted arrows'],
  ['Window, Ledger, Arrows', 'window panes', 'floating ledger', 'painted arrows'],
  ['Chart, Clock, Song', 'tide chart', 'stopped clock', 'keeper\u2019s song'],
  ['Gauge, Ledger, Song', 'flood gauge', 'floating ledger', 'keeper\u2019s song'],
  ['Window, Clock, Arrows', 'window panes', 'stopped clock', 'painted arrows'],
  ['Chart, Ledger, Arrows II', 'tide chart', 'floating ledger', 'painted arrows'],
  ['Gauge, Clock, Song', 'flood gauge', 'stopped clock', 'keeper\u2019s song'],
  ['Window, Ledger, Song', 'window panes', 'floating ledger', 'keeper\u2019s song'],
].map(([name, dialClue, keypadClue, crankClue], i) => ({ id: i, name, dialClue, keypadClue, crankClue }));

// 36 tools. The first eight are the working set every room needs; the rest are
// salvage — tether or grab them before the water takes them for a better ending.
export const TOOLS = [
  ['brass-key', 'Brass Key', '🔑'], ['tether', 'Iron Tether', '⛓'], ['hook-pole', 'Hook Pole', '🪝'],
  ['ledger', 'Tide Ledger', '📕'], ['gear-sun', 'Sun Gear', '⚙'], ['gear-moon', 'Moon Gear', '⚙'],
  ['gear-tide', 'Tide Gear', '⚙'], ['crank', 'Crank Handle', '🕹'],
  ['oil-can', 'Oil Can', '🛢'], ['lantern', 'Storm Lantern', '🏮'], ['rope', 'Tarred Rope', '🪢'],
  ['wrench', 'Gate Wrench', '🔧'], ['hammer', 'Caulking Hammer', '🔨'], ['chisel', 'Cold Chisel', '🪛'],
  ['compass', 'Brass Compass', '🧭'], ['flask', 'Keeper\u2019s Flask', '🍶'], ['gloves', 'Oilskin Gloves', '🧤'],
  ['boots', 'Waders', '🥾'], ['knife', 'Rigging Knife', '🔪'], ['pliers', 'Pliers', '🗜'],
  ['saw', 'Hand Saw', '🪚'], ['level', 'Spirit Level', '📏'], ['bucket', 'Bail Bucket', '🪣'],
  ['candle', 'Tallow Candle', '🕯'], ['matches', 'Dry Matches', '🔥'], ['chart-case', 'Chart Case', '🗺'],
  ['bell', 'Fog Bell', '🔔'], ['whistle', 'Signal Whistle', '📯'], ['flag', 'Signal Flag', '🚩'],
  ['spyglass', 'Spyglass', '🔭'], ['kettle', 'Iron Kettle', '🫖'], ['bread', 'Wrapped Bread', '🍞'],
  ['letter', 'Sealed Letter', '✉'], ['photo', 'Tin Photograph', '🖼'], ['watch', 'Pocket Watch', '⌚'],
  ['anchor-pin', 'Anchor Pin', '⚓'],
].map(([id, name, icon]) => ({ id, name, icon }));
export const toolById = (id) => TOOLS.find((t) => t.id === id);

// 48 flood-marks: 12 named major marks, each divided into 4 gauge ticks.
// Opening a lock raises the water exactly one major mark (4 ticks).
export const FLOOD_MARKS = Array.from({ length: 48 }, (_, i) => ({
  tick: i + 1,
  major: i % 4 === 3,
  name: ['ankle', 'boot-top', 'knee', 'table-leg', 'chair-seat', 'desk-top',
    'shelf-one', 'waist', 'chest', 'shoulder', 'chin', 'overhead'][Math.floor(i / 4)],
}));

// 9 endings: 3 time bands x 3 salvage bands, named for what Mara carries out.
export const ENDINGS = [
  ['DRY-SHOD', 'Mara steps out with dry boots and every tool accounted for. The gate shuts like a held breath released.'],
  ['POCKETS FULL', 'Out fast, pockets clinking: the ledger, the letter, the photograph — the room gave up its small treasures.'],
  ['LIGHT AND QUICK', 'She leaves the salvage to the tide and takes only herself, quick as a gull off a post.'],
  ['THE KEEPER\u2019S DUE', 'A steady escape, tools tethered in a neat row. Thirty-one years of habit, visible in one wet room.'],
  ['WET TO THE WAIST', 'The water took her waist but not her nerve; half the room\u2019s memory floats out with her.'],
  ['EMPTY HANDS', 'Nothing saved but the keeper. The room keeps its things; the tide keeps the rest.'],
  ['LAST BREATH OF AIR', 'She surfaces through the gate hatch with the final bubble of the room\u2019s air in her lungs.'],
  ['WHAT THE WATER KEPT', 'Slow, soaked, and stubborn: she dragged what she could and named what she could not.'],
  ['THE LONG DROWNING', 'The room filled to the chin-mark. Mara escapes the way the water came in — barely, and changed.'],
].map(([name, text], i) => ({ id: i, name, text, timeBand: Math.floor(i / 3), salvageBand: i % 3 }));

export const HINTS = [
  'The clue is already in the room, in plain sight. Read the chart, the clock, the ledger — Mara painted every number herself.',
  'Before you open a lock, tether or take what floats. Each lock raises the water one whole mark; what is loose drifts out of reach.',
  'The hook pole reaches anything the water carries. Nothing critical is ever lost — only further away, and wetter.',
];
