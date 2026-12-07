// THE LANTERN KEEPER — story.js
// Game state and rules. One clear job: what the player has, where they
// are, what a click does, and what is said next. Nothing here draws.
//
// The puzzle chain: take the brass key → unlock the chest → take the
// oil lantern → light the hanging lamp → the cottage glows (win). The
// moonflower is an optional side thread: pick one in the garden, give it
// to Mara, and she remembers.

import { vec2, rgb } from '../vendor/littlejs.esm.min.js';
import { COTTAGE_HOTSPOTS, GARDEN_HOTSPOTS, LINES } from './scenes.js';
import { ITEMS } from './config.js';

const GOLD = rgb(1, 0.82, 0.48);
import { playSound } from './audio.js';

export function makeStory() {
  return {
    state: 'title',        // title | playing | win
    scene: 'cottage',      // cottage | garden
    hasKey: false,
    chestOpen: false,
    hasLantern: false,
    lampLit: false,
    hasFlower: false,
    flowerGiven: false,
    metMara: false,
    catPets: 0,
    clicks: 0,
    playTime: 0,
    winTime: 0,            // seconds since the lamp was lit
    dialogue: [],          // queued lines { speaker, text }
    dialogueIndex: 0,
    dialogueShown: 0,      // typewriter: characters revealed of current line
    hovered: null,         // hotspot under the mouse, or null
    inventory: [],         // item ids, in pickup order
  };
}

export function currentHotspots(G) {
  const list = G.scene === 'cottage' ? COTTAGE_HOTSPOTS : GARDEN_HOTSPOTS;
  return list.filter((h) => hotspotVisible(G, h.id));
}

// A hotspot shows only while it makes sense: the key vanishes once
// taken, the lantern leaves the shelf once taken, the lamp stops being
// a puzzle once it burns.
export function hotspotVisible(G, id) {
  switch (id) {
    case 'key': return !G.hasKey;
    case 'lantern': return G.chestOpen && !G.hasLantern;
    case 'chest': return true;
    case 'lamp': return true;
    default: return true;
  }
}

export function hotspotAt(G, pos) {
  for (const h of currentHotspots(G)) {
    if (pos.x >= h.x && pos.x <= h.x + h.w && pos.y >= h.y && pos.y <= h.y + h.h) return h;
  }
  return null;
}

export function say(G, lines) {
  G.dialogue = lines.map((l) => ({ ...l }));
  G.dialogueIndex = 0;
  G.dialogueShown = 0;
}

export function dialogueOpen(G) {
  return G.dialogueIndex < G.dialogue.length;
}

export function currentLine(G) {
  return G.dialogue[G.dialogueIndex] || null;
}

// Advance the dialogue box: finish the typing line, then the next line,
// then close. Returns true when a click was consumed by the box.
export function advanceDialogue(G) {
  const line = currentLine(G);
  if (!line) return false;
  if (G.dialogueShown < line.text.length) {
    G.dialogueShown = line.text.length;
    playSound('blip');
    return true;
  }
  G.dialogueIndex++;
  G.dialogueShown = 0;
  playSound('page');
  return true;
}

function giveItem(G, id) {
  if (!G.inventory.includes(id)) G.inventory.push(id);
}

export function itemName(id) {
  return (ITEMS[id] || { name: id }).name;
}

// ---- the click rules ----

export function clickHotspot(G, id) {
  G.clicks++;
  switch (id) {
    case 'key': {
      G.hasKey = true;
      giveItem(G, 'key');
      playSound('pickup');
      G.juice.floatText(vec2(725, 370), 'Brass Key', GOLD);
      say(G, LINES.keyTake);
      break;
    }
    case 'chest': {
      if (!G.chestOpen) {
        if (G.hasKey) {
          G.chestOpen = true;
          playSound('unlock');
          G.juice.burst(vec2(970, 260), GOLD, 16, 70, 3, 0.9);
          say(G, LINES.chestUnlock);
        } else {
          playSound('deny');
          say(G, LINES.chestLocked);
        }
      } else if (!G.hasLantern) {
        // The chest stands open; the lantern inside is the thing to take.
        takeLantern(G);
      } else {
        playSound('page');
        say(G, [{ speaker: '', text: 'The chest stands open and empty, smelling of cedar and old summers.' }]);
      }
      break;
    }
    case 'lantern': {
      takeLantern(G);
      break;
    }
    case 'lamp': {
      if (G.lampLit) {
        say(G, [{ speaker: '', text: 'The lamp burns steady and gold. The whole cottage hums with it.' }]);
      } else if (G.hasLantern) {
        G.lampLit = true;
        G.state = 'win';
        G.winTime = 0;
        playSound('light');
        playSound('win');
        G.juice.flashWarm(0.55);
        G.juice.addTrauma(0.25);
        G.juice.burst(vec2(640, 575), GOLD, 26, 90, 3.5, 1.1);
        say(G, LINES.lampLit);
      } else {
        playSound('deny');
        say(G, LINES.lampNoLantern);
      }
      break;
    }
    case 'mara': {
      playSound('click');
      if (G.hasFlower && !G.flowerGiven) {
        G.flowerGiven = true;
        G.inventory = G.inventory.filter((i) => i !== 'flower');
        G.juice.burst(vec2(425, 380), GOLD, 18, 60, 3, 1.0);
        say(G, LINES.maraFlower);
      } else if (!G.metMara) {
        G.metMara = true;
        say(G, LINES.intro);
      } else if (G.hasLantern) {
        say(G, LINES.maraAfterLantern);
      } else if (G.chestOpen) {
        say(G, LINES.maraAfterChest);
      } else if (G.hasKey) {
        say(G, LINES.maraAfterKey);
      } else {
        say(G, [LINES.maraIdle[G.catPets % LINES.maraIdle.length]]);
      }
      break;
    }
    case 'cat': {
      playSound('meow');
      say(G, [LINES.cat[G.catPets % LINES.cat.length]]);
      G.catPets++;
      break;
    }
    case 'window': {
      playSound('page');
      say(G, LINES.window);
      break;
    }
    case 'door': {
      playSound('step');
      if (G.scene === 'cottage') {
        G.scene = 'garden';
        say(G, LINES.doorToGarden);
      } else {
        G.scene = 'cottage';
        say(G, LINES.doorToCottage);
      }
      break;
    }
    case 'moonflower': {
      if (!G.hasFlower) {
        G.hasFlower = true;
        giveItem(G, 'flower');
        playSound('pickup');
        G.juice.burst(vec2(1070, 300), GOLD, 14, 60, 3, 0.9);
        say(G, LINES.moonflowerTaken);
      } else {
        say(G, LINES.moonflower);
      }
      break;
    }
    case 'well': {
      playSound('page');
      say(G, LINES.well);
      break;
    }
    case 'fireflies': {
      playSound('chime');
      say(G, LINES.fireflies);
      break;
    }
    case 'moon': {
      playSound('page');
      say(G, LINES.moon);
      break;
    }
    default:
      break;
  }
}

function takeLantern(G) {
  G.hasLantern = true;
  giveItem(G, 'lantern');
  playSound('pickup');
  G.juice.floatText(vec2(970, 560), 'Oil Lantern', GOLD);
  say(G, LINES.lanternTake);
}
