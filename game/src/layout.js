// Stormchart Run — shared screen geometry. One clear job: where things are.
// Both render.js (drawing) and input.js (hit-testing) read from here, so a click
// always lands where the picture says it does.

import { SCENE_X, SCENE_Y, DIALOGUE_Y } from './config.js';
import { makeRng } from './random.js';

export function mapPillRect() {
  return { x: SCENE_X + 10, y: SCENE_Y + 10, w: 168, h: 36 };
}

export function toolCardRect(index) {
  // Inventory strip: two cards side by side in the right column, bottom row.
  return { x: 872 + index * 196, y: DIALOGUE_Y, w: 188, h: 100 };
}

export function endButtonRect() {
  return { x: 1280 / 2 - 130, y: 470, w: 260, h: 48 };
}

// Hotspot markers sit at three fixed anchors in the scene, jittered per site
// (deterministic: same seed, same site, same spots every run).
export function hotspotPos(siteId, index) {
  const anchors = [
    { x: 210, y: 175 },
    { x: 440, y: 330 },
    { x: 650, y: 150 },
  ];
  const rng = makeRng('hotspot:' + siteId + ':' + index);
  const jx = Math.floor(rng() * 61) - 30;
  const jy = Math.floor(rng() * 41) - 20;
  return { x: SCENE_X + anchors[index].x + jx, y: SCENE_Y + anchors[index].y + jy, r: 26 };
}

export function inRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

export function inCircle(x, y, cx, cy, r) {
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy <= r * r;
}
