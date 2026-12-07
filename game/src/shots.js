// THE LANTERN KEEPER — shots.js
// Scripted screenshot poses. One clear job: put the game into a fixed,
// readable state for each screenshot (?shot=cover|garden|chest|win)
// so the images are real renders of the game's own code, identical on
// every run. Nothing here edits pixels — it only sets game state.

import { LINES } from './scenes.js';
import { say } from './story.js';

function showFullLine(G, lines) {
  say(G, lines);
  const line = G.dialogue[0];
  if (line) G.dialogueShown = line.text.length;
}

export function applyShot(G, shot) {
  G.shotMode = shot;
  G.animTime = 1.234; // frozen: pulses, fireflies and twinkle hold still
  G.state = 'playing';
  G.scene = 'cottage';
  G.metMara = true;
  G.playTime = 184;
  G.clicks = 14;

  if (shot === 'cover') {
    // The cover: everything the brief asks for in one frame — the painted
    // cottage with Mara and Miri, three glinting hotspots, a dialogue
    // line, and the inventory strip holding the key and the lantern.
    G.hasKey = true;
    G.chestOpen = true;
    G.hasLantern = true;
    G.inventory = ['key', 'lantern'];
    showFullLine(G, LINES.maraAfterLantern);
  } else if (shot === 'garden') {
    // The second scene: the moonlit garden, fireflies, moonflowers.
    G.scene = 'garden';
    G.hasKey = true;
    G.chestOpen = true;
    G.hasLantern = true;
    G.inventory = ['key', 'lantern'];
    G.playTime = 243;
    G.clicks = 19;
    showFullLine(G, LINES.fireflies);
  } else if (shot === 'chest') {
    // The discovery beat: the chest stands open, the lantern glowing
    // inside it, key already in the inventory.
    G.hasKey = true;
    G.chestOpen = true;
    G.hasLantern = false;
    G.inventory = ['key'];
    G.playTime = 96;
    G.clicks = 7;
    showFullLine(G, LINES.chestUnlock);
  } else if (shot === 'win') {
    // The payoff: the lamp burns gold, the win card over the cottage.
    G.hasKey = true;
    G.chestOpen = true;
    G.hasLantern = true;
    G.lampLit = true;
    G.inventory = ['key', 'lantern'];
    G.state = 'win';
    G.winTime = 1.4;
    G.playTime = 212;
    G.clicks = 16;
    G.dialogue = [];
    G.dialogueIndex = 0;
    G.dialogueShown = 0;
  }
}
