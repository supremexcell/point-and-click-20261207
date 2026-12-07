// THE LANTERN KEEPER — render.js
// All painting. One clear job: draw the cottage, the garden, Mara, Miri
// and the hotspot glints — every pixel procedural, no image files.
//
// Coordinates are world units = screen pixels, y up, origin bottom-left.
// LittleJS draw calls take a CENTER position, so the helpers below take
// bottom-left rectangles and convert. Seeded speckles (wood grain,
// stars, plaster mottling) are precomputed once at init, so the painted
// texture is identical on every run.

import {
  vec2, rgb, hsl, drawRect, drawRectGradient, drawCircle, drawCircleGradient,
  drawEllipse, drawEllipseGradient, drawLine, drawLineList, drawPoly,
  drawText, drawRegularPoly,
} from '../vendor/littlejs.esm.min.js';
import { FLOOR_Y } from './config.js';
import { SeededRandom } from './random.js';
import { currentHotspots } from './story.js';

// ---- helpers: bottom-left rects, since LittleJS draws from the centre ----

function rect(x, y, w, h, color, angle = 0) {
  drawRect(vec2(x + w / 2, y + h / 2), vec2(w, h), color, angle);
}

function rectGrad(x, y, w, h, top, bottom) {
  drawRectGradient(vec2(x + w / 2, y + h / 2), vec2(w, h), top, bottom);
}

function circle(x, y, r, color) {
  drawCircle(vec2(x, y), r, color);
}

function ellipse(x, y, w, h, color) {
  drawEllipse(vec2(x, y), vec2(w, h), color);
}

function line(x1, y1, x2, y2, color, width = 2) {
  drawLine(vec2(x1, y1), vec2(x2, y2), width, color);
}

function ring(x, y, r, color, width = 2.5) {
  const pts = [];
  for (let i = 0; i <= 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    pts.push(vec2(x + Math.cos(a) * r, y + Math.sin(a) * r));
  }
  drawLineList(pts, width, color);
}

function text(str, x, y, size, color, align = 'center', font = 'Georgia, serif', lineColor = null) {
  drawText(str, vec2(x, y), size, color, lineColor ? 3 : 0, lineColor || rgb(0, 0, 0), align, font);
}

// ---- precomputed texture speckles (seeded, drawn every frame) ----

const tex = new SeededRandom(20261207);
const stars = [];
for (let i = 0; i < 90; i++) stars.push({ x: tex.float(0, 1280), y: tex.float(430, 720), r: tex.float(0.8, 2.2), a: tex.float(0.4, 1) });
const floorGrain = [];
for (let i = 0; i < 260; i++) floorGrain.push({ x: tex.float(0, 1280), y: tex.float(0, 200), w: tex.float(8, 42), a: tex.float(0.05, 0.16) });
const wallMottle = [];
for (let i = 0; i < 180; i++) wallMottle.push({ x: tex.float(0, 1280), y: tex.float(200, 720), r: tex.float(3, 14), a: tex.float(0.03, 0.09) });
const gardenStars = [];
for (let i = 0; i < 120; i++) gardenStars.push({ x: tex.float(0, 1280), y: tex.float(380, 720), r: tex.float(0.8, 2.4), a: tex.float(0.4, 1) });
const fireflies = [];
for (let i = 0; i < 16; i++) {
  fireflies.push({
    bx: tex.float(480, 1240), by: tex.float(320, 560),
    ph: tex.float(0, Math.PI * 2), sp: tex.float(0.25, 0.6), amp: tex.float(14, 42),
  });
}

// ---- the cottage ----

export function drawCottage(G) {
  const t = G.animTime;

  // Wall and floor.
  rectGrad(0, FLOOR_Y, 1280, 520, rgb(0.42, 0.29, 0.20), rgb(0.33, 0.22, 0.16));
  for (const m of wallMottle) {
    const c = rgb(0.2, 0.12, 0.07);
    c.a = m.a;
    circle(m.x, m.y, m.r, c);
  }
  rectGrad(0, 0, 1280, FLOOR_Y, rgb(0.29, 0.20, 0.13), rgb(0.20, 0.13, 0.08));
  for (const g of floorGrain) {
    const c = rgb(0.12, 0.07, 0.04);
    c.a = g.a;
    rect(g.x, g.y, g.w, 2, c);
  }
  for (let y = 40; y < 200; y += 40) line(0, y, 1280, y, rgb(0.14, 0.09, 0.05), 2);
  rect(0, FLOOR_Y - 6, 1280, 6, rgb(0.22, 0.14, 0.08)); // skirting
  rect(0, 690, 1280, 30, rgb(0.20, 0.12, 0.06)); // ceiling beam

  drawWindow(t);
  drawDoor();
  drawTable(G);
  drawChest(G);
  drawLamp(G);
  drawArmchairAndMara(G);
  drawCat(G);
  drawWallDecor();
}

function drawWindow(t) {
  // Dusk sky seen through the window, with a low moon and hills.
  const x = 90, y = 420, w = 210, h = 200;
  rectGrad(x, y, w, h, rgb(0.17, 0.23, 0.42), rgb(0.91, 0.54, 0.30));
  for (const s of stars) {
    if (s.x < x || s.x > x + w || s.y < y || s.y > y + h) continue;
    const c = rgb(1, 0.95, 0.8);
    c.a = s.a * (0.7 + 0.3 * Math.sin(t * 1.4 + s.x));
    circle(s.x, s.y, s.r, c);
  }
  circle(x + 158, y + 148, 22, rgb(0.96, 0.91, 0.82));
  circle(x + 150, y + 154, 5, rgb(0.85, 0.80, 0.70));
  circle(x + 166, y + 140, 3.5, rgb(0.85, 0.80, 0.70));
  // Hills.
  drawPoly([vec2(x, y), vec2(x + 80, y + 52), vec2(x + 150, y + 18), vec2(x + 210, y + 44), vec2(x + 210, y), vec2(x, y)], rgb(0.16, 0.14, 0.28));
  // Frame + crossbars + curtains.
  rect(x - 10, y - 10, w + 20, 12, rgb(0.22, 0.13, 0.07));
  rect(x - 10, y + h - 2, w + 20, 12, rgb(0.22, 0.13, 0.07));
  rect(x - 10, y - 10, 12, h + 20, rgb(0.22, 0.13, 0.07));
  rect(x + w - 2, y - 10, 12, h + 20, rgb(0.22, 0.13, 0.07));
  line(x + w / 2, y, x + w / 2, y + h, rgb(0.22, 0.13, 0.07), 6);
  line(x, y + h / 2, x + w, y + h / 2, rgb(0.22, 0.13, 0.07), 6);
  rectGrad(x - 34, y - 6, 34, h + 30, rgb(0.55, 0.18, 0.16), rgb(0.42, 0.12, 0.12));
  rectGrad(x + w, y - 6, 34, h + 30, rgb(0.55, 0.18, 0.16), rgb(0.42, 0.12, 0.12));
}

function drawDoor() {
  // Arched garden door, right wall, moonlight under it.
  const x = 1110, y = 200, w = 120, h = 330;
  rectGrad(x, y, w, h, rgb(0.30, 0.19, 0.11), rgb(0.22, 0.13, 0.07));
  ellipse(x + w / 2, y + h, w, 60, rgb(0.30, 0.19, 0.11));
  for (let i = 0; i < 4; i++) line(x + 14, y + 30 + i * 78, x + w - 14, y + 30 + i * 78, rgb(0.16, 0.09, 0.05), 3);
  circle(x + w - 22, y + 150, 7, rgb(0.85, 0.65, 0.25));
  rect(x - 8, y - 4, w + 16, 10, rgb(0.18, 0.11, 0.06));
  // Moonlight seeping under the door.
  const glow = rgb(0.75, 0.82, 1);
  glow.a = 0.16;
  rect(x + 8, y - 2, w - 16, 5, glow);
}

function drawTable(G) {
  // Wooden table with a teacup, books and — while it lasts — the brass key.
  rectGrad(620, 320, 240, 16, rgb(0.36, 0.24, 0.14), rgb(0.26, 0.17, 0.09));
  rect(636, 200, 14, 122, rgb(0.26, 0.17, 0.09));
  rect(830, 200, 14, 122, rgb(0.26, 0.17, 0.09));
  // Teacup.
  circle(660, 344, 9, rgb(0.85, 0.80, 0.70));
  rect(652, 338, 16, 4, rgb(0.85, 0.80, 0.70));
  // Stack of books.
  rect(800, 336, 52, 9, rgb(0.45, 0.16, 0.14));
  rect(804, 345, 44, 8, rgb(0.20, 0.28, 0.35));
  if (!G.hasKey) drawKey(725, 342, -0.25);
}

export function drawKey(x, y, angle = 0) {
  // A brass key: bow, stem, teeth.
  const gold = rgb(0.95, 0.75, 0.30);
  drawCircle(vec2(x, y), 8, gold);
  drawCircle(vec2(x, y), 4.5, rgb(0.42, 0.29, 0.20));
  drawLine(vec2(x + 6, y), vec2(x + 30, y - 6), 5, gold);
  drawLine(vec2(x + 24, y - 5), vec2(x + 24, y - 13), 4, gold);
  drawLine(vec2(x + 30, y - 6), vec2(x + 30, y - 14), 4, gold);
  void angle;
}

function drawChest(G) {
  const x = 890, y = 200, w = 160, h = 78;
  // Body.
  rectGrad(x, y, w, h, rgb(0.42, 0.28, 0.16), rgb(0.30, 0.19, 0.10));
  rect(x + 14, y + 8, 10, h - 16, rgb(0.16, 0.10, 0.05));
  rect(x + w - 24, y + 8, 10, h - 16, rgb(0.16, 0.10, 0.05));
  rect(x, y + h / 2 - 4, w, 8, rgb(0.16, 0.10, 0.05));
  if (!G.chestOpen) {
    // Closed lid with a brass lock.
    ellipse(x + w / 2, y + h, w, 34, rgb(0.46, 0.31, 0.18));
    rect(x + w / 2 - 12, y + h - 6, 24, 26, rgb(0.85, 0.65, 0.25));
    circle(x + w / 2, y + h + 4, 4, rgb(0.30, 0.19, 0.10));
  } else {
    // Lid thrown back, standing open behind the chest; the lantern
    // glows inside until it is taken.
    rect(x + 2, y + h - 4, w - 4, 64, rgb(0.46, 0.31, 0.18));
    ellipse(x + w / 2, y + h + 60, w - 4, 22, rgb(0.46, 0.31, 0.18));
    rect(x + 16, y + h - 4, 8, 64, rgb(0.30, 0.19, 0.10));
    rect(x + w - 24, y + h - 4, 8, 64, rgb(0.30, 0.19, 0.10));
    ellipse(x + w / 2, y + h + 2, w - 16, 10, rgb(0.10, 0.06, 0.03));
    if (!G.hasLantern) {
      const glow = rgb(1, 0.80, 0.42);
      glow.a = 0.35 + 0.12 * Math.sin(G.animTime * 2.4);
      drawCircleGradient(vec2(x + w / 2, y + h + 22), 70, glow, rgb(1, 0.8, 0.42, 0));
      drawLantern(x + w / 2, y + h + 26, 1);
    }
  }
}

export function drawLantern(x, y, scale = 1) {
  // A small oil lantern: dark frame, warm glass, handle.
  const s = scale;
  rect(x - 11 * s, y - 16 * s, 22 * s, 32 * s, rgb(0.16, 0.12, 0.08));
  const glass = rgb(1, 0.78, 0.40);
  rect(x - 7 * s, y - 11 * s, 14 * s, 22 * s, glass);
  rect(x - 13 * s, y + 16 * s, 26 * s, 5 * s, rgb(0.12, 0.09, 0.06));
  rect(x - 13 * s, y - 19 * s, 26 * s, 5 * s, rgb(0.12, 0.09, 0.06));
  line(x - 8 * s, y + 21 * s, x - 6 * s, y + 30 * s, rgb(0.12, 0.09, 0.06), 3);
  line(x + 8 * s, y + 21 * s, x + 6 * s, y + 30 * s, rgb(0.12, 0.09, 0.06), 3);
}

function drawLamp(G) {
  // The hanging lamp: chain from the beam, dome, glass. Lit = gold.
  const cx = 640;
  line(cx, 720, cx, 622, rgb(0.14, 0.09, 0.05), 4);
  ellipse(cx, 626, 72, 16, rgb(0.16, 0.11, 0.06));
  if (G.lampLit) {
    drawCircleGradient(vec2(cx, 580), 430, rgb(1, 0.82, 0.45, 0.30), rgb(1, 0.82, 0.45, 0));
    drawCircleGradient(vec2(cx, 580), 180, rgb(1, 0.88, 0.55, 0.55), rgb(1, 0.82, 0.45, 0));
    ellipse(cx, 584, 76, 56, rgb(1, 0.85, 0.45));
    circle(cx, 584, 15, rgb(1, 0.95, 0.70));
  } else {
    ellipse(cx, 584, 76, 56, rgb(0.42, 0.36, 0.30));
    ellipse(cx, 584, 56, 40, rgb(0.32, 0.28, 0.24));
    circle(cx, 584, 8, rgb(0.38, 0.32, 0.26));
  }
  rect(cx - 40, 606, 80, 7, rgb(0.12, 0.09, 0.06));
}

function drawArmchairAndMara(G) {
  const x = 330;
  // Armchair: back, seat, arms, legs.
  rectGrad(x, 300, 190, 130, rgb(0.48, 0.22, 0.20), rgb(0.38, 0.16, 0.15));
  rect(x - 12, 200, 26, 130, rgb(0.42, 0.19, 0.17));
  rect(x + 176, 200, 26, 130, rgb(0.42, 0.19, 0.17));
  rect(x - 12, 200, 214, 34, rgb(0.44, 0.20, 0.18));
  rect(x + 6, 186, 12, 16, rgb(0.20, 0.12, 0.06));
  rect(x + 172, 186, 12, 16, rgb(0.20, 0.12, 0.06));
  // Cushion.
  ellipse(x + 95, 236, 150, 26, rgb(0.55, 0.30, 0.26));

  // Mara, seated: plum dress, teal shawl, grey bun, kind face.
  const cx = x + 95;
  drawPoly([vec2(cx - 58, 236), vec2(cx - 40, 372), vec2(cx + 40, 372), vec2(cx + 58, 236)], rgb(0.38, 0.24, 0.42));
  // Shawl over the shoulders.
  drawPoly([vec2(cx - 46, 372), vec2(cx - 58, 330), vec2(cx - 24, 348), vec2(cx, 360), vec2(cx + 24, 348), vec2(cx + 58, 330), vec2(cx + 46, 372)], rgb(0.16, 0.42, 0.40));
  // Hands resting on her lap.
  circle(cx - 28, 268, 9, rgb(0.85, 0.66, 0.50));
  circle(cx + 28, 268, 9, rgb(0.85, 0.66, 0.50));
  // Head, hair bun, face.
  circle(cx, 404, 30, rgb(0.87, 0.68, 0.52));
  circle(cx - 4, 436, 14, rgb(0.72, 0.70, 0.68));
  drawPoly([vec2(cx - 30, 408), vec2(cx - 28, 426), vec2(cx - 12, 436), vec2(cx + 12, 436), vec2(cx + 28, 426), vec2(cx + 30, 408)], rgb(0.72, 0.70, 0.68));
  // Eyes and a smile — wider when the flower was given.
  circle(cx - 11, 406, 2.6, rgb(0.16, 0.10, 0.08));
  circle(cx + 11, 406, 2.6, rgb(0.16, 0.10, 0.08));
  const smile = G.flowerGiven ? 10 : 6;
  drawLineList([vec2(cx - 9, 392), vec2(cx - 3, 392 - smile * 0.5), vec2(cx + 3, 392 - smile * 0.5), vec2(cx + 9, 392)], 2.5, rgb(0.45, 0.25, 0.18));
  if (G.flowerGiven) {
    const cheek = rgb(0.95, 0.55, 0.45);
    cheek.a = 0.5;
    circle(cx - 19, 396, 5, cheek);
    circle(cx + 19, 396, 5, cheek);
  }
  // Spectacles.
  ring(cx - 11, 406, 7, rgb(0.85, 0.65, 0.25), 1.5);
  ring(cx + 11, 406, 7, rgb(0.85, 0.65, 0.25), 1.5);
}

function drawCat(G) {
  // Miri, curled on the rug: orange tabby, tail wrapped round.
  const cx = 610, cy = 216;
  ellipse(cx, cy - 4, 150, 40, rgb(0.62, 0.30, 0.24));
  ellipse(cx, cy, 128, 30, rgb(0.66, 0.33, 0.26));
  ellipse(cx - 18, cy + 18, 74, 34, rgb(0.85, 0.55, 0.30));
  circle(cx + 26, cy + 30, 17, rgb(0.85, 0.55, 0.30));
  drawPoly([vec2(cx + 14, cy + 42), vec2(cx + 18, cy + 56), vec2(cx + 26, cy + 43)], rgb(0.85, 0.55, 0.30));
  drawPoly([vec2(cx + 30, cy + 44), vec2(cx + 36, cy + 57), vec2(cx + 40, cy + 43)], rgb(0.85, 0.55, 0.30));
  // Stripes.
  line(cx - 40, cy + 30, cx - 30, cy + 22, rgb(0.55, 0.32, 0.16), 3);
  line(cx - 26, cy + 34, cx - 16, cy + 26, rgb(0.55, 0.32, 0.16), 3);
  line(cx - 12, cy + 36, cx - 2, cy + 28, rgb(0.55, 0.32, 0.16), 3);
  // Closed, content eyes.
  line(cx + 20, cy + 32, cx + 26, cy + 32, rgb(0.20, 0.10, 0.06), 2);
  line(cx + 32, cy + 32, cx + 38, cy + 32, rgb(0.20, 0.10, 0.06), 2);
  // Tail tip flicking, slowly.
  const flick = Math.sin(G.animTime * 1.8) * 5;
  drawLineList([vec2(cx - 62, cy + 6), vec2(cx - 78, cy + 14 + flick), vec2(cx - 88, cy + 26 + flick)], 7, rgb(0.85, 0.55, 0.30));
}

function drawWallDecor() {
  // A small framed landscape and dried herbs by the door.
  rect(470, 505, 92, 66, rgb(0.22, 0.13, 0.07));
  rectGrad(476, 511, 80, 54, rgb(0.30, 0.42, 0.55), rgb(0.85, 0.62, 0.38));
  drawPoly([vec2(476, 511), vec2(510, 545), vec2(540, 525), vec2(556, 537), vec2(556, 511)], rgb(0.22, 0.32, 0.22));
  line(1060, 640, 1060, 600, rgb(0.35, 0.42, 0.22), 2);
  circle(1056, 606, 5, rgb(0.45, 0.52, 0.28));
  circle(1064, 612, 5, rgb(0.50, 0.56, 0.30));
  circle(1058, 620, 5, rgb(0.42, 0.50, 0.26));
}

// ---- the garden ----

export function drawGarden(G) {
  const t = G.animTime;
  // Dusk sky, stars, moon, hills, trees.
  rectGrad(0, 300, 1280, 420, rgb(0.08, 0.11, 0.25), rgb(0.79, 0.42, 0.30));
  for (const s of gardenStars) {
    const c = rgb(1, 0.95, 0.8);
    c.a = s.a * (0.7 + 0.3 * Math.sin(t * 1.3 + s.x));
    circle(s.x, s.y, s.r, c);
  }
  circle(170, 630, 46, rgb(0.96, 0.91, 0.82));
  circle(156, 642, 10, rgb(0.85, 0.80, 0.70));
  circle(182, 618, 7, rgb(0.85, 0.80, 0.70));
  circle(176, 644, 5, rgb(0.85, 0.80, 0.70));
  drawPoly([vec2(0, 300), vec2(240, 380), vec2(520, 320), vec2(820, 392), vec2(1080, 330), vec2(1280, 380), vec2(1280, 300)], rgb(0.10, 0.14, 0.20));
  // Pine silhouettes.
  for (const [px, ph] of [[240, 150], [300, 120], [1180, 170], [1240, 130]]) {
    drawPoly([vec2(px - 34, 300), vec2(px, 300 + ph), vec2(px + 34, 300)], rgb(0.08, 0.12, 0.16));
    rect(px - 5, 300, 10, 22, rgb(0.10, 0.07, 0.05));
  }
  // Grass.
  rectGrad(0, 0, 1280, 300, rgb(0.18, 0.30, 0.16), rgb(0.10, 0.18, 0.10));
  // Cottage wall + door on the left.
  rectGrad(0, 200, 220, 360, rgb(0.42, 0.29, 0.20), rgb(0.33, 0.22, 0.16));
  rect(70, 200, 110, 330, rgb(0.30, 0.19, 0.11));
  ellipse(125, 530, 110, 50, rgb(0.30, 0.19, 0.11));
  circle(160, 350, 6, rgb(0.85, 0.65, 0.25));
  // Stone path from the door.
  drawPoly([vec2(180, 200), vec2(420, 200), vec2(560, 0), vec2(300, 0)], rgb(0.54, 0.52, 0.46));
  for (const [px, py] of [[280, 150], [380, 110], [330, 60], [450, 60], [420, 160]]) {
    ellipse(px, py, 56, 20, rgb(0.48, 0.46, 0.40));
  }
  drawWell();
  drawMoonflowers(G);
  drawFireflies(G);
}

function drawWell() {
  // The old stone well with a little roof.
  const x = 350, y = 200;
  rectGrad(x, y, 130, 84, rgb(0.54, 0.52, 0.46), rgb(0.37, 0.35, 0.30));
  ellipse(x + 65, y + 84, 130, 26, rgb(0.10, 0.09, 0.08));
  rect(x - 8, y + 84, 12, 100, rgb(0.30, 0.19, 0.11));
  rect(x + 126, y + 84, 12, 100, rgb(0.30, 0.19, 0.11));
  drawPoly([vec2(x - 22, 384), vec2(x + 65, 446), vec2(x + 152, 384)], rgb(0.42, 0.24, 0.16));
  line(x + 65, 384, x + 65, 340, rgb(0.20, 0.12, 0.07), 3);
  const glint = rgb(0.85, 0.90, 1);
  glint.a = 0.8;
  circle(x + 48, y + 84, 3, glint);
}

function drawMoonflowers(G) {
  const bx = 940, by = 200;
  // Bush: dark leaves, then pale glowing blooms.
  for (const [ox, oy, r] of [[60, 60, 70], [140, 90, 84], [210, 55, 66], [110, 130, 60], [190, 130, 56]]) {
    ellipse(bx + ox, by + oy, r * 2, r * 1.3, rgb(0.10, 0.22, 0.12));
  }
  for (const [ox, oy, s] of [[70, 110, 1], [150, 140, 1.2], [210, 100, 0.9], [120, 70, 0.8], [190, 60, 1]]) {
    const glow = rgb(0.96, 0.94, 1);
    glow.a = 0.22 + 0.08 * Math.sin(G.animTime * 1.6 + ox);
    drawCircleGradient(vec2(bx + ox, by + oy), 46 * s, glow, rgb(0.96, 0.94, 1, 0));
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ellipse(bx + ox + Math.cos(a) * 9 * s, by + oy + Math.sin(a) * 9 * s, 12 * s, 7 * s, rgb(0.96, 0.94, 1));
    }
    circle(bx + ox, by + oy, 5 * s, rgb(1, 0.85, 0.45));
  }
  if (G.hasFlower) {
    // One bloom is missing — the one the player picked.
    rect(bx + 66, by + 104, 8, 12, rgb(0.10, 0.22, 0.12));
  }
}

function drawFireflies(G) {
  for (const f of fireflies) {
    const x = f.bx + Math.sin(G.animTime * f.sp + f.ph) * f.amp;
    const y = f.by + Math.cos(G.animTime * f.sp * 0.8 + f.ph) * f.amp * 0.5;
    const a = 0.45 + 0.45 * Math.sin(G.animTime * 2.2 + f.ph * 3);
    const glow = rgb(0.85, 1, 0.60);
    glow.a = a * 0.35;
    drawCircleGradient(vec2(x, y), 26, glow, rgb(0.85, 1, 0.60, 0));
    const core = rgb(0.85, 1, 0.60);
    core.a = Math.max(0.15, a);
    circle(x, y, 2.6, core);
  }
}

// ---- hotspot glints ----

export function drawHotspots(G) {
  const hovered = G.hovered;
  for (const h of currentHotspots(G)) {
    const cx = h.x + h.w / 2;
    const cy = h.y + h.h / 2;
    const isHover = hovered && hovered.id === h.id;
    const pulse = 0.55 + 0.30 * Math.sin(G.animTime * 3 + h.x * 0.01);
    const c = rgb(1, 0.82, 0.48);
    c.a = isHover ? 0.95 : pulse * 0.8;
    // A glinting star at the hotspot's centre.
    const r = isHover ? 14 : 11;
    const glowC = rgb(1, 0.82, 0.48);
    glowC.a = c.a * 0.30;
    drawCircleGradient(vec2(cx, cy), r * 2.6, glowC, rgb(1, 0.82, 0.48, 0));
    drawRegularPoly(vec2(cx, cy), vec2(r, r), 4, c, 0, rgb(0, 0, 0, 0), Math.PI / 4);
    const dot = rgb(1, 0.95, 0.75);
    dot.a = c.a;
    circle(cx, cy, 3.5, dot);
    if (isHover) {
      // Soft gold wash over the hovered hotspot.
      const wash = rgb(1, 0.82, 0.48);
      wash.a = 0.10;
      rect(h.x, h.y, h.w, h.h, wash);
      ring(cx, cy, Math.max(h.w, h.h) * 0.55, c, 2.5);
    }
  }
}

// ---- vignette ----

export function drawVignette() {
  const c = rgb(0, 0, 0);
  c.a = 0.16;
  rectGrad(0, 660, 1280, 60, rgb(0, 0, 0, 0), c);
  rectGrad(0, 0, 1280, 40, c, rgb(0, 0, 0, 0));
}
