// THE LANTERN KEEPER — hud.js
// Interface drawing. One clear job: the dialogue box, the inventory
// strip, the hover label, and the title / win overlays. The scene lives
// in render.js; this file only draws what sits on top of it.
//
// Coordinates are world units = screen pixels, y up. The inventory
// strip is the bottom 56px; the dialogue box floats just above it.

import {
  vec2, rgb, drawRect, drawRectGradient, drawCircle, drawEllipse,
  drawLine, drawText,
} from '../vendor/littlejs.esm.min.js';
import { DIALOGUE, INVENTORY_H, ITEMS } from './config.js';
import { currentLine, dialogueOpen } from './story.js';
import { drawKey, drawLantern } from './render.js';

// Greedy word wrap by estimated character width — Georgia at this size
// averages about half the point size per character.
export function wrapText(text, maxChars) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    if (line.length + w.length + 1 > maxChars && line.length > 0) {
      lines.push(line);
      line = w;
    } else {
      line = line.length ? `${line} ${w}` : w;
    }
  }
  if (line.length) lines.push(line);
  return lines;
}

function panel(x, y, w, h, fill, edge) {
  drawRect(vec2(x + w / 2, y + h / 2), vec2(w, h), fill);
  drawLine(vec2(x, y + h), vec2(x + w, y + h), 2, edge);
  drawLine(vec2(x, y), vec2(x + w, y), 2, edge);
  drawLine(vec2(x, y), vec2(x, y + h), 2, edge);
  drawLine(vec2(x + w, y), vec2(x + w, y + h), 2, edge);
}

export function drawDialogue(G) {
  if (!dialogueOpen(G)) return;
  const line = currentLine(G);
  if (!line) return;
  const { x, y, w, h } = DIALOGUE;
  const shown = line.text.slice(0, Math.floor(G.dialogueShown));
  const lines = wrapText(shown, 78);

  // Parchment box with a gold edge.
  drawRectGradient(vec2(x + w / 2, y + h / 2), vec2(w, h), rgb(0.95, 0.90, 0.76), rgb(0.85, 0.77, 0.60));
  panel(x, y, w, h, rgb(0, 0, 0, 0), rgb(0.79, 0.66, 0.42));
  const ink = rgb(0.18, 0.13, 0.09);
  let ty = y + h - 30;
  if (line.speaker) {
    drawText(line.speaker, vec2(x + 24, ty), 20, rgb(0.45, 0.22, 0.12), 0, rgb(0, 0, 0), 'left', 'Georgia, serif', 'bold');
    ty -= 26;
  }
  for (const ln of lines.slice(0, 2)) {
    drawText(ln, vec2(x + 24, ty), 21, ink, 0, rgb(0, 0, 0), 'left', 'Georgia, serif');
    ty -= 26;
  }
  // Blinking "click to continue" hint.
  if (G.dialogueShown >= line.text.length && Math.sin(G.animTime * 4) > 0) {
    drawText('click to continue ▸', vec2(x + w - 24, y + 16), 15, rgb(0.45, 0.35, 0.25), 0, rgb(0, 0, 0), 'right', 'Georgia, serif', 'italic');
  }
}

export function drawInventory(G) {
  // Dark strip along the bottom, three slots, item icons drawn in code.
  drawRect(vec2(640, INVENTORY_H / 2), vec2(1280, INVENTORY_H), rgb(0.08, 0.05, 0.03, 0.92));
  drawLine(vec2(0, INVENTORY_H), vec2(1280, INVENTORY_H), 2, rgb(0.79, 0.66, 0.42));
  drawText('INVENTORY', vec2(24, 28), 15, rgb(0.79, 0.66, 0.42), 0, rgb(0, 0, 0), 'left', 'Verdana, sans-serif', 'bold');
  const slots = ['key', 'lantern', 'flower'];
  slots.forEach((id, i) => {
    const cx = 170 + i * 92;
    const cy = INVENTORY_H / 2;
    const has = G.inventory.includes(id);
    drawRect(vec2(cx, cy), vec2(64, 40), rgb(0.16, 0.11, 0.07));
    drawLine(vec2(cx - 32, cy + 20), vec2(cx + 32, cy + 20), 1.5, rgb(0.79, 0.66, 0.42, 0.5));
    drawLine(vec2(cx - 32, cy - 20), vec2(cx + 32, cy - 20), 1.5, rgb(0.79, 0.66, 0.42, 0.5));
    drawLine(vec2(cx - 32, cy - 20), vec2(cx - 32, cy + 20), 1.5, rgb(0.79, 0.66, 0.42, 0.5));
    drawLine(vec2(cx + 32, cy - 20), vec2(cx + 32, cy + 20), 1.5, rgb(0.79, 0.66, 0.42, 0.5));
    if (has) {
      if (id === 'key') drawKey(cx - 14, cy + 8, 0);
      if (id === 'lantern') drawLantern(cx, cy + 6, 0.85);
      if (id === 'flower') drawFlowerIcon(cx, cy + 6);
      drawText(ITEMS[id].name, vec2(cx, cy - 13), 10, rgb(0.96, 0.91, 0.82), 0, rgb(0, 0, 0), 'center', 'Verdana, sans-serif');
    }
  });
  // Objective reminder on the right.
  const goal = G.lampLit ? 'The cottage glows again'
    : G.hasLantern ? 'Light the hanging lamp'
    : G.chestOpen ? 'Take the lantern from the chest'
    : G.hasKey ? 'Unlock the old chest'
    : 'Find a way to light the lamp';
  drawText(goal, vec2(1256, 28), 15, rgb(0.96, 0.91, 0.82), 0, rgb(0, 0, 0), 'right', 'Georgia, serif', 'italic');
}

function drawFlowerIcon(cx, cy) {
  for (let p = 0; p < 5; p++) {
    const a = (p / 5) * Math.PI * 2;
    drawEllipse(vec2(cx + Math.cos(a) * 6, cy + Math.sin(a) * 6), vec2(9, 5), rgb(0.96, 0.94, 1));
  }
  drawCircle(vec2(cx, cy), 3.5, rgb(1, 0.85, 0.45));
}

export function drawHoverLabel(G) {
  const h = G.hovered;
  if (!h || dialogueOpen(G)) return;
  const label = `${h.label} — ${h.hint}`;
  const x = Math.min(Math.max(G.mouse.x + 18, 10), 1280 - 320);
  const y = Math.min(G.mouse.y + 26, 700);
  drawRect(vec2(x + 150, y), vec2(300, 26), rgb(0.08, 0.05, 0.03, 0.88));
  drawText(label, vec2(x + 150, y), 15, rgb(0.96, 0.91, 0.82), 0, rgb(0, 0, 0), 'center', 'Verdana, sans-serif');
}

export function drawTitle(G) {
  // Dim the cottage, then the title card.
  const dim = rgb(0.05, 0.04, 0.10);
  dim.a = 0.55;
  drawRect(vec2(640, 360), vec2(1280, 720), dim);
  drawText('THE LANTERN KEEPER', vec2(640, 520), 58, rgb(1, 0.85, 0.50), 4, rgb(0.10, 0.05, 0.02), 'center', 'Georgia, serif', 'bold');
  drawText('a small point-and-click tale', vec2(640, 472), 24, rgb(0.96, 0.91, 0.82), 0, rgb(0, 0, 0), 'center', 'Georgia, serif', 'italic');
  drawText('Click what glints. Talk to Mara. Light the lamp before dark.', vec2(640, 400), 20, rgb(0.85, 0.78, 0.66), 0, rgb(0, 0, 0), 'center', 'Georgia, serif');
  if (Math.sin(G.animTime * 3) > -0.2) {
    drawText('— click to begin —', vec2(640, 330), 22, rgb(1, 0.85, 0.50), 0, rgb(0, 0, 0), 'center', 'Georgia, serif');
  }
  drawText('M — mute', vec2(640, 92), 14, rgb(0.75, 0.68, 0.58), 0, rgb(0, 0, 0), 'center', 'Verdana, sans-serif');
}

export function drawWin(G) {
  // The lamp is lit; the win card swells in over the glowing cottage.
  const a = Math.min(1, G.winTime * 1.2);
  const dim = rgb(0.05, 0.04, 0.10);
  dim.a = 0.45 * a;
  drawRect(vec2(640, 360), vec2(1280, 720), dim);
  const panelC = rgb(0.95, 0.90, 0.76);
  panelC.a = a;
  drawRect(vec2(640, 372), vec2(620, 260), panelC);
  drawLine(vec2(330, 502), vec2(950, 502), 2, rgb(0.79, 0.66, 0.42));
  drawLine(vec2(330, 242), vec2(950, 242), 2, rgb(0.79, 0.66, 0.42));
  const ink = rgb(0.18, 0.13, 0.09);
  ink.a = a;
  drawText('The cottage glows again', vec2(640, 458), 34, ink, 0, rgb(0, 0, 0), 'center', 'Georgia, serif', 'bold');
  drawText('Mara smiles by the fire, Miri purrs on the rug,', vec2(640, 408), 20, ink, 0, rgb(0, 0, 0), 'center', 'Georgia, serif');
  drawText('and the dark stays outside where it belongs.', vec2(640, 382), 20, ink, 0, rgb(0, 0, 0), 'center', 'Georgia, serif');
  const mins = Math.floor(G.playTime / 60);
  const secs = Math.floor(G.playTime % 60).toString().padStart(2, '0');
  drawText(`Solved in ${mins}:${secs} · ${G.clicks} clicks`, vec2(640, 338), 17, rgb(0.45, 0.30, 0.18), 0, rgb(0, 0, 0), 'center', 'Georgia, serif', 'italic');
  if (G.shotMode || Math.sin(G.animTime * 3) > -0.2) {
    drawText('Press R — or click — to play again', vec2(640, 288), 18, ink, 0, rgb(0, 0, 0), 'center', 'Georgia, serif');
  }
}
