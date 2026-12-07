// THE LANTERN KEEPER — main.js
// The five-function LittleJS loop and the game state machine. One clear
// job: wire every module together — init the world, run the states, draw
// the frame. All game rules live in story.js; all drawing in render.js
// and hud.js; all feel in juice.js.
//
// The camera is 1:1 with the screen (1280x720, scale 1), so a mouse
// position in world units is a screen pixel with y flipped — clicks land
// exactly on the hotspot rectangles scenes.js defines.

import {
  engineInit, vec2, mousePos, mouseWasPressed, keyWasPressed,
  setCanvasFixedSize, setCameraScale, setShowSplashScreen,
  setCanvasClearColor, cameraPos, timeDelta, rgb,
} from '../vendor/littlejs.esm.min.js';
import { CANVAS, CAMERA_SCALE, TYPE_SPEED } from './config.js';
import { Juice, drawParticles } from './juice.js';
import { makeStory, hotspotAt, dialogueOpen, advanceDialogue, clickHotspot, say } from './story.js';
import { drawCottage, drawGarden, drawHotspots, drawVignette } from './render.js';
import { drawDialogue, drawInventory, drawHoverLabel, drawTitle, drawWin } from './hud.js';
import { playSound, toggleMute } from './audio.js';
import { applyShot } from './shots.js';
import { LINES } from './scenes.js';

// ---- game state (one object, shared by every module) ----
const G = makeStory();
G.juice = new Juice();
G.animTime = 0;         // single clock for pulses, fireflies, twinkle
G.mouse = vec2(0, 0);   // mouse in world units, updated every frame
G.shotMode = null;      // ?shot=cover|garden|chest|win — posed, deterministic
G.frozen = false;       // hitstop freeze flag

const params = new URLSearchParams(location.search);
const shotParam = params.get('shot');

function gameInit() {
  setCanvasFixedSize(vec2(CANVAS.x, CANVAS.y));
  setCameraScale(CAMERA_SCALE);
  setShowSplashScreen(false);
  setCanvasClearColor(rgb(0.05, 0.04, 0.10, 1));
  cameraPos.set(CANVAS.x / 2, CANVAS.y / 2);
  if (shotParam) applyShot(G, shotParam);
}

function gameUpdate() {
  const dt = timeDelta;
  cameraPos.set(CANVAS.x / 2, CANVAS.y / 2);

  // Shot poses are fully frozen: the state is set, the clock holds still,
  // nothing advances — the render is identical on every run.
  if (G.shotMode) {
    cameraPos.set(CANVAS.x / 2, CANVAS.y / 2);
    return;
  }

  G.animTime += dt;
  G.mouse.set(mousePos.x, mousePos.y);

  // Hover: which hotspot answers the mouse right now.
  G.hovered = G.state === 'playing' && !dialogueOpen(G)
    ? hotspotAt(G, G.mouse)
    : null;
  const canvas = document.getElementById('game');
  if (canvas) canvas.style.cursor = G.hovered ? 'pointer' : 'default';

  // Typewriter: reveal the current dialogue line.
  if (dialogueOpen(G)) {
    const line = G.dialogue[G.dialogueIndex];
    if (line && G.dialogueShown < line.text.length) {
      G.dialogueShown = Math.min(line.text.length, G.dialogueShown + TYPE_SPEED * dt);
    }
  }

  // Mute anywhere.
  if (keyWasPressed('KeyM')) toggleMute();

  // Title screen: any click or Enter begins.
  if (G.state === 'title') {
    if (keyWasPressed('Enter') || mouseWasPressed(0)) {
      G.state = 'playing';
      playSound('click');
      say(G, LINES.intro);
    }
    return;
  }

  // Win screen: R or a click plays again.
  if (G.state === 'win') {
    G.winTime += dt;
    if (keyWasPressed('KeyR') || mouseWasPressed(0)) {
      if (G.winTime > 0.8) restart(G);
    }
    return;
  }

  // Playing.
  if (G.frozen) return; // hitstop: the world holds still this frame
  G.playTime += dt;

  // Lamplight dust: a slow golden mote while the lamp burns.
  if (G.lampLit && Math.random() < dt * 3) {
    G.juice.mote(vec2(640 + (Math.random() - 0.5) * 300, 300 + Math.random() * 200));
  }

  // A click on an open dialogue box advances it; otherwise it answers
  // the hotspot under the mouse.
  if (mouseWasPressed(0)) {
    if (dialogueOpen(G)) {
      advanceDialogue(G);
    } else {
      const h = hotspotAt(G, G.mouse);
      if (h) clickHotspot(G, h.id);
    }
  }
  if (keyWasPressed('Enter') || keyWasPressed('Space')) {
    if (dialogueOpen(G)) advanceDialogue(G);
  }
  if (keyWasPressed('Escape') && dialogueOpen(G)) {
    G.dialogueIndex = G.dialogue.length;
    G.dialogueShown = 0;
  }
}

function gameUpdatePost() {
  // Juice runs even while the world is frozen: shake decays, hitstop ends.
  G.frozen = G.juice.update(timeDelta);
  G.juice.updateParticles(timeDelta);
}

function gameRender() {
  if (G.scene === 'garden') drawGarden(G);
  else drawCottage(G);
  drawVignette();
  if (G.state !== 'title') drawHotspots(G);
  drawParticles(G.juice);
}

function gameRenderPost() {
  if (G.state === 'title') {
    drawTitle(G);
    return;
  }
  drawInventory(G);
  drawDialogue(G);
  drawHoverLabel(G);
  if (G.state === 'win' && G.winTime > 0.6) drawWin(G);
}

function restart(G) {
  const fresh = makeStory();
  fresh.juice = G.juice;
  fresh.animTime = G.animTime;
  fresh.mouse = G.mouse;
  Object.assign(G, fresh);
  G.state = 'playing';
  playSound('click');
}

engineInit(gameInit, gameUpdate, gameUpdatePost, gameRender, gameRenderPost);

// Read-only debug handle for play-testing (lets a test harness read the
// live state without touching it): window.__lantern.state, .scene…
window.__lantern = G;
