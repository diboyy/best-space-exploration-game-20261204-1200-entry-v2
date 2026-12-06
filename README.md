# Stormchart Run

![Competition](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)
![Rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/diboyy/best-space-exploration-game-20261204-1200-entry-v2/rank.svg)
![Reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/diboyy/best-space-exploration-game-20261204-1200-entry-v2/reward.svg)

[Stormchart Run on make.fun](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

Captain the survey tug SS Lumen with navigator Ilya Voss. A violet
stormfront sweeps the Veyl Chain — every jump moves it one sector. Plot
jumps across the star map, land on 9 waypoints, work each planet's three
hotspots with the right tool (Survey Drone surveys, Plasma Cutter salvages),
and chart all 8 remote sites before the storm swallows the route. Then dock
at Haven Spire and deliver the Star Atlas.

## How to play

- **Click a waypoint** — plot a jump (fuel cost shown before you commit)
- **Click a hotspot (1–3)** — use the selected tool on it
- **1 / 2** — select Survey Drone / Plasma Cutter
- **M** — switch between star map and planet surface
- **P / Esc** — pause

Fuel burns per jump; ice moons and comets vent fuel. Solar flares and the
storm itself damage the hull; hull 0 ends the mission, and running out of
fuel away from a vent strands you. Win by charting all 8 remote sites and
returning to Haven Spire.

## Play it

Serve `game/` with any static server — for example `node serve.ts` — then
open http://localhost:8080. No build step, no network requests, vanilla JS +
Canvas 2D, deterministic seeded RNG (`?seed=N`, fixed 1/60 s timestep).

## Layout

- `game/index.html` — the page
- `game/src/config.js` — tuning constants, palette, the Veyl Chain site table
- `game/src/random.js` — seeded RNG (mulberry32)
- `game/src/world.js` — screens, jumps, storm, hotspots, win/lose
- `game/src/layout.js` — shared screen geometry for drawing and hit-testing
- `game/src/input.js` — keyboard and mouse input
- `game/src/render.js` — all canvas drawing: starfield, map, planets, HUD
- `game/src/shots.js` — staged screenshot scenes
- `game/src/main.js` — game loop, screens, fixed timestep
- `main.ts` — hand-in program (copies `game/` + `screenshots/` to `/output`,
  writes `dossier.json` via `vendor/makefun-game.ts`)
