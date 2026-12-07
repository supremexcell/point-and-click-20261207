// THE LANTERN KEEPER — audio.js
// Synthesised sound effects via LittleJS ZzFX. One clear job: every
// click, chime and purr the game makes, generated in code — no audio
// files, no network, nothing to load.
//
// ZzFX parameter order is (volume, randomness, frequency, attack,
// sustain, release, shape, shapeCurve, slide, ...). Attack must never be
// negative: a negative attack makes the sample length negative, the
// generated buffer empty, and createBuffer throws — which kills the
// whole module.

import { Sound } from '../vendor/littlejs.esm.min.js';

const PRESETS = {
  click:   [0.16, 0,    720, 0, 0.04, 0.05, 0, 1, 0],
  pickup:  [0.28, 0,    660, 0, 0.08, 0.12, 0, 1, 0.5],
  unlock:  [0.30, 0,    300, 0, 0.06, 0.10, 0, 1, 0.9],
  chime:   [0.32, 0,    880, 0, 0.25, 0.35, 0, 1, 0.3],
  light:   [0.35, 0,    523, 0, 0.45, 0.50, 0, 1, 0.6],
  win:     [0.38, 0,    523, 0, 0.60, 0.60, 0, 1, 0.4],
  deny:    [0.22, 0,    160, 0, 0.08, 0.10, 0, 1, -0.3],
  meow:    [0.25, 0.2,  540, 0, 0.18, 0.20, 0, 1, 0.7],
  step:    [0.10, 0.3,  200, 0, 0.04, 0.05, 0, 1, -0.2],
  blip:    [0.10, 0,    980, 0, 0.02, 0.03, 0, 1, 0],
  page:    [0.14, 0.2,  420, 0, 0.03, 0.04, 0, 1, 0.2],
};

const sounds = {};
for (const [name, params] of Object.entries(PRESETS)) {
  sounds[name] = new Sound(params);
}

let muted = false;

export function playSound(name) {
  if (muted || !sounds[name]) return;
  sounds[name].play();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() { return muted; }
