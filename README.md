# THE LANTERN KEEPER

[![make.fun bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![make.fun rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/supremexcell/point-and-click-20261207/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000/leaderboard)
[![make.fun reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/supremexcell/point-and-click-20261207/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000/leaderboard)

**THE LANTERN KEEPER** — a cozy point-and-click adventure for the make.fun bounty *"Make the best point and click game"* (competition `best-point-and-click-game-20261206-2000`, $100 total, 50 places paid, entries close 2026-12-07T20:00:00Z).

Dusk is coming on, and Mara's cottage lamp has gone dark. Click what glints — the brass key on the table, the locked chest, the oil lantern inside it — and light the hanging lamp before the dark settles. Mara remembers what you have done: her lines change as the puzzle unfolds. The garden door leads out to a moonlit path, fireflies, and a moonflower she would love.

## How to play

Serve the `game/` folder as static files and open it in a desktop browser (no network needed — every file the game loads is under `game/`):

```bash
node serve.ts   # http://localhost:8080
```

### Controls

| Input | Action |
| --- | --- |
| CLICK | Interact with a hotspot · advance dialogue · begin / play again |
| Hover | A hotspot glints gold, shows its name, and the cursor turns into a pointer |
| ENTER / SPACE | Advance dialogue |
| ESC | Close the dialogue box |
| R | Play again after the win |
| M | Mute |

### The puzzle

**Brass key** (on the table) → **unlock the old chest** → **take the oil lantern** → **light the hanging lamp** → the cottage glows again. Along the way: pet Miri the cat (she owns the rug), look out the window at dusk, step into the garden for fireflies — and pick a moonflower for Mara, if you like.

## Layout

```
repo/
├── main.ts                  # entry program (Node 22): copies game/ + screenshots/ to /output, writes dossier.json
├── serve.ts                 # static file server for local play
├── vendor/makefun-game.ts   # vendored make.fun library, unchanged from the kit
├── game/
│   ├── index.html           # the page a browser opens
│   ├── src/                 # main.js (five-function loop + state machine), story.js
│   │                        # (rules + dialogue), scenes.js (hotspots + lines),
│   │                        # render.js (painting), hud.js (dialogue + inventory),
│   │                        # juice.js, audio.js, config.js, random.js (seeded RNG),
│   │                        # shots.js (screenshot poses)
│   └── vendor/              # littlejs.esm.min.js (LittleJS 1.31.4, MIT) + license
└── screenshots/             # 1-cover.jpg · 2-garden.jpg · 3-chest.jpg · 4-win.jpg
```

## Tech

- **Engine:** [LittleJS](https://github.com/KilledByAPixel/LittleJS) 1.31.4, vendored as `game/vendor/littlejs.esm.min.js` (sha256 `201edc5c7a94d1e9bf236c76ed7f7e8e5d6b0a4b816f7d763d25d133f0a0b25a`), MIT license in `game/vendor/LITTLEJS-LICENSE.txt`.
- **World:** fixed seed (`20261207`) — the same cottage, garden, and cover scene on every run.
- **Sound:** synthesized with ZzFX (no audio files); **art:** all shapes drawn in code, no image assets.
- **Juice:** trauma-based screen shake, hitstop, warm flash, particle bursts, floating pickup text, lamplight dust — gated behind `prefers-reduced-motion` and ≤3 Hz flashing.
- **Offline:** zero runtime dependencies, zero network requests (verified by a headless play-test that recorded every resource the page fetched — all local).

Original game: all names, art, and sounds were made for this bounty.
