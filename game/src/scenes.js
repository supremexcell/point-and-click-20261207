// THE LANTERN KEEPER — scenes.js
// Scene geometry and words. One clear job: where every hotspot sits in
// each scene, what it is called, and what Mara (and the cottage) says.
// No rules live here — story.js decides what a click does.
//
// Coordinates are world units = screen pixels, y up, origin bottom-left.
// A hotspot is { id, x, y, w, h, label, hint }: a rectangle in the scene
// that answers the mouse. The painter (render.js) draws the matching art
// at the same coordinates.

export const COTTAGE_HOTSPOTS = [
  { id: 'window',  x: 80,  y: 410, w: 220, h: 210, label: 'Window',       hint: 'Dusk over the hills' },
  { id: 'mara',    x: 320, y: 200, w: 210, h: 240, label: 'Mara',         hint: 'The lantern keeper' },
  { id: 'cat',     x: 545, y: 200, w: 130, h: 55,  label: 'Miri the cat', hint: 'She owns the rug' },
  { id: 'key',     x: 690, y: 325, w: 70,  h: 30,  label: 'Brass key',    hint: 'Warm from the firelight' },
  { id: 'lantern', x: 925, y: 275, w: 90,  h: 60,  label: 'Oil lantern',  hint: 'Glowing in the chest' },
  { id: 'chest',   x: 880, y: 200, w: 180, h: 110, label: 'Old chest',    hint: 'Locked tight' },
  { id: 'lamp',    x: 590, y: 520, w: 100, h: 110, label: 'Hanging lamp', hint: 'Dry and dark' },
  { id: 'door',    x: 1100, y: 200, w: 140, h: 340, label: 'Garden door', hint: 'Out to the fireflies' },
];

export const GARDEN_HOTSPOTS = [
  { id: 'moonflower', x: 940, y: 200, w: 260, h: 170, label: 'Moonflowers', hint: 'Glowing pale in the dark' },
  { id: 'well',       x: 330, y: 200, w: 170, h: 120, label: 'Old well',    hint: 'Something glints below' },
  { id: 'fireflies',  x: 560, y: 380, w: 320, h: 180, label: 'Fireflies',   hint: 'Slow sparks in the dusk' },
  { id: 'moon',       x: 100, y: 560, w: 140, h: 140, label: 'The moon',    hint: 'Fat and low tonight' },
  { id: 'door',       x: 60,  y: 200, w: 130, h: 340, label: 'Cottage door', hint: 'Back inside, where it is warm' },
];

// The words. Mara remembers: her lines change with what the player has
// already done, so the same click says something new the second time.
export const LINES = {
  intro: [
    { speaker: 'Mara', text: 'Oh! A visitor. Come in, dear — mind the cat, she owns the rug.' },
    { speaker: 'Mara', text: 'I am Mara, keeper of this cottage. Dusk is coming on, and my lamp has gone dark.' },
  ],
  maraIdle: [
    { speaker: 'Mara', text: 'The hills turn violet at dusk. I have watched them do it for sixty years.' },
    { speaker: 'Mara', text: 'Sit a while, dear. The kettle is warm, and so is the chair by the fire.' },
  ],
  maraAfterKey: [
    { speaker: 'Mara', text: 'That key opens the old chest. My mother kept her lantern in it.' },
  ],
  maraAfterChest: [
    { speaker: 'Mara', text: 'There she is — my lantern. She has not burned in years.' },
  ],
  maraAfterLantern: [
    { speaker: 'Mara', text: 'Light the hanging lamp, dear. The dark is coming on, and this cottage should glow.' },
  ],
  maraFlower: [
    { speaker: 'Mara', text: 'For me? Oh, you sweet thing. Moonflowers smell of rain and old summers.' },
  ],
  keyTake: [
    { speaker: '', text: 'A brass key, warm from the firelight. Taken.' },
  ],
  chestLocked: [
    { speaker: '', text: 'Locked tight. The brass key on the table should fit.' },
  ],
  chestUnlock: [
    { speaker: '', text: 'The key turns with a soft click. The chest opens — and there is the lantern, waiting.' },
  ],
  lanternTake: [
    { speaker: '', text: 'The oil lantern, cool and heavy. Its wick is trimmed and ready.' },
  ],
  lampNoLantern: [
    { speaker: '', text: 'The lamp is dry and dark. It needs a flame — the lantern, perhaps.' },
  ],
  lampLit: [
    { speaker: 'Mara', text: 'Oh — oh, look at that. The cottage glows again.' },
  ],
  cat: [
    { speaker: '', text: 'Miri purrs. The rug is hers, and she knows it.' },
    { speaker: '', text: 'Miri blinks slowly. That is cat for "you may stay".' },
    { speaker: '', text: 'Miri kneads the rug, dreaming of moths.' },
  ],
  window: [
    { speaker: '', text: 'Dusk is settling over the hills. The garden will be full of fireflies soon.' },
  ],
  doorToGarden: [
    { speaker: '', text: 'Cool air, and the smell of rain on stone. The garden hums with fireflies.' },
  ],
  doorToCottage: [
    { speaker: '', text: 'Back inside, where it is warm.' },
  ],
  moonflower: [
    { speaker: '', text: 'A moonflower, glowing pale. Mara would love one.' },
  ],
  moonflowerTaken: [
    { speaker: '', text: 'Moonflower picked. It smells of rain and old summers.' },
  ],
  well: [
    { speaker: '', text: 'The old well. Something glints at the bottom — best left alone.' },
  ],
  fireflies: [
    { speaker: '', text: 'Fireflies drift like slow sparks. The garden keeps its own light.' },
  ],
  moon: [
    { speaker: '', text: 'The moon hangs fat and low, watching the cottage like an old friend.' },
  ],
};
