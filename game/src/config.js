// THE LANTERN KEEPER — config.js
// Tuning, layout and palette. One clear job: every number the rest of
// the game balances on lives here, so a layout fix is one edit.

export const WORLD_SEED = 20261207;
export const CANVAS = { x: 1280, y: 720 };
export const CAMERA_SCALE = 1; // 1 world unit = 1 screen pixel

// The cottage floor starts here; everything below it is floorboards.
export const FLOOR_Y = 200;
// Inventory strip height at the very bottom of the screen.
export const INVENTORY_H = 56;
// Dialogue box sits just above the inventory strip.
export const DIALOGUE = { x: 90, y: 64, w: 1100, h: 104 };

// Typewriter speed: characters revealed per second.
export const TYPE_SPEED = 42;

export const PALETTE = {
  wall: 0x6b4a33,
  wallDark: 0x54382a,
  wainscot: 0x4a2e20,
  floor: 0x4a3220,
  floorDark: 0x3a2718,
  beam: 0x38220f,
  duskTop: 0x2b3a6b,
  duskMid: 0x7a5a8a,
  duskLow: 0xe88a4d,
  moon: 0xf5ead0,
  lampGold: 0xffd27a,
  lampDeep: 0xff9a3d,
  glowWarm: 'rgba(255, 200, 110, 0.55)',
  nightBlue: 'rgba(18, 24, 64, 0.42)',
  parchment: 0xf3e5c3,
  parchmentDark: 0xd9c49a,
  ink: 0x2e2118,
  uiDark: 'rgba(20, 12, 8, 0.88)',
  uiEdge: 0xc9a86a,
  hotspot: 0xffd27a,
  text: 0xf5ead0,
  dim: 0xbfae94,
  gardenSkyTop: 0x141c3f,
  gardenSkyMid: 0x3a3a6e,
  gardenSkyLow: 0xc96a4d,
  grass: 0x2e4d2a,
  grassDark: 0x223d20,
  stone: 0x8a8578,
  stoneDark: 0x5e594e,
  flower: 0xf5f0ff,
  firefly: 0xd8ff9a,
};

export const ITEMS = {
  key:     { id: 'key',     name: 'Brass Key',  desc: 'Warm from the firelight.' },
  lantern: { id: 'lantern', name: 'Oil Lantern', desc: 'Her flame, kept for years.' },
  flower:  { id: 'flower',  name: 'Moonflower', desc: 'Pale and sweet-smelling.' },
};
